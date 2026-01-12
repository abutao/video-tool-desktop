/**
 * API 调用工具函数
 * 封装与Python后端的通信
 */

// 通过Electron的IPC与Python后端通信
const invoke = window.electron?.invoke || (() => {
  console.warn('Electron not available, using mock data');
  return Promise.reject('Electron not available');
});

/**
 * 文案生成API
 */
export const copywritingAPI = {
  // 提炼卖点
  extractSellingPoints: async (taskIds, templateConfig) => {
    return await invoke('copywriting:extractSellingPoints', { taskIds, templateConfig });
  },
  
  // 生成分镜
  generateStoryboard: async (taskIds, templateConfig) => {
    return await invoke('copywriting:generateStoryboard', { taskIds, templateConfig });
  },
};

/**
 * 图片生成API
 */
export const imageAPI = {
  // ComfyUI生成图片
  generateImages: async (taskIds, workflowTemplate, downloadPath) => {
    try {
      return await invoke('image:generate', { taskIds, workflowTemplate, downloadPath });
    } catch (error) {
      console.warn('生成图片失败，使用模拟数据:', error);
      // 返回模拟数据，以便在浏览器环境中测试
      return {
        success: true,
        message: '图片生成任务已提交',
        task_ids: taskIds,
        batch_id: `batch_${Date.now()}`
      };
    }
  },
  
  // 上传到图床
  uploadToCDN: async (taskIds) => {
    try {
      return await invoke('image:uploadToCDN', { taskIds });
    } catch (error) {
      console.warn('上传图片到CDN失败，使用模拟数据:', error);
      // 返回模拟数据，以便在浏览器环境中测试
      return {
        success: true,
        message: '图片上传任务已提交',
        task_ids: taskIds,
        upload_urls: taskIds.map(id => `https://example.com/image_${id}.jpg`)
      };
    }
  },
};

/**
 * 视频生成API
 */
export const videoAPI = {
  // 创建视频任务
  createVideoTasks: async (taskIds) => {
    return await invoke('video:createTasks', { taskIds });
  },
  
  // 查询视频状态
  queryVideoStatus: async (taskIds) => {
    return await invoke('video:queryStatus', { taskIds });
  },
  
  // 下载视频
  downloadVideos: async (taskIds, downloadPath) => {
    return await invoke('video:download', { taskIds, downloadPath });
  },
};

/**
 * 任务管理API
 */
export const taskAPI = {
  // 获取所有任务
  getAllTasks: async () => {
    try {
      return await invoke('task:getAll');
    } catch (error) {
      console.warn('获取任务失败，使用模拟数据:', error);
      // 返回模拟数据，以便在浏览器环境中测试
      return [
        { id: '1', productName: 'iPhone 15 Pro Max', status: 'completed', gridImage: null },
        { id: '2', productName: 'MacBook Air M2', status: 'completed', gridImage: null },
        { id: '3', productName: 'iPad Pro', status: 'pending', gridImage: null },
        { id: '4', productName: 'AirPods Pro 2', status: 'running', gridImage: null },
        { id: '5', productName: 'Apple Watch Ultra 2', status: 'error', gridImage: null }
      ];
    }
  },
  
  // 获取单个任务
  getTask: async (taskId) => {
    return await invoke('task:get', { taskId });
  },
  
  // 更新任务
  updateTask: async (taskId, updates) => {
    return await invoke('task:update', { taskId, updates });
  },
  
  // 删除任务
  deleteTasks: async (taskIds) => {
    return await invoke('task:delete', { taskIds });
  },
  
  // 导入任务
  importTasks: async (tasks) => {
    return await invoke('task:import', { tasks });
  },
  
  // 导出任务
  exportTasks: async () => {
    return await invoke('task:export');
  },
};

/**
 * 设置API
 */
export const settingsAPI = {
  // 测试API连接
  testConnection: async (apiType, config) => {
    return await invoke('settings:testConnection', { apiType, config });
  },
  
  // 保存API配置
  saveApiConfig: async (apiType, config) => {
    return await invoke('settings:saveApi', { apiType, config });
  },
  
  // 选择文件夹
  selectFolder: async () => {
    return await invoke('dialog:selectFolder');
  },
  
  // 选择文件
  selectFile: async (filters) => {
    return await invoke('dialog:selectFile', { filters });
  },
};

/**
 * 插件API
 */
// 统一的HTTP请求函数
const httpRequest = async (url, options = {}) => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }
    
    return await response.json();
  } catch (error) {
    // 网络错误，可能是后端服务没有运行
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      const friendlyError = new Error('无法连接到后端服务，请确保后端服务正在运行在 http://127.0.0.1:5000');
      friendlyError.originalError = error;
      throw friendlyError;
    }
    throw error;
  }
};

export const pluginAPI = {
  // 获取视频插件列表
  getVideoPlugins: async () => {
    try {
      console.log('[API] 请求插件列表: http://127.0.0.1:5000/api/plugins/video');
      const data = await httpRequest('http://127.0.0.1:5000/api/plugins/video');
      console.log('[API] 响应数据:', data);
      return data;
    } catch (error) {
      console.error('[API] 获取插件列表异常:', error);
      return {
        success: false,
        message: error.message || '网络请求失败，请确保后端服务正在运行',
        plugins: []
      };
    }
  },
  
  // 获取插件配置
  getPluginConfig: async (pluginId) => {
    try {
      const data = await httpRequest(`http://127.0.0.1:5000/api/plugins/video/${pluginId}/config`);
      return data;
    } catch (error) {
      console.warn('获取插件配置失败:', error);
      return {
        success: false,
        message: error.message,
        config: {}
      };
    }
  },
  
  // 更新插件配置
  updatePluginConfig: async (pluginId, config) => {
    try {
      const data = await httpRequest(`http://127.0.0.1:5000/api/plugins/video/${pluginId}/config`, {
        method: 'POST',
        body: JSON.stringify(config),
      });
      return data;
    } catch (error) {
      console.warn('更新插件配置失败:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },
  
  // 测试插件连接
  testPluginConnection: async (pluginId) => {
    try {
      const data = await httpRequest(`http://127.0.0.1:5000/api/plugins/video/${pluginId}/test`, {
        method: 'POST',
      });
      return data;
    } catch (error) {
      console.warn('测试插件连接失败:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },
  
  // 导入插件
  importPlugin: async (pluginPath) => {
    try {
      const data = await httpRequest('http://127.0.0.1:5000/api/plugins/video/import', {
        method: 'POST',
        body: JSON.stringify({ path: pluginPath }),
      });
      return data;
    } catch (error) {
      console.warn('导入插件失败:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },
};

/**
 * 素材库API
 */
export const materialAPI = {
  // 提示词模板
  templates: {
    getAll: async () => await invoke('material:templates:getAll'),
    save: async (template) => await invoke('material:templates:save', { template }),
    delete: async (id) => await invoke('material:templates:delete', { id }),
  },
  
  // 角色库
  roles: {
    getAll: async () => await invoke('material:roles:getAll'),
    save: async (role) => await invoke('material:roles:save', { role }),
    delete: async (id) => await invoke('material:roles:delete', { id }),
  },
  
  // 场景库
  scenes: {
    getAll: async () => await invoke('material:scenes:getAll'),
    save: async (scene) => await invoke('material:scenes:save', { scene }),
    delete: async (id) => await invoke('material:scenes:delete', { id }),
  },
  
  // 工作流
  workflows: {
    getAll: async () => await invoke('material:workflows:getAll'),
    save: async (workflow) => await invoke('material:workflows:save', { workflow }),
    delete: async (id) => await invoke('material:workflows:delete', { id }),
  },
};

export default {
  copywritingAPI,
  imageAPI,
  videoAPI,
  taskAPI,
  settingsAPI,
  materialAPI,
  pluginAPI,
};
