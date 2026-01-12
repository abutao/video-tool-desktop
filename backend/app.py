# -*- coding: utf-8 -*-
import sys
import io
# 设置标准输出和错误输出为 UTF-8 编码（Windows 兼容）
if sys.platform == 'win32':
    try:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
        sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')
    except AttributeError:
        pass  # 如果已经是 TextIOWrapper，跳过

from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import sqlite3
import json
import os
import asyncio
import traceback
from datetime import datetime
import pandas as pd
from pathlib import Path

# 数据模型
class Task(BaseModel):
    id: Optional[str] = None
    productId: str
    productName: str
    mainImageUrl: Optional[str] = None
    mainImageDownloadStatus: Optional[str] = "pending"
    videoTitle: Optional[str] = None
    sellingPoints: Optional[str] = None
    role: Optional[str] = None
    scene: Optional[str] = None
    gridStoryboard: Optional[str] = None
    videoStoryboard: Optional[str] = None
    gridImage: Optional[str] = None
    imageCdnUrl: Optional[str] = None
    videoId: Optional[str] = None
    videoUrl: Optional[str] = None
    downloadStatus: Optional[str] = "pending"
    status: Optional[str] = "pending"
    createdAt: Optional[str] = None
    updatedAt: Optional[str] = None

class TaskImport(BaseModel):
    filePath: str
    fileType: str

class TaskUpdate(BaseModel):
    updates: Dict[str, Any]
    taskIds: List[str]

class AIRequest(BaseModel):
    prompt: str
    template: Optional[str] = None
    taskId: Optional[str] = None

app = FastAPI(title="视频生成工具后端", version="0.1.0")

# 健康检查端点
@app.get("/")
async def root():
    """健康检查端点"""
    return {
        "status": "ok",
        "message": "后端服务运行正常",
        "version": "0.1.0"
    }

@app.get("/health")
async def health():
    """健康检查端点（更明确的路径）"""
    return {
        "status": "healthy",
        "service": "视频生成工具后端",
        "version": "0.1.0"
    }

# CORS配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 数据库初始化
DB_PATH = Path("video_tool.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 创建任务表
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        productId TEXT UNIQUE,
        productName TEXT,
        mainImageUrl TEXT,
        mainImageDownloadStatus TEXT DEFAULT 'pending',
        videoTitle TEXT,
        sellingPoints TEXT,
        role TEXT,
        scene TEXT,
        gridStoryboard TEXT,
        videoStoryboard TEXT,
        gridImage TEXT,
        imageCdnUrl TEXT,
        videoId TEXT,
        videoUrl TEXT,
        downloadStatus TEXT DEFAULT 'pending',
        status TEXT DEFAULT 'pending',
        createdAt TEXT,
        updatedAt TEXT
    )
    ''')
    
    # 创建配置表
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT,
        category TEXT,
        updatedAt TEXT
    )
    ''')
    
    # 创建素材库表
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS templates (
        id TEXT PRIMARY KEY,
        name TEXT,
        type TEXT, -- prompt/role/scene/workflow
        content TEXT,
        config TEXT,
        tags TEXT,
        createdAt TEXT,
        updatedAt TEXT
    )
    ''')
    
    conn.commit()
    conn.close()
    
    # 插入默认配置
    insert_default_settings()

def insert_default_settings():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    default_settings = [
        ('ai.api_key', '', 'ai', datetime.now().isoformat()),
        ('ai.base_url', 'https://ark.cn-beijing.volces.com/api/v3', 'ai', datetime.now().isoformat()),
        ('comfyui.url', 'http://127.0.0.1:8188', 'comfyui', datetime.now().isoformat()),
        ('cdn.api_key', '', 'cdn', datetime.now().isoformat()),
        ('cdn.api_url', '', 'cdn', datetime.now().isoformat()),
        ('video.api_key', '', 'video', datetime.now().isoformat()),
        ('video.base_url', '', 'video', datetime.now().isoformat()),
        ('storage.image_path', './output/images', 'storage', datetime.now().isoformat()),
        ('storage.video_path', './output/videos', 'storage', datetime.now().isoformat()),
    ]
    
    for key, value, category, updatedAt in default_settings:
        cursor.execute(
            'INSERT OR IGNORE INTO settings (key, value, category, updatedAt) VALUES (?, ?, ?, ?)',
            (key, value, category, updatedAt)
        )
    
    conn.commit()
    conn.close()

# 启动时初始化数据库
@app.on_event("startup")
async def startup():
    init_db()
    print("[Backend] 数据库初始化完成")

# API端点
@app.get("/")
async def root():
    return {"message": "视频生成工具后端服务", "version": "0.1.0"}

# 任务管理
@app.get("/api/tasks")
async def get_tasks(
    status: Optional[str] = None,
    search: Optional[str] = None,
    page: int = 1,
    page_size: int = 50
):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # 构建查询条件
    conditions = []
    params = []
    
    if status and status != 'all':
        conditions.append("status = ?")
        params.append(status)
    
    if search:
        conditions.append("(productName LIKE ? OR productId LIKE ? OR videoTitle LIKE ?)")
        params.extend([f"%{search}%", f"%{search}%", f"%{search}%"])
    
    where_clause = " AND ".join(conditions) if conditions else "1=1"
    
    # 获取总数
    cursor.execute(f"SELECT COUNT(*) FROM tasks WHERE {where_clause}", params)
    total = cursor.fetchone()[0]
    
    # 获取分页数据
    offset = (page - 1) * page_size
    params_with_pagination = params + [page_size, offset]
    
    cursor.execute(
        f"""
        SELECT * FROM tasks 
        WHERE {where_clause}
        ORDER BY createdAt DESC
        LIMIT ? OFFSET ?
        """,
        params_with_pagination
    )
    
    columns = [description[0] for description in cursor.description]
    tasks = [dict(zip(columns, row)) for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "tasks": tasks,
        "pagination": {
            "page": page,
            "pageSize": page_size,
            "total": total,
            "totalPages": (total + page_size - 1) // page_size
        }
    }

@app.post("/api/tasks/import")
async def import_tasks(task_import: TaskImport):
    try:
        # 读取文件
        if task_import.fileType == 'csv':
            df = pd.read_csv(task_import.filePath)
        elif task_import.fileType in ['xlsx', 'xls']:
            df = pd.read_excel(task_import.filePath)
        else:
            raise HTTPException(status_code=400, detail="不支持的格式")
        
        # 列名映射
        column_mapping = {
            '商品ID': 'productId',
            '商品id': 'productId',
            'ID': 'productId',
            '商品名': 'productName',
            '商品名字': 'productName',
            '主图URL': 'mainImageUrl',
            '图片链接': 'mainImageUrl',
            '标题': 'videoTitle',
            '视频标题': 'videoTitle',
            '提炼卖点': 'sellingPoints',
            '1号 生成商品信息.输出结果': 'sellingPoints',
            '宫格分镜': 'gridStoryboard',
            '宫格提示词.结果': 'gridStoryboard',
            '视频分镜': 'videoStoryboard',
            '无出境脚本1.输出结果': 'videoStoryboard',
            'Video_ID': 'videoId',
            '任务ID': 'videoId',
            'Video_URL': 'videoUrl',
            '视频连接': 'videoUrl',
            '图床URL': 'imageCdnUrl',
        }
        
        # 重命名列
        df.rename(columns=lambda x: column_mapping.get(x.strip(), x.strip()), inplace=True)
        
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        imported = 0
        updated = 0
        
        for _, row in df.iterrows():
            task_data = row.to_dict()
            
            # 清理空值
            task_data = {k: v for k, v in task_data.items() if pd.notna(v)}
            
            # 检查是否存在
            cursor.execute("SELECT id FROM tasks WHERE productId = ?", (task_data.get('productId'),))
            existing = cursor.fetchone()
            
            now = datetime.now().isoformat()
            
            if existing:
                # 更新现有任务
                update_fields = ", ".join([f"{k} = ?" for k in task_data.keys() if k != 'productId'])
                update_values = list(task_data.values())
                update_values.append(task_data.get('productId'))
                update_values.append(now)  # updatedAt
                
                cursor.execute(
                    f"UPDATE tasks SET {update_fields}, updatedAt = ? WHERE productId = ?",
                    update_values
                )
                updated += 1
            else:
                # 插入新任务
                task_data['id'] = f"task_{int(datetime.now().timestamp())}_{imported}"
                task_data['createdAt'] = now
                task_data['updatedAt'] = now
                
                columns = ", ".join(task_data.keys())
                placeholders = ", ".join(["?"] * len(task_data))
                
                cursor.execute(
                    f"INSERT INTO tasks ({columns}) VALUES ({placeholders})",
                    list(task_data.values())
                )
                imported += 1
        
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "message": "导入成功",
            "imported": imported,
            "updated": updated,
            "total": len(df)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")

@app.post("/api/tasks/batch-update")
async def batch_update_tasks(update: TaskUpdate):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        updated_count = 0
        now = datetime.now().isoformat()
        
        for task_id in update.taskIds:
            cursor.execute("SELECT id FROM tasks WHERE id = ?", (task_id,))
            if cursor.fetchone():
                # 构建更新语句
                set_clause = ", ".join([f"{k} = ?" for k in update.updates.keys()])
                values = list(update.updates.values())
                values.extend([now, task_id])  # updatedAt和task_id
                
                cursor.execute(
                    f"UPDATE tasks SET {set_clause}, updatedAt = ? WHERE id = ?",
                    values
                )
                updated_count += 1
        
        conn.commit()
        conn.close()
        
        return {
            "success": True,
            "message": f"成功更新 {updated_count} 个任务",
            "updated": updated_count
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"批量更新失败: {str(e)}")

@app.delete("/api/tasks/{task_id}")
async def delete_task(task_id: str):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
        conn.commit()
        
        deleted = cursor.rowcount
        
        conn.close()
        
        if deleted:
            return {"success": True, "message": "任务删除成功"}
        else:
            raise HTTPException(status_code=404, detail="任务不存在")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"删除失败: {str(e)}")

# 设置管理
@app.get("/api/settings")
async def get_settings(category: Optional[str] = None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    if category:
        cursor.execute("SELECT key, value, category FROM settings WHERE category = ?", (category,))
    else:
        cursor.execute("SELECT key, value, category FROM settings")
    
    settings = {row[0]: {"value": row[1], "category": row[2]} for row in cursor.fetchall()}
    
    conn.close()
    return settings

@app.post("/api/settings/{key}")
async def update_setting(key: str, value: str):
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute(
            "INSERT OR REPLACE INTO settings (key, value, updatedAt) VALUES (?, ?, ?)",
            (key, value, datetime.now().isoformat())
        )
        
        conn.commit()
        conn.close()
        
        return {"success": True, "message": "设置更新成功"}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新设置失败: {str(e)}")

# 素材库管理
@app.get("/api/templates")
async def get_templates(type: Optional[str] = None):
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    if type:
        cursor.execute("SELECT * FROM templates WHERE type = ? ORDER BY updatedAt DESC", (type,))
    else:
        cursor.execute("SELECT * FROM templates ORDER BY updatedAt DESC")
    
    columns = [description[0] for description in cursor.description]
    templates = [dict(zip(columns, row)) for row in cursor.fetchall()]
    
    conn.close()
    return templates

# AI服务
@app.post("/api/ai/generate")
async def generate_ai_content(request: AIRequest):
    try:
        # TODO: 实现AI调用逻辑
        # 这里应该调用对应的AI API（火山引擎等）
        
        # 模拟响应
        return {
            "success": True,
            "content": f"这是AI生成的内容: {request.prompt[:50]}...",
            "tokens_used": 100,
            "execution_time": 1.5
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI生成失败: {str(e)}")

# 插件管理
from services.plugin_service import get_plugin_service

@app.get("/api/plugins/video")
async def get_video_plugins():
    """获取所有视频插件列表"""
    try:
        plugin_service = get_plugin_service()
        print(f"[API] 开始扫描插件，插件目录: {plugin_service.plugins_dir}")
        plugins = plugin_service.scan_plugins()
        print(f"[API] 扫描完成，返回 {len(plugins)} 个插件")
        
        # 返回插件信息
        return {
            "success": True,
            "plugins": plugins,
            "count": len(plugins),
            "plugins_dir": str(plugin_service.plugins_dir)
        }
    except Exception as e:
        error_msg = f"获取插件列表失败: {str(e)}"
        print(f"[API] 错误: {error_msg}")
        traceback.print_exc()
        return {
            "success": False,
            "message": error_msg,
            "plugins": [],
            "count": 0
        }

@app.get("/api/plugins/video/{plugin_id}/config")
async def get_plugin_config(plugin_id: str):
    """获取插件配置"""
    try:
        plugin_service = get_plugin_service()
        config = plugin_service.get_plugin_config(plugin_id)
        return {
            "success": True,
            "config": config
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取插件配置失败: {str(e)}")

@app.post("/api/plugins/video/{plugin_id}/config")
async def update_plugin_config(plugin_id: str, config: Dict[str, Any]):
    """更新插件配置"""
    try:
        plugin_service = get_plugin_service()
        success = plugin_service.update_plugin_config(plugin_id, config)
        return {
            "success": success,
            "message": "配置已更新" if success else "配置更新失败"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"更新插件配置失败: {str(e)}")

@app.post("/api/plugins/video/{plugin_id}/test")
async def test_plugin_connection(plugin_id: str):
    """测试插件连接"""
    try:
        plugin_service = get_plugin_service()
        result = plugin_service.test_plugin_connection(plugin_id)
        return result
    except Exception as e:
        return {
            "success": False,
            "message": f"测试失败: {str(e)}"
        }

@app.post("/api/plugins/video/import")
async def import_plugin(plugin_path: dict):
    """导入插件（从指定路径复制到插件目录）"""
    try:
        import shutil
        from pathlib import Path
        
        source_path = plugin_path.get('path')
        if not source_path:
            raise HTTPException(status_code=400, detail="未提供插件路径")
        
        source_dir = Path(source_path)
        if not source_dir.exists() or not source_dir.is_dir():
            raise HTTPException(status_code=400, detail="插件路径不存在或不是目录")
        
        # 检查是否包含 main.py
        main_py = source_dir / "main.py"
        if not main_py.exists():
            raise HTTPException(status_code=400, detail="插件目录中未找到 main.py 文件")
        
        plugin_service = get_plugin_service()
        plugins_dir = plugin_service.plugins_dir
        
        # 使用源目录名作为插件ID
        plugin_id = source_dir.name
        
        # 目标路径
        target_dir = plugins_dir / plugin_id
        
        # 如果目标已存在，询问是否覆盖（这里直接覆盖）
        if target_dir.exists():
            shutil.rmtree(target_dir)
        
        # 复制整个目录
        shutil.copytree(source_dir, target_dir)
        
        # 确保 plugin_utils.py 存在于 plugins 目录
        plugins_root = plugin_service.plugins_dir.parent
        plugin_utils_path = plugins_root / "plugin_utils.py"
        plugin_utils_source = Path(__file__).parent.parent / "plugins" / "plugin_utils.py"
        
        if plugin_utils_source.exists() and not plugin_utils_path.exists():
            print(f"[API] 复制 plugin_utils.py 到插件目录: {plugin_utils_path}")
            shutil.copy2(plugin_utils_source, plugin_utils_path)
        
        return {
            "success": True,
            "message": f"插件 '{plugin_id}' 导入成功",
            "plugin_id": plugin_id
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"导入失败: {str(e)}")

# 图片生成服务
@app.post("/api/images/generate")
async def generate_images(task_ids: List[str], workflow_template: str):
    try:
        # TODO: 实现ComfyUI图片生成逻辑
        
        return {
            "success": True,
            "message": "图片生成任务已提交",
            "task_ids": task_ids,
            "batch_id": f"batch_{int(datetime.now().timestamp())}"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"图片生成失败: {str(e)}")

# 视频生成服务
@app.post("/api/videos/generate")
async def generate_videos(task_ids: List[str]):
    try:
        # TODO: 实现云雾平台视频生成逻辑
        
        return {
            "success": True,
            "message": "视频生成任务已提交",
            "task_ids": task_ids,
            "batch_id": f"video_batch_{int(datetime.now().timestamp())}"
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"视频生成失败: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5000, log_level="info")