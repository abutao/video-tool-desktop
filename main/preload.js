const { contextBridge, ipcRenderer } = require('electron');

// 安全地暴露API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 对话框API
  openFileDialog: (options) => ipcRenderer.invoke('dialog:openFile', options),
  saveFileDialog: (options) => ipcRenderer.invoke('dialog:saveFile', options),
  openFolderDialog: (options) => ipcRenderer.invoke('dialog:openFolder', options),
  
  // 文件系统API
  readFile: (filePath) => ipcRenderer.invoke('fs:readFile', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('fs:writeFile', filePath, content),
  exists: (filePath) => ipcRenderer.invoke('fs:exists', filePath),
  
  // 插件管理API
  scanPlugins: () => ipcRenderer.invoke('plugin:scan'),
  getPluginConfig: (pluginId) => ipcRenderer.invoke('plugin:getConfig', { pluginId }),
  updatePluginConfig: (pluginId, config) => ipcRenderer.invoke('plugin:updateConfig', { pluginId, config }),
  importPlugin: (sourcePath) => ipcRenderer.invoke('plugin:import', { sourcePath }),
  
  // 应用路径
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  
  // Python后端通信
  pythonRequest: (endpoint, data) => ipcRenderer.invoke('python:request', endpoint, data),
  
  // 日志
  sendLog: (logData) => ipcRenderer.send('log:message', logData),
  
  // 系统通知
  showNotification: (title, body) => ipcRenderer.send('notification:show', title, body),
  
  // 事件监听
  onPythonLog: (callback) => ipcRenderer.on('python-log', (event, data) => callback(data)),
  onImportDialog: (callback) => ipcRenderer.on('import-tasks-dialog', () => callback()),
  
  // 移除监听器
  removePythonLogListener: () => ipcRenderer.removeAllListeners('python-log'),
  removeImportDialogListener: () => ipcRenderer.removeAllListeners('import-tasks-dialog'),
});

// 添加全局变量供开发时使用
if (process.env.NODE_ENV === 'development') {
  contextBridge.exposeInMainWorld('__devtools', {
    reload: () => ipcRenderer.send('reload'),
    openDevTools: () => ipcRenderer.send('open-dev-tools'),
  });
}