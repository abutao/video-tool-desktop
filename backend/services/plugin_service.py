"""
视频平台插件服务
用于扫描、加载和管理视频生成插件
"""
import os
import sys
import importlib.util
import json
from pathlib import Path
from typing import List, Dict, Any, Optional
import traceback


class PluginService:
    """插件服务类"""
    
    def __init__(self, plugins_dir: Optional[str] = None):
        """
        初始化插件服务
        
        Args:
            plugins_dir: 插件目录路径，默认为项目根目录下的 plugins/video 目录
        """
        if plugins_dir is None:
            # 默认插件目录：video-tool-desktop/plugins/video
            # __file__ 是 backend/services/plugin_service.py
            # 路径: backend/services/plugin_service.py -> backend/services -> backend -> video-tool-desktop
            # 所以需要向上3级到 video-tool-desktop 目录
            current_file = Path(__file__).resolve()
            video_tool_dir = current_file.parent.parent.parent  # backend/services -> backend -> video-tool-desktop
            plugins_dir = video_tool_dir / "plugins" / "video"
            
            # 如果路径不存在，尝试从当前工作目录查找
            if not plugins_dir.exists():
                cwd = Path.cwd()
                print(f"[PluginService] 默认插件目录不存在，尝试从工作目录查找...")
                print(f"[PluginService] 当前工作目录: {cwd}")
                
                # 尝试从当前工作目录查找
                alt_plugins_dir = cwd / "plugins" / "video"
                if alt_plugins_dir.exists():
                    plugins_dir = alt_plugins_dir
                    print(f"[PluginService] 使用工作目录下的插件目录: {plugins_dir}")
                else:
                    # 尝试从 video-tool-desktop 目录查找（如果从项目根目录启动）
                    video_tool_dir_alt = cwd / "video-tool-desktop" / "plugins" / "video"
                    if video_tool_dir_alt.exists():
                        plugins_dir = video_tool_dir_alt
                        print(f"[PluginService] 使用 video-tool-desktop 下的插件目录: {plugins_dir}")
                    else:
                        # 尝试从 backend 目录的父目录查找
                        backend_dir = cwd if cwd.name == 'backend' else cwd / "backend"
                        if backend_dir.exists() and backend_dir.name == 'backend':
                            parent_dir = backend_dir.parent
                            plugins_dir = parent_dir / "plugins" / "video"
                            print(f"[PluginService] 尝试从 backend 父目录查找: {plugins_dir}")
            
            print(f"[PluginService] 最终插件目录: {plugins_dir}")
            print(f"[PluginService] 插件目录是否存在: {plugins_dir.exists()}")
            print(f"[PluginService] 当前工作目录: {Path.cwd()}")
            print(f"[PluginService] __file__ 路径: {current_file}")
            print(f"[PluginService] video-tool-desktop 目录: {video_tool_dir}")
        
        self.plugins_dir = Path(plugins_dir)
        self.plugins_dir.mkdir(parents=True, exist_ok=True)
        self.plugins_cache: Dict[str, Dict[str, Any]] = {}
        print(f"[PluginService] 初始化完成，插件目录: {self.plugins_dir}")
    
    def scan_plugins(self) -> List[Dict[str, Any]]:
        """
        扫描插件目录，发现所有插件
        
        Returns:
            插件信息列表
        """
        plugins = []
        
        print(f"[PluginService] 开始扫描插件目录: {self.plugins_dir}")
        
        if not self.plugins_dir.exists():
            print(f"[PluginService] 错误: 插件目录不存在: {self.plugins_dir}")
            return plugins
        
        print(f"[PluginService] 插件目录存在，开始遍历...")
        
        # 遍历插件目录
        for plugin_folder in self.plugins_dir.iterdir():
            print(f"[PluginService] 检查: {plugin_folder.name} (是否为目录: {plugin_folder.is_dir()})")
            
            if not plugin_folder.is_dir():
                continue
            
            # 跳过隐藏文件夹和 __pycache__
            if plugin_folder.name.startswith('.') or plugin_folder.name == '__pycache__':
                print(f"[PluginService] 跳过: {plugin_folder.name}")
                continue
            
            plugin_main = plugin_folder / "main.py"
            if not plugin_main.exists():
                print(f"[PluginService] 警告: 插件 {plugin_folder.name} 缺少 main.py")
                continue
            
            print(f"[PluginService] 尝试加载插件: {plugin_folder.name}")
            try:
                plugin_info = self._load_plugin_info(plugin_folder)
                if plugin_info:
                    plugins.append(plugin_info)
                    print(f"[PluginService] 成功加载插件: {plugin_info.get('name', plugin_folder.name)}")
                else:
                    print(f"[PluginService] 警告: 插件 {plugin_folder.name} 加载返回 None")
            except Exception as e:
                print(f"[PluginService] 错误: 加载插件 {plugin_folder.name} 失败: {e}")
                traceback.print_exc()
                continue
        
        print(f"[PluginService] 扫描完成，共找到 {len(plugins)} 个插件")
        return plugins
    
    def _load_plugin_info(self, plugin_folder: Path) -> Optional[Dict[str, Any]]:
        """
        加载插件信息
        
        Args:
            plugin_folder: 插件文件夹路径
            
        Returns:
            插件信息字典，如果加载失败返回None
        """
        plugin_main = plugin_folder / "main.py"
        plugin_id = plugin_folder.name
        
        try:
            # 动态加载插件模块
            spec = importlib.util.spec_from_file_location(
                f"plugin_{plugin_id}", 
                plugin_main
            )
            if spec is None or spec.loader is None:
                return None
            
            module = importlib.util.module_from_spec(spec)
            # 将插件目录和父目录都添加到sys.path，以便插件可以导入依赖
            plugin_parent = str(plugin_folder.parent)
            plugins_root = str(plugin_folder.parent.parent)  # plugins 目录
            
            # 添加路径，确保 plugin_utils 可以被导入
            if plugins_root not in sys.path:
                sys.path.insert(0, plugins_root)
            if plugin_parent not in sys.path:
                sys.path.insert(0, plugin_parent)
            if str(plugin_folder) not in sys.path:
                sys.path.insert(0, str(plugin_folder))
            spec.loader.exec_module(module)
            
            # 获取插件信息
            plugin_info = {
                "id": plugin_id,
                "name": plugin_id,
                "description": "",
                "version": "1.0.0",
                "author": "",
                "path": str(plugin_folder),
                "main_file": str(plugin_main),
            }
            
            # 如果插件有 get_info() 函数，使用它获取信息
            if hasattr(module, 'get_info'):
                try:
                    info = module.get_info()
                    if isinstance(info, dict):
                        plugin_info.update(info)
                        plugin_info["id"] = plugin_id  # 确保ID不变
                except Exception as e:
                    print(f"警告: 插件 {plugin_id} 的 get_info() 执行失败: {e}")
            
            # 检查是否有必需的 generate 函数
            if not hasattr(module, 'generate'):
                print(f"警告: 插件 {plugin_id} 缺少必需的 generate() 函数")
                return None
            
            # 尝试获取插件配置字段定义（如果插件有 get_config_fields 函数）
            config_fields = []
            if hasattr(module, 'get_config_fields'):
                try:
                    fields = module.get_config_fields()
                    if isinstance(fields, list):
                        config_fields = fields
                        print(f"成功: 插件 {plugin_id} 定义了 {len(config_fields)} 个配置字段")
                except Exception as e:
                    print(f"警告: 插件 {plugin_id} 的 get_config_fields() 执行失败: {e}")
            
            plugin_info["config_fields"] = config_fields
            
            # 尝试获取插件配置参数（从配置文件）
            config_path = plugin_folder / "config.json"
            config = {}
            if config_path.exists():
                try:
                    with open(config_path, 'r', encoding='utf-8') as f:
                        config = json.load(f)
                except Exception as e:
                    print(f"警告: 读取插件 {plugin_id} 配置失败: {e}")
            
            plugin_info["config"] = config
            plugin_info["has_ui"] = hasattr(module, 'create_ui')
            
            # 缓存插件模块（可选，用于后续调用）
            self.plugins_cache[plugin_id] = {
                "module": module,
                "info": plugin_info
            }
            
            return plugin_info
            
        except Exception as e:
            print(f"错误: 加载插件 {plugin_id} 失败: {e}")
            traceback.print_exc()
            return None
    
    def get_plugin_config(self, plugin_id: str) -> Dict[str, Any]:
        """
        获取插件配置
        
        Args:
            plugin_id: 插件ID
            
        Returns:
            插件配置字典
        """
        plugin_folder = self.plugins_dir / plugin_id
        config_path = plugin_folder / "config.json"
        
        if config_path.exists():
            try:
                with open(config_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except Exception as e:
                print(f"警告: 读取插件 {plugin_id} 配置失败: {e}")
        
        return {}
    
    def update_plugin_config(self, plugin_id: str, config: Dict[str, Any]) -> bool:
        """
        更新插件配置
        
        Args:
            plugin_id: 插件ID
            config: 配置字典
            
        Returns:
            是否成功
        """
        try:
            plugin_folder = self.plugins_dir / plugin_id
            plugin_folder.mkdir(parents=True, exist_ok=True)
            
            config_path = plugin_folder / "config.json"
            
            # 读取现有配置
            existing_config = {}
            if config_path.exists():
                try:
                    with open(config_path, 'r', encoding='utf-8') as f:
                        existing_config = json.load(f)
                except:
                    pass
            
            # 合并配置
            existing_config.update(config)
            
            # 保存配置
            with open(config_path, 'w', encoding='utf-8') as f:
                json.dump(existing_config, f, ensure_ascii=False, indent=2)
            
            return True
            
        except Exception as e:
            print(f"错误: 更新插件 {plugin_id} 配置失败: {e}")
            traceback.print_exc()
            return False
    
    def test_plugin_connection(self, plugin_id: str) -> Dict[str, Any]:
        """
        测试插件连接（如果插件有测试函数）
        
        Args:
            plugin_id: 插件ID
            
        Returns:
            测试结果
        """
        try:
            if plugin_id not in self.plugins_cache:
                plugin_info = self._load_plugin_info(self.plugins_dir / plugin_id)
                if not plugin_info:
                    return {
                        "success": False,
                        "message": "插件不存在或加载失败"
                    }
            
            plugin_module = self.plugins_cache[plugin_id]["module"]
            config = self.get_plugin_config(plugin_id)
            
            # 如果插件有 test_connection 函数，调用它
            if hasattr(plugin_module, 'test_connection'):
                try:
                    result = plugin_module.test_connection(config)
                    return result if isinstance(result, dict) else {
                        "success": bool(result),
                        "message": "测试完成"
                    }
                except Exception as e:
                    return {
                        "success": False,
                        "message": f"测试失败: {str(e)}"
                    }
            
            # 否则进行基本检查
            # 检查必需的配置项（根据插件类型不同而不同）
            required_fields = config.get('required_fields', [])
            missing_fields = [field for field in required_fields if not config.get(field)]
            
            if missing_fields:
                return {
                    "success": False,
                    "message": f"缺少必需配置: {', '.join(missing_fields)}"
                }
            
            return {
                "success": True,
                "message": "配置完整"
            }
            
        except Exception as e:
            return {
                "success": False,
                "message": f"测试失败: {str(e)}"
            }


# 全局插件服务实例
_plugin_service: Optional[PluginService] = None


def get_plugin_service() -> PluginService:
    """获取全局插件服务实例"""
    global _plugin_service
    if _plugin_service is None:
        _plugin_service = PluginService()
    return _plugin_service
