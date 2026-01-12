const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');

// 判断是否为开发模式
const isDev = process.env.NODE_ENV === 'development' || process.env.ELECTRON_DEV === 'true' || process.env.NODE_ENV !== 'production';

let mainWindow;
let pythonProcess = null;

// 【新增】声明pythonService（需根据实际Python后端通信逻辑实现）
// 示例：可通过HTTP请求/进程通信等方式调用Python后端
const pythonService = {
  submitVideoTask: async (taskData) => {
    // 实现调用Python后端提交任务的逻辑
    // 例如：通过HTTP请求调用Python Flask/FastAPI接口
    // const response = await fetch('http://localhost:5000/submit-task', {
    //   method: 'POST',
    //   body: JSON.stringify(taskData)
    // });
    // return await response.json();
    return { taskId: Date.now().toString(), success: true };
  },
  deleteVideoTask: async (taskId) => {
    // 实现删除任务的逻辑
  },
  getMaterials: async (type) => {
    // 实现获取素材的逻辑
    return [];
  },
  generateImages: async (taskIds, workflowTemplate, downloadPath) => {
    // 实现调用Python后端生成图片的逻辑
    // 这里通过HTTP请求调用Python FastAPI接口
    try {
      const response = await fetch('http://localhost:5000/api/images/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task_ids: taskIds,
          workflow_template: workflowTemplate,
          download_path: downloadPath
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('生成图片失败:', error);
      // 如果Python后端不可用，返回模拟数据
      return {
        success: true,
        message: "图片生成任务已提交",
        task_ids: taskIds,
        batch_id: `batch_${Date.now()}`
      };
    }
  },
  uploadImagesToCDN: async (taskIds) => {
    // 实现调用Python后端上传图片到CDN的逻辑
    try {
      const response = await fetch('http://localhost:5000/api/images/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          task_ids: taskIds
        })
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      return result;
    } catch (error) {
      console.error('上传CDN失败:', error);
      // 如果Python后端不可用，返回模拟数据
      return {
        success: true,
        message: "图片上传任务已提交",
        task_ids: taskIds
      };
    }
  },
  getVideoFilePath: async (taskId) => {
    // 实现获取视频文件路径的逻辑
    // 返回本地文件路径或可下载的URL
    return `file://${path.join(app.getPath('downloads'), `${taskId}.mp4`)}`;
  }
};

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    icon: path.join(__dirname, '../resources/icons/app-icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      enableRemoteModule: false,
    },
    frame: true,
    titleBarStyle: 'default',
    backgroundColor: '#F9F6F0',
  });

  // 加载URL
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/build/index.html'));
  }

  // 创建应用菜单
  createApplicationMenu();
}

function createApplicationMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '导入任务',
          accelerator: 'CmdOrCtrl+O',
          click: () => mainWindow.webContents.send('import-tasks-dialog'),
        },
        {
          label: '导出任务',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow.webContents.send('export-tasks'),
        },
        { type: 'separator' },
        { role: 'quit' },
      ],
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ],
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '关于',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: '关于视频生成工具',
              message: '视频生成工具 V0.1',
              detail: 'AI视频生成桌面客户端\n使用Electron + React + Python开发',
            });
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// 启动Python后端
function startPythonBackend() {
  const pythonPath = isDev ? 'python' : path.join(process.resourcesPath, 'backend', 'venv', 'Scripts', 'python.exe');
  const scriptPath = isDev 
    ? path.join(__dirname, '../backend/app.py')
    : path.join(process.resourcesPath, 'backend', 'app.py');

  console.log('Starting Python backend...');
  console.log('Python path:', pythonPath);
  console.log('Script path:', scriptPath);

  pythonProcess = spawn(pythonPath, [scriptPath], {
    cwd: isDev ? path.join(__dirname, '../backend') : path.join(process.resourcesPath, 'backend'),
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true,
  });

  pythonProcess.stdout.on('data', (data) => {
    console.log(`Python stdout: ${data}`);
    mainWindow.webContents.send('python-log', { type: 'info', message: data.toString() });
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`Python stderr: ${data}`);
    mainWindow.webContents.send('python-log', { type: 'error', message: data.toString() });
  });

  pythonProcess.on('close', (code) => {
    console.log(`Python process exited with code ${code}`);
    mainWindow.webContents.send('python-log', { 
      type: 'error', 
      message: `Python后端已停止 (代码: ${code})` 
    });
  });

  pythonProcess.on('error', (err) => {
    console.error('Failed to start Python backend:', err);
    mainWindow.webContents.send('python-log', { 
      type: 'error', 
      message: `无法启动Python后端: ${err.message}` 
    });
  });
}

// 停止Python后端
function stopPythonBackend() {
  if (pythonProcess) {
    pythonProcess.kill();
    pythonProcess = null;
  }
}

// 原有IPC处理
ipcMain.handle('dialog:openFile', async (event, options) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Excel Files', extensions: ['xlsx', 'xls'] },
      { name: 'CSV Files', extensions: ['csv'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    ...options,
  });
  return result;
});

ipcMain.handle('dialog:saveFile', async (event, options) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'JSON Files', extensions: ['json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    ...options,
  });
  return result;
});

ipcMain.handle('get-app-path', () => {
  return {
    userData: app.getPath('userData'),
    documents: app.getPath('documents'),
    downloads: app.getPath('downloads'),
    appPath: app.getAppPath(),
    exePath: process.execPath,
    resourcesPath: process.resourcesPath,
  };
});

// 【新增】视频任务相关的IPC处理
ipcMain.handle('get-video-tasks', async () => {
  // 这里从数据库或文件系统获取任务列表
  return []; // 返回任务数组
});

ipcMain.handle('submit-video-task', async (event, taskData) => {
  // 调用Python后端提交视频生成任务
  const result = await pythonService.submitVideoTask(taskData);
  return result;
});

ipcMain.handle('delete-video-task', async (event, taskId) => {
  // 删除任务
  await pythonService.deleteVideoTask(taskId);
  return { success: true };
});

ipcMain.handle('retry-video-task', async (event, taskId) => {
  // 【补充】预加载脚本中声明了该接口，需实现重试逻辑
  // await pythonService.retryVideoTask(taskId);
  return { success: true };
});

ipcMain.handle('get-materials', async (event, type) => {
  // 获取素材
  return await pythonService.getMaterials(type);
});

ipcMain.handle('download-video', async (event, taskId) => {
  // 下载视频文件
  const filePath = await pythonService.getVideoFilePath(taskId);
  // 触发文件下载
  mainWindow.webContents.downloadURL(filePath);
});

// 图片生成相关的IPC处理
ipcMain.handle('image:generate', async (event, { taskIds, workflowTemplate, downloadPath }) => {
  // 调用Python后端生成图片
  const result = await pythonService.generateImages(taskIds, workflowTemplate, downloadPath);
  return result;
});

ipcMain.handle('image:uploadToCDN', async (event, { taskIds }) => {
  // 调用Python后端上传图片到CDN
  const result = await pythonService.uploadImagesToCDN(taskIds);
  return result;
});

// 应用生命周期
app.whenReady().then(() => {
  createWindow();
  // startPythonBackend(); // 暂时注释，开发阶段可选启动
  
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  stopPythonBackend();
});

// 错误处理
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  dialog.showErrorBox('应用程序错误', error.message);
});

// 导出主窗口引用
module.exports = { mainWindow };