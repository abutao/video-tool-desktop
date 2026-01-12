# -*- coding: utf-8 -*-
"""
任务模型
定义任务数据结构
"""

from typing import Dict, List, Optional
from dataclasses import dataclass, field
from datetime import datetime


task_status_choices = ['pending', 'running', 'success', 'fail']


@dataclass
class Task:
    """任务模型"""
    id: str
    productId: str = ""
    productName: str = ""
    mainImageUrl: str = ""
    videoTitle: str = ""
    sellingPoints: str = ""
    role: str = ""
    scene: str = ""
    gridStoryboard: str = ""
    videoStoryboard: str = ""
    gridImages: List[str] = field(default_factory=list)
    imageCdnUrl: str = ""
    videoId: str = ""
    videoUrl: str = ""
    videoDownloadPath: str = ""
    status: str = "pending"  # pending, running, success, fail
    gridImageStatus: str = "pending"
    cdnUploadStatus: str = "pending"
    videoStatus: str = "pending"
    videoDownloadStatus: str = "pending"
    sellingPointsStatus: str = "pending"
    videoStoryboardStatus: str = "pending"
    createdAt: str = field(default_factory=lambda: datetime.now().isoformat())
    updatedAt: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> Dict:
        """转换为字典"""
        return {
            'id': self.id,
            'productId': self.productId,
            'productName': self.productName,
            'mainImageUrl': self.mainImageUrl,
            'videoTitle': self.videoTitle,
            'sellingPoints': self.sellingPoints,
            'role': self.role,
            'scene': self.scene,
            'gridStoryboard': self.gridStoryboard,
            'videoStoryboard': self.videoStoryboard,
            'gridImages': self.gridImages,
            'imageCdnUrl': self.imageCdnUrl,
            'videoId': self.videoId,
            'videoUrl': self.videoUrl,
            'videoDownloadPath': self.videoDownloadPath,
            'status': self.status,
            'gridImageStatus': self.gridImageStatus,
            'cdnUploadStatus': self.cdnUploadStatus,
            'videoStatus': self.videoStatus,
            'videoDownloadStatus': self.videoDownloadStatus,
            'sellingPointsStatus': self.sellingPointsStatus,
            'videoStoryboardStatus': self.videoStoryboardStatus,
            'createdAt': self.createdAt,
            'updatedAt': self.updatedAt
        }
    
    @classmethod
    def from_dict(cls, data: Dict) -> 'Task':
        """从字典创建"""
        return cls(
            id=data['id'],
            productId=data.get('productId', ''),
            productName=data.get('productName', ''),
            mainImageUrl=data.get('mainImageUrl', ''),
            videoTitle=data.get('videoTitle', ''),
            sellingPoints=data.get('sellingPoints', ''),
            role=data.get('role', ''),
            scene=data.get('scene', ''),
            gridStoryboard=data.get('gridStoryboard', ''),
            videoStoryboard=data.get('videoStoryboard', ''),
            gridImages=data.get('gridImages', []),
            imageCdnUrl=data.get('imageCdnUrl', ''),
            videoId=data.get('videoId', ''),
            videoUrl=data.get('videoUrl', ''),
            videoDownloadPath=data.get('videoDownloadPath', ''),
            status=data.get('status', 'pending'),
            gridImageStatus=data.get('gridImageStatus', 'pending'),
            cdnUploadStatus=data.get('cdnUploadStatus', 'pending'),
            videoStatus=data.get('videoStatus', 'pending'),
            videoDownloadStatus=data.get('videoDownloadStatus', 'pending'),
            sellingPointsStatus=data.get('sellingPointsStatus', 'pending'),
            videoStoryboardStatus=data.get('videoStoryboardStatus', 'pending'),
            createdAt=data.get('createdAt', datetime.now().isoformat()),
            updatedAt=data.get('updatedAt', datetime.now().isoformat())
        )
