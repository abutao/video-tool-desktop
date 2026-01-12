# -*- coding: utf-8 -*-
"""
文案生成服务
调用AI API生成文案内容
"""

import requests
import json
from typing import Dict, List, Optional
from .task_manager import TaskManager


class CopywritingService:
    """文案生成服务类"""
    
    def __init__(self, api_config: Dict):
        """
        初始化文案生成服务
        
        Args:
            api_config: API配置，包含baseUrl、apiKey、model等
        """
        self.base_url = api_config.get('baseUrl', '')
        self.api_key = api_config.get('apiKey', '')
        self.model = api_config.get('model', 'deepseek-chat')
        self.task_manager = TaskManager()
    
    def extract_selling_points(self, task_ids: List[str], template_config: Dict) -> Dict:
        """
        提炼商品卖点
        
        Args:
            task_ids: 任务ID列表
            template_config: 提示词模板配置
            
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
                
                # 构建提示词
                prompt = self._build_prompt(task, template_config)
                
                # 调用AI API
                response = self._call_ai_api(prompt)
                
                # 解析响应
                selling_points = self._parse_response(
                    response, 
                    template_config.get('outputStartMarker', ''),
                    template_config.get('outputEndMarker', '')
                )
                
                # 更新任务数据
                self.task_manager.update_task(task_id, {
                    'sellingPoints': selling_points,
                    'sellingPointsStatus': 'success'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"提炼卖点失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'sellingPointsStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def generate_storyboard(self, task_ids: List[str], template_config: Dict) -> Dict:
        """
        生成视频分镜脚本
        
        Args:
            task_ids: 任务ID列表
            template_config: 提示词模板配置
            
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
                
                # 构建提示词
                prompt = self._build_prompt(task, template_config)
                
                # 调用AI API
                response = self._call_ai_api(prompt)
                
                # 解析响应
                storyboard = self._parse_response(
                    response,
                    template_config.get('outputStartMarker', ''),
                    template_config.get('outputEndMarker', '')
                )
                
                # 更新任务数据
                self.task_manager.update_task(task_id, {
                    'videoStoryboard': storyboard,
                    'videoStoryboardStatus': 'success'
                })
                
                success_count += 1
                
            except Exception as e:
                print(f"生成分镜失败 [任务ID: {task_id}]: {str(e)}")
                self.task_manager.update_task(task_id, {
                    'videoStoryboardStatus': 'fail'
                })
                fail_count += 1
        
        return {
            'success': success_count,
            'fail': fail_count,
            'total': len(task_ids)
        }
    
    def _build_prompt(self, task: Dict, template_config: Dict) -> str:
        """
        构建提示词
        
        Args:
            task: 任务数据
            template_config: 模板配置
            
        Returns:
            构建好的提示词
        """
        template_content = template_config.get('content', '')
        
        # 替换变量占位符
        variables = {
            'productName': task.get('productName', ''),
            'productId': task.get('productId', ''),
            'mainImageUrl': task.get('mainImageUrl', ''),
            'videoTitle': task.get('videoTitle', ''),
            'sellingPoints': task.get('sellingPoints', ''),
            'role': task.get('role', ''),
            'scene': task.get('scene', ''),
            'gridStoryboard': task.get('gridStoryboard', ''),
        }
        
        prompt = template_content
        for key, value in variables.items():
            prompt = prompt.replace(f'{{{key}}}', str(value))
        
        return prompt
    
    def _call_ai_api(self, prompt: str) -> str:
        """
        调用AI API
        
        Args:
            prompt: 提示词
            
        Returns:
            API响应内容
        """
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.api_key}'
        }
        
        payload = {
            'model': self.model,
            'messages': [
                {'role': 'user', 'content': prompt}
            ]
        }
        
        response = requests.post(
            f'{self.base_url}/chat/completions',
            headers=headers,
            json=payload,
            timeout=60
        )
        
        if response.status_code != 200:
            raise Exception(f'API调用失败: {response.status_code} {response.text}')
        
        result = response.json()
        return result['choices'][0]['message']['content']
    
    def _parse_response(self, response: str, start_marker: str, end_marker: str) -> str:
        """
        解析AI响应，提取有效内容
        
        Args:
            response: AI响应内容
            start_marker: 开始标记
            end_marker: 结束标记
            
        Returns:
            提取的内容
        """
        if not start_marker or not end_marker:
            return response
        
        try:
            start_idx = response.index(start_marker) + len(start_marker)
            end_idx = response.index(end_marker, start_idx)
            return response[start_idx:end_idx].strip()
        except ValueError:
            # 如果找不到标记，返回原始响应
            return response
