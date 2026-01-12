# -*- coding: utf-8 -*-
"""
文件处理工具函数
"""

import os
import shutil
from pathlib import Path
from typing import List, Optional


def ensure_dir(directory: str) -> None:
    """
    确保目录存在，不存在则创建
    
    Args:
        directory: 目录路径
    """
    Path(directory).mkdir(parents=True, exist_ok=True)


def get_safe_filename(filename: str) -> str:
    """
    获取安全的文件名（移除非法字符）
    
    Args:
        filename: 原始文件名
        
    Returns:
        安全的文件名
    """
    # 移除或替换非法字符
    illegal_chars = '<>:"/\\|?*'
    for char in illegal_chars:
        filename = filename.replace(char, '_')
    return filename


def get_file_size(filepath: str) -> int:
    """
    获取文件大小（字节）
    
    Args:
        filepath: 文件路径
        
    Returns:
        文件大小
    """
    if os.path.exists(filepath):
        return os.path.getsize(filepath)
    return 0


def get_file_extension(filepath: str) -> str:
    """
    获取文件扩展名
    
    Args:
        filepath: 文件路径
        
    Returns:
        扩展名（包含点号）
    """
    return os.path.splitext(filepath)[1]


def list_files(directory: str, extensions: Optional[List[str]] = None) -> List[str]:
    """
    列出目录下的文件
    
    Args:
        directory: 目录路径
        extensions: 文件扩展名列表（如 ['.jpg', '.png']）
        
    Returns:
        文件路径列表
    """
    if not os.path.exists(directory):
        return []
    
    files = []
    for item in os.listdir(directory):
        filepath = os.path.join(directory, item)
        if os.path.isfile(filepath):
            if extensions is None or get_file_extension(filepath) in extensions:
                files.append(filepath)
    
    return files


def copy_file(src: str, dst: str) -> bool:
    """
    复制文件
    
    Args:
        src: 源文件路径
        dst: 目标文件路径
        
    Returns:
        是否成功
    """
    try:
        ensure_dir(os.path.dirname(dst))
        shutil.copy2(src, dst)
        return True
    except Exception as e:
        print(f"复制文件失败: {e}")
        return False


def move_file(src: str, dst: str) -> bool:
    """
    移动文件
    
    Args:
        src: 源文件路径
        dst: 目标文件路径
        
    Returns:
        是否成功
    """
    try:
        ensure_dir(os.path.dirname(dst))
        shutil.move(src, dst)
        return True
    except Exception as e:
        print(f"移动文件失败: {e}")
        return False


def delete_file(filepath: str) -> bool:
    """
    删除文件
    
    Args:
        filepath: 文件路径
        
    Returns:
        是否成功
    """
    try:
        if os.path.exists(filepath):
            os.remove(filepath)
        return True
    except Exception as e:
        print(f"删除文件失败: {e}")
        return False
