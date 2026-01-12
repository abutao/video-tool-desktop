# -*- coding: utf-8 -*-
"""
视频生成与下载服务
对接云雾sora2平台生成视频
"""

import requests
import json
import os
import time
from typing import Dict, List, Optional
from .task_manager import TaskManager


class VideoService:
    """视频生成服务类"""
    
    def __init__(self, api_config: Dict):
        """
        初始化视频服务
        
        Args:
            api_config: 视频平台API配置
        """
        self.base_url = api_config.get('baseUrl', '')
        self.api_key = api_config.get('apiKey', '')
        self.task_manager = TaskManager()
    
    def create_video_tasks(self, task_ids: List[str]) -> Dict:
        """
        提交视频生成任务
        
        Args:
            task_ids: 任务ID列表
            
        Returns:
            处理结果统计
        """
        success_count = 0
        fail_count = 0
        
        for task_id in task_ids:
            try:
                # 获取任务数据
                task = self.task_manager.get_task(task_id)
                if not task:
                    fail_count += 1
                    continue
                
                # 提交视频生成请求
                video_id = self._submit_video_task(task)
                
                # 更新任务数据
                self.task_manager.update_task(task_id, {
                    'videoId': video_id,
                    'videoStatus': 'pending'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"提交视频任务失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'videoStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def query_video_status(self, task_ids: List[str]) -> Dict:
        """
        查询视频生成状态
        
        Args:
            task_ids: 任务ID列表
            
        Returns:
            处理结果统计
        """
        success_count = 0
        fail_count = 0
        pending_count = 0
        
        for task_id in task_ids:
            try:
                # 获取任务数据
                task = self.task_manager.get_task(task_id)
                if not task or not task.get('videoId'):
                    fail_count += 1
                    continue
                
                # 查询视频状态
                status, video_url = self._query_video_task(task['videoId'])
                
                if status == 'success':
                    # 更新任务数据
                    self.task_manager.update_task(task_id, {
                        'videoUrl': video_url,
                        'videoStatus': 'success'
                    })
                    success_count += 1
                elif status == 'pending':
                    pending_count += 1
                else:
                    self.task_manager.update_task(task_id, {
                        'videoStatus': 'fail'
                    })
                    fail_count += 1
                
            except Exception as e:
                print(f"查询视频状态失败 [任务ID: {task_id}]: {str(e)}")
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'pending': pending_count,
            'total': len(task_ids)
        }
    
    def download_videos(self, task_ids: List[str], download_path: str) -> Dict:
        """
        下载生成的视频
        
        Args:
            task_ids: 任务ID列表
            download_path: 视频保存路径
            
        Returns:
            处理结果统计
        """
        success_count = 0
        fail_count = 0
        
        if not os.path.exists(download_path):
            os.makedirs(download_path)
        
        for task_id in task_ids:
            try:
                # 获取任务数据
                task = self.task_manager.get_task(task_id)
                if not task or not task.get('videoUrl'):
                    fail_count += 1
                    continue
                
                # 下载视频
                video_path = self._download_video(
                    task['videoUrl'],
                    download_path,
                    task_id,
                    task.get('productName', '')
                )
                
                # 更新任务数据
                self.task_manager.update_task(task_id, {
                    'videoDownloadPath': video_path,
                    'videoDownloadStatus': 'success'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"下载视频失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'videoDownloadStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def _submit_video_task(self, task: Dict) -> str:
        """
        提交视频生成任务到平台
        
        Args:
            task: 任务数据
            
        Returns:
            视频任务ID
        """
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
        
        # 构建请求参数（根据实际API文档调整）
        payload = {
            'prompt': task.get('videoStoryboard', ''),
            'title': task.get('videoTitle', ''),
            'image_url': task.get('imageCdnUrl', ''),
            'product_name': task.get('productName', ''),
        }
        
        response = requests.post(
            f'{self.base_url}/video/create',
            headers=headers,
            json=payload,
            timeout=60
        )
        
        if response.status_code != 200:
            raise Exception(f'提交视频任务失败: {response.status_code} {response.text}')
        
        result = response.json()
        return result.get('task_id', '')
    
    def _query_video_task(self, video_id: str) -> tuple:
        """
        查询视频生成状态
        
        Args:
            video_id: 视频任务ID
            
        Returns:
            (状态, 视频URL) 元组
        """
        headers = {
            'Authorization': f'Bearer {self.api_key}'
        }
        
        response = requests.get(
            f'{self.base_url}/video/query/{video_id}',
            headers=headers,
            timeout=30
        )
        
        if response.status_code != 200:
            raise Exception(f'查询视频状态失败: {response.status_code}')
        
        result = response.json()
        status = result.get('status', 'pending')
        video_url = result.get('video_url', '')
        
        return status, video_url
    
    def _download_video(self, video_url: str, download_path: str, task_id: str, product_name: str) -> str:
        """
        下载视频文件
        
        Args:
            video_url: 视频URL
            download_path: 下载路径
            task_id: 任务ID
            product_name: 商品名称
            
        Returns:
            本地视频路径
        """
        # 构建文件名：任务ID_商品名_时间戳.mp4
        timestamp = int(time.time())
        safe_product_name = "".join(c for c in product_name if c.isalnum() or c in (' ', '-', '_'))
        filename = f"{task_id}_{safe_product_name}_{timestamp}.mp4"
        local_path = os.path.join(download_path, filename)
        
        # 下载视频
        response = requests.get(video_url, stream=True, timeout=300)
        
        if response.status_code != 200:
            raise Exception(f'下载视频失败: {response.status_code}')
        
        # 写入文件
        with open(local_path, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    f.write(chunk)
        
        return local_path
