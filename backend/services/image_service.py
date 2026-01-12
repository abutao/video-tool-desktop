# -*- coding: utf-8 -*-
"""
图片生成与上传服务
对接ComfyUI生成图片，并上传到图床
"""

import requests
import json
import os
import time
from typing import Dict, List, Optional
from .task_manager import TaskManager


class ImageService:
    """图片生成服务类"""
    
    def __init__(self, comfyui_config: Dict, cdn_config: Dict):
        """
        初始化图片服务
        
        Args:
            comfyui_config: ComfyUI配置
            cdn_config: 图床配置
        """
        self.comfyui_url = comfyui_config.get('baseUrl', 'http://127.0.0.1:8188')
        self.cdn_url = cdn_config.get('baseUrl', '')
        self.cdn_token = cdn_config.get('token', '')
        self.task_manager = TaskManager()
    
    def generate_images(self, task_ids: List[str], workflow_template: Dict, download_path: str) -> Dict:
        """
        批量生成宫格图
        
        Args:
            task_ids: 任务ID列表
            workflow_template: ComfyUI工作流模板
            download_path: 图片保存路径
            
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
                
                # 构建工作流参数
                workflow = self._build_workflow(task, workflow_template)
                
                # 提交到ComfyUI
                prompt_id = self._submit_to_comfyui(workflow)
                
                # 等待生成完成
                images = self._wait_for_completion(prompt_id)
                
                # 下载图片
                image_paths = self._download_images(images, download_path, task_id)
                
                # 更新任务状态
                self.task_manager.update_task(task_id, {
                    'gridImages': image_paths,
                    'gridImageStatus': 'success'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"生成图片失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'gridImageStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def upload_to_cdn(self, task_ids: List[str]) -> Dict:
        """
        上传图片到图床并写回URL
        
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
                if not task or not task.get('gridImages'):
                    fail_count += 1
                    continue
                
                # 上传所有图片
                cdn_urls = []
                for image_path in task['gridImages']:
                    url = self._upload_single_image(image_path)
                    cdn_urls.append(url)
                
                # 更新任务数据
                self.task_manager.update_task(task_id, {
                    'imageCdnUrl': ','.join(cdn_urls),
                    'cdnUploadStatus': 'success'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"上传图床失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'cdnUploadStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def _build_workflow(self, task: Dict, workflow_template: Dict) -> Dict:
        """
        构建ComfyUI工作流
        
        Args:
            task: 任务数据
            workflow_template: 工作流模板
            
        Returns:
            构建好的工作流
        """
        workflow = workflow_template.copy()
        
        # 替换工作流中的变量
        # TODO: 根据实际工作流结构进行参数替换
        # 示例：替换提示词节点
        for node_id, node in workflow.items():
            if node.get('class_type') == 'CLIPTextEncode':
                if 'inputs' in node and 'text' in node['inputs']:
                    # 替换提示词
                    text = node['inputs']['text']
                    text = text.replace('{gridStoryboard}', task.get('gridStoryboard', ''))
                    text = text.replace('{productName}', task.get('productName', ''))
                    node['inputs']['text'] = text
        
        return workflow
    
    def _submit_to_comfyui(self, workflow: Dict) -> str:
        """
        提交工作流到ComfyUI
        
        Args:
            workflow: 工作流数据
            
        Returns:
            提示词ID
        """
        response = requests.post(
            f'{self.comfyui_url}/prompt',
            json={'prompt': workflow},
            timeout=30
        )
        
        if response.status_code != 200:
            raise Exception(f'ComfyUI提交失败: {response.status_code}')
        
        result = response.json()
        return result['prompt_id']
    
    def _wait_for_completion(self, prompt_id: str, timeout: int = 300) -> List[Dict]:
        """
        等待图片生成完成
        
        Args:
            prompt_id: 提示词ID
            timeout: 超时时间（秒）
            
        Returns:
            生成的图片信息列表
        """
        start_time = time.time()
        
        while time.time() - start_time < timeout:
            response = requests.get(
                f'{self.comfyui_url}/history/{prompt_id}',
                timeout=10
            )
            
            if response.status_code == 200:
                history = response.json()
                if prompt_id in history:
                    outputs = history[prompt_id].get('outputs', {})
                    if outputs:
                        # 提取图片信息
                        images = []
                        for node_output in outputs.values():
                            if 'images' in node_output:
                                images.extend(node_output['images'])
                        return images
            
            time.sleep(2)
        
        raise Exception(f'等待生成超时 (>  {timeout}s)')
    
    def _download_images(self, images: List[Dict], download_path: str, task_id: str) -> List[str]:
        """
        下载生成的图片
        
        Args:
            images: 图片信息列表
            download_path: 下载路径
            task_id: 任务ID
            
        Returns:
            本地图片路径列表
        """
        if not os.path.exists(download_path):
            os.makedirs(download_path)
        
        image_paths = []
        
        for idx, image_info in enumerate(images):
            filename = image_info.get('filename')
            subfolder = image_info.get('subfolder', '')
            
            # 构建下载URL
            url = f"{self.comfyui_url}/view?filename={filename}&subfolder={subfolder}"
            
            # 下载图片
            response = requests.get(url, timeout=30)
            if response.status_code == 200:
                # 保存到本地
                local_filename = f"{task_id}_{idx}_{filename}"
                local_path = os.path.join(download_path, local_filename)
                
                with open(local_path, 'wb') as f:
                    f.write(response.content)
                
                image_paths.append(local_path)
        
        return image_paths
    
    def _upload_single_image(self, image_path: str) -> str:
        """
        上传单张图片到图床
        
        Args:
            image_path: 图片本地路径
            
        Returns:
            图床URL
        """
        headers = {
            'Authorization': f'Bearer {self.cdn_token}'
        }
        
        with open(image_path, 'rb') as f:
            files = {'file': f}
            response = requests.post(
                f'{self.cdn_url}/upload',
                files=files,
                headers=headers,
                timeout=60
            )
        
        if response.status_code != 200:
            raise Exception(f'图床上传失败: {response.status_code}')
        
        result = response.json()
        return result.get('url', '')
