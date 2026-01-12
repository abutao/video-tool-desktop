# -*- coding: utf-8 -*-
"""
任务管理服务
负责任务数据的增删改查
"""

import json
import os
from typing import Dict, List, Optional
from ..models.task import Task


class TaskManager:
    """任务管理器"""
    
    def __init__(self, data_file: str = 'tasks.json'):
        """
        初始化任务管理器
        
        Args:
            data_file: 任务数据存储文件
        """
        self.data_file = data_file
        self.tasks = self.load_tasks()
    
    def load_tasks(self) -> List[Task]:
        """从文件加载任务数据"""
        if os.path.exists(self.data_file):
            try:
                with open(self.data_file, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    return [Task.from_dict(task_data) for task_data in data]
            except Exception as e:
                print(f"加载任务数据失败: {e}")
        return []
    
    def save_tasks(self):
        """保存任务数据到文件"""
        try:
            data = [task.to_dict() for task in self.tasks]
            with open(self.data_file, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
        except Exception as e:
            print(f"保存任务数据失败: {e}")
    
    def get_all_tasks(self) -> List[Task]:
        """获取所有任务"""
        return self.tasks.copy()
    
    def get_task(self, task_id: str) -> Optional[Task]:
        """
        获取指定任务
        
        Args:
            task_id: 任务ID
            
        Returns:
            任务对象，如果不存在则返回None
        """
        for task in self.tasks:
            if task.id == task_id:
                return task
        return None
    
    def add_task(self, task: Task):
        """
        添加任务
        
        Args:
            task: 任务对象
        """
        self.tasks.append(task)
        self.save_tasks()
    
    def update_task(self, task_id: str, updates: Dict):
        """
        更新任务
        
        Args:
            task_id: 任务ID
            updates: 更新的数据
        """
        for i, task in enumerate(self.tasks):
            if task.id == task_id:
                # 更新任务属性
                for key, value in updates.items():
                    if hasattr(task, key):
                        setattr(task, key, value)
                task.updatedAt = task.__class__.__dataclass_fields__['updatedAt'].default_factory()
                self.save_tasks()
                break
    
    def delete_task(self, task_id: str):
        """
        删除任务
        
        Args:
            task_id: 任务ID
        """
        self.tasks = [task for task in self.tasks if task.id != task_id]
        self.save_tasks()
    
    def delete_tasks(self, task_ids: List[str]):
        """
        批量删除任务
        
        Args:
            task_ids: 任务ID列表
        """
        self.tasks = [task for task in self.tasks if task.id not in task_ids]
        self.save_tasks()
    
    def filter_tasks(self, status: Optional[str] = None, keyword: Optional[str] = None) -> List[Task]:
        """
        筛选任务
        
        Args:
            status: 状态筛选
            keyword: 关键词搜索
            
        Returns:
            符合条件的任务列表
        """
        filtered_tasks = self.tasks
        
        if status:
            filtered_tasks = [task for task in filtered_tasks if task.status == status]
        
        if keyword:
            keyword_lower = keyword.lower()
            filtered_tasks = [
                task for task in filtered_tasks
                if keyword_lower in task.productId.lower() or 
                   keyword_lower in task.productName.lower() or 
                   keyword_lower in task.videoTitle.lower()
            ]
        
        return filtered_tasks
    
    def get_stats(self) -> Dict:
        """获取任务统计信息"""
        total = len(self.tasks)
        pending = sum(1 for task in self.tasks if task.status == 'pending')
        running = sum(1 for task in self.tasks if task.status == 'running')
        success = sum(1 for task in self.tasks if task.status == 'success')
        fail = sum(1 for task in self.tasks if task.status == 'fail')
        
        return {
            'total': total,
            'pending': pending,
            'running': running,
            'success': success,
            'fail': fail
        }
