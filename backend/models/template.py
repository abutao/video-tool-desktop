# -*- coding: utf-8 -*-
"""
模板模型
定义提示词模板、角色、场景的数据结构
"""

from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime


@dataclass
class PromptTemplate:
    """提示词模板"""
    id: str
    name: str
    model: str = "deepseek-chat"
    content: str = ""
    content_separator: str = ""
    record_separator: str = ""
    output_start_marker: str = ""
    output_end_marker: str = ""
    variables: List[str] = field(default_factory=list)
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> Dict:
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'model': self.model,
            'content': self.content,
            'contentSeparator': self.content_separator,
            'recordSeparator': self.record_separator,
            'outputStartMarker': self.output_start_marker,
            'outputEndMarker': self.output_end_marker,
            'variables': self.variables,
            'createdAt': self.created_at,
            'updatedAt': self.updated_at
        }
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'PromptTemplate':
        """从字典创建"""
        return cls(
            id=data['id'],
            name=data['name'],
            model=data.get('model', 'deepseek-chat'),
            content=data.get('content', ''),
            content_separator=data.get('contentSeparator', ''),
            record_separator=data.get('recordSeparator', ''),
            output_start_marker=data.get('outputStartMarker', ''),
            output_end_marker=data.get('outputEndMarker', ''),
            variables=data.get('variables', []),
            created_at=data.get('createdAt', datetime.now().isoformat()),
            updated_at=data.get('updatedAt', datetime.now().isoformat())
        )


@dataclass
class Role:
    """角色模板"""
    id: str
    name: str
    description: str = ""
    tags: List[str] = field(default_factory=list)
    style: str = ""
    type: str = ""
    avatar_url: str = ""
    prompt: str = ""
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> Dict:
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'tags': self.tags,
            'style': self.style,
            'type': self.type,
            'avatarUrl': self.avatar_url,
            'prompt': self.prompt,
            'createdAt': self.created_at
        }
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'Role':
        """从字典创建"""
        return cls(
            id=data['id'],
            name=data['name'],
            description=data.get('description', ''),
            tags=data.get('tags', []),
            style=data.get('style', ''),
            type=data.get('type', ''),
            avatar_url=data.get('avatarUrl', ''),
            prompt=data.get('prompt', ''),
            created_at=data.get('createdAt', datetime.now().isoformat())
        )


@dataclass
class Scene:
    """场景模板"""
    id: str
    name: str
    description: str = ""
    tags: List[str] = field(default_factory=list)
    style: str = ""
    type: str = ""
    image_url: str = ""
    prompt: str = ""
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> Dict:
        """转换为字典"""
        return {
            'id': self.id,
            'name': self.name,
            'description': self.description,
            'tags': self.tags,
            'style': self.style,
            'type': self.type,
            'imageUrl': self.image_url,
            'prompt': self.prompt,
            'createdAt': self.created_at
        }
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'Scene':
        """从字典创建"""
        return cls(
            id=data['id'],
            name=data['name'],
            description=data.get('description', ''),
            tags=data.get('tags', []),
            style=data.get('style', ''),
            type=data.get('type', ''),
            image_url=data.get('imageUrl', ''),
            prompt=data.get('prompt', ''),
            created_at=data.get('createdAt', datetime.now().isoformat())
        )
