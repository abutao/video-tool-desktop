# -*- coding: utf-8 -*-
"""
工作流模型
定义ComfyUI工作流的数据结构
"""

from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class WorkflowNode:
    """工作流节点"""
    id: str
    class_type: str
    inputs: Dict
    outputs: Optional[Dict] = None


@dataclass
class Workflow:
    """工作流模型"""
    id: str
    name: str
    description: str = ""
    nodes: Dict[str, WorkflowNode] = field(default_factory=dict)
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> Dict:
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'nodes': {
                node_id: {
                    'class_type': node.class_type,
                    'inputs': node.inputs,
                    'outputs': node.outputs
                }
                for node_id, node in self.nodes.items()
            },
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'Workflow':
        """从字典创建"""
        nodes = {}
        for node_id, node_data in data.get('nodes', {}).items():
            nodes[node_id] = WorkflowNode(
                id=node_id,
                class_type=node_data['class_type'],
                inputs=node_data['inputs'],
                outputs=node_data.get('outputs')
            )
        
        return cls(
            id=data['id'],
            name=data['name'],
            description=data.get('description', ''),
            nodes=nodes,
            created_at=data.get('created_at', datetime.now().isoformat()),
            updated_at=data.get('updated_at', datetime.now().isoformat())
        )
