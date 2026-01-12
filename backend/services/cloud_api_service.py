# backend/services/cloud_api_service.py
import aiohttp
import asyncio
import time
from typing import Dict, List, Optional
from datetime import datetime
import json

class CloudAPIService:
    def __init__(self, config: Dict = None):
        self.config = config or {}
        self.base_url = self.config.get('base_url', 'https://yunwu.ai')
        self.api_key = self.config.get('api_key', '')
        self.session = None
        
    async def ensure_session(self):
        """确保有可用的session"""
        if not self.session or self.session.closed:
            self.session = aiohttp.ClientSession(
                headers={
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': f'Bearer {self.api_key}'
                }
            )
    
    async def create_video_task(self, task_data: Dict) -> Dict:
        """调用云雾API创建视频任务"""
        await self.ensure_session()
        
        # 提取API参数
        api_params = task_data.get('apiParams', {})
        
        # 确保必要的参数存在
        required_params = ['images', 'model', 'orientation', 'prompt', 'size', 'duration', 'watermark']
        for param in required_params:
            if param not in api_params:
                raise ValueError(f'缺少必要参数: {param}')
        
        try:
            url = f"{self.base_url}/v1/video/create"
            
            async with self.session.post(url, json=api_params) as response:
                if response.status == 200:
                    result = await response.json()
                    
                    # 记录API响应
                    print(f"云雾API响应: {result}")
                    
                    return {
                        'cloud_task_id': result.get('id'),
                        'status': result.get('status', 'pending'),
                        'status_update_time': result.get('status_update_time'),
                        'raw_response': result
                    }
                else:
                    error_text = await response.text()
                    raise Exception(f'API调用失败: {response.status} - {error_text}')
                    
        except Exception as e:
            raise Exception(f'创建视频任务失败: {str(e)}')
    
    async def query_video_task(self, cloud_task_id: str) -> Dict:
        """查询视频任务状态"""
        await self.ensure_session()
        
        try:
            url = f"{self.base_url}/v1/video/query"
            params = {'id': cloud_task_id}
            
            async with self.session.get(url, params=params) as response:
                if response.status == 200:
                    result = await response.json()
                    
                    return {
                        'id': result.get('id'),
                        'status': result.get('status'),
                        'video_url': result.get('video_url'),
                        'enhanced_prompt': result.get('enhanced_prompt'),
                        'status_update_time': result.get('status_update_time'),
                        'raw_response': result
                    }
                else:
                    error_text = await response.text()
                    raise Exception(f'查询任务失败: {response.status} - {error_text}')
                    
        except Exception as e:
            raise Exception(f'查询视频任务失败: {str(e)}')
    
    async def poll_video_task(self, cloud_task_id: str, interval: int = 10, max_attempts: int = 60) -> Dict:
        """轮询视频任务直到完成"""
        for attempt in range(max_attempts):
            try:
                result = await self.query_video_task(cloud_task_id)
                status = result.get('status')
                
                print(f"轮询任务 {cloud_task_id}: 状态={status} (尝试 {attempt + 1}/{max_attempts})")
                
                if status == 'completed':
                    return result
                elif status in ['failed', 'error', 'cancelled']:
                    raise Exception(f'任务失败: {status}')
                elif status in ['processing', 'pending']:
                    await asyncio.sleep(interval)
                else:
                    # 未知状态，继续等待
                    await asyncio.sleep(interval)
                    
            except Exception as e:
                # 记录错误但不中断轮询
                print(f"轮询异常: {str(e)}")
                await asyncio.sleep(interval)
        
        raise Exception('任务轮询超时')
    
    async def download_video(self, video_url: str, save_path: str) -> str:
        """下载视频文件"""
        await self.ensure_session()
        
        try:
            async with self.session.get(video_url) as response:
                if response.status == 200:
                    # 保存文件
                    with open(save_path, 'wb') as f:
                        while True:
                            chunk = await response.content.read(8192)
                            if not chunk:
                                break
                            f.write(chunk)
                    
                    return save_path
                else:
                    raise Exception(f'下载失败: {response.status}')
                    
        except Exception as e:
            raise Exception(f'下载视频失败: {str(e)}')
    
    async def test_connection(self) -> Dict:
        """测试API连接"""
        try:
            await self.ensure_session()
            
            # 发送一个简单的请求测试连接
            url = f"{self.base_url}/v1/video/query"
            params = {'id': 'test'}  # 使用测试ID
            
            async with self.session.get(url, params=params) as response:
                # 即使返回错误，只要连接正常也算成功
                return {
                    'success': True,
                    'status': response.status,
                    'message': 'API连接正常'
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'message': 'API连接失败'
            }
    
    async def close(self):
        """关闭session"""
        if self.session and not self.session.closed:
            await self.session.close()


# 集成到主视频服务中
class VideoGenerationService:
    def __init__(self, cloud_api_config: Dict = None):
        self.cloud_api = CloudAPIService(cloud_api_config)
        self.tasks = {}
        
    async def submit_video_task(self, task_data: Dict) -> Dict:
        """提交视频生成任务到云雾API"""
        task_id = task_data.get('id', f'video_{int(time.time())}')
        
        # 创建本地任务记录
        task = {
            'id': task_id,
            **task_data,
            'created_at': datetime.now().isoformat(),
            'status': 'pending',
            'progress': 0
        }
        
        self.tasks[task_id] = task
        
        # 异步处理
        asyncio.create_task(self._process_with_cloud_api(task_id))
        
        return task
    
    async def _process_with_cloud_api(self, task_id: str):
        """使用云雾API处理视频生成"""
        task = self.tasks.get(task_id)
        if not task:
            return
            
        try:
            # 更新进度
            self._update_progress(task_id, 10, '准备API调用...')
            
            # 1. 调用云雾API创建任务
            self._update_progress(task_id, 20, '调用云雾API创建任务...')
            
            cloud_result = await self.cloud_api.create_video_task(task)
            
            if not cloud_result.get('cloud_task_id'):
                raise Exception('API未返回任务ID')
            
            # 更新任务信息
            task.update({
                'cloud_task_id': cloud_result['cloud_task_id'],
                'status': 'processing',
                'progress': 30
            })
            
            # 2. 轮询任务状态
            self._update_progress(task_id, 40, '等待视频生成...')
            
            query_result = await self.cloud_api.poll_video_task(
                cloud_result['cloud_task_id']
            )
            
            # 3. 下载视频
            self._update_progress(task_id, 80, '下载生成的视频...')
            
            if query_result.get('video_url'):
                # 生成本地保存路径
                local_path = f"./videos/{task_id}.mp4"
                
                # 下载视频
                await self.cloud_api.download_video(
                    query_result['video_url'],
                    local_path
                )
                
                # 4. 完成
                self._update_progress(task_id, 100, '视频生成完成')
                
                task.update({
                    'status': 'completed',
                    'video_url': query_result['video_url'],
                    'local_path': local_path,
                    'enhanced_prompt': query_result.get('enhanced_prompt'),
                    'completed_at': datetime.now().isoformat()
                })
            else:
                raise Exception('API未返回视频URL')
                
        except Exception as e:
            task.update({
                'status': 'failed',
                'error': str(e),
                'failed_at': datetime.now().isoformat()
            })
    
    def _update_progress(self, task_id: str, progress: int, message: str = ''):
        """更新任务进度"""
        if task_id in self.tasks:
            self.tasks[task_id]['progress'] = progress
            
            # 发送日志到前端
            log_data = {
                'type': 'info',
                'message': f'任务 {task_id}: {message} ({progress}%)',
                'source': 'cloud-api',
                'timestamp': datetime.now().isoformat()
            }
            
            # 这里可以通过WebSocket或IPC发送到前端
            print(f"进度更新: {log_data}")