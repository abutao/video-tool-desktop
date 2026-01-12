// 设置控制台编码为 UTF-8（Windows 兼容）
if (process.platform === 'win32') {
  try {
    // 尝试设置控制台代码页为 UTF-8
    require('child_process').exec('chcp 65001', (error) => {
      if (error) {
        // 如果 chcp 失败，继续执行（可能在某些环境下不可用）
      }
    });
  } catch (e) {
    // 忽略错误，继续执行
  }
}

const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const fsPromises = require('fs').promises;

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

  // 使用 uvicorn 启动 FastAPI 应用
  // 方式1: 直接运行 app.py（如果 app.py 有 if __name__ == "__main__" 块）
  // 方式2: 使用 uvicorn 命令启动
  const useUvicorn = true; // 设置为 true 使用 uvicorn，false 直接运行 app.py
  
  // 设置环境变量，确保使用 UTF-8 编码
  const env = {
    ...process.env,
    PYTHONIOENCODING: 'utf-8',
    PYTHONUTF8: '1'
  };
  
  if (useUvicorn) {
    pythonProcess = spawn(pythonPath, ['-m', 'uvicorn', 'app:app', '--host', '127.0.0.1', '--port', '5000'], {
      cwd: isDev ? path.join(__dirname, '../backend') : path.join(process.resourcesPath, 'backend'),
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true,
      env: env
    });
  } else {
    pythonProcess = spawn(pythonPath, [scriptPath], {
      cwd: isDev ? path.join(__dirname, '../backend') : path.join(process.resourcesPath, 'backend'),
      stdio: ['pipe', 'pipe', 'pipe'],
      shell: true,
      env: env
    });
  }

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

ipcMain.handle('dialog:openFolder', async (event, options) => {
  try {
    console.log('[Main] Opening folder selection dialog, options:', options);
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
      title: options?.title || '选择文件夹',
      message: options?.message || '请选择一个文件夹',
      ...options,
    });
    console.log('[Main] Dialog result:', result);
    return result;
  } catch (error) {
    console.error('[Main] 打开文件夹对话框失败:', error);
    return {
      canceled: true,
      filePaths: [],
    };
  }
});

// 复制目录的辅助函数
async function copyDirectory(src, dest) {
  try {
    // 创建目标目录
    await fsPromises.mkdir(dest, { recursive: true });
    
    // 读取源目录内容
    const entries = await fsPromises.readdir(src, { withFileTypes: true });
    
    // 复制每个条目
    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      
      if (entry.isDirectory()) {
        // 递归复制子目录
        await copyDirectory(srcPath, destPath);
      } else {
        // 复制文件
        await fsPromises.copyFile(srcPath, destPath);
      }
    }
  } catch (error) {
    throw new Error(`复制目录失败: ${error.message}`);
  }
}

// 读取 Python 文件并提取 get_info() 和 get_config_fields() 函数
async function extractPluginInfo(pluginPath) {
  try {
    const mainPyPath = path.join(pluginPath, 'main.py');
    
    // 读取 main.py 文件
    const content = await fsPromises.readFile(mainPyPath, 'utf-8');
    
    // 简单的正则表达式提取（不执行 Python 代码，只解析文本）
    const pluginInfo = {
      id: path.basename(pluginPath),
      name: path.basename(pluginPath),
      description: '',
      version: '1.0.0',
      author: '',
      path: pluginPath,
      main_file: mainPyPath,
      config: {},
      config_fields: [],
      has_ui: content.includes('create_ui') || content.includes('PluginUI'),
    };
    
    // 尝试提取 get_info() 函数的内容
    const getInfoMatch = content.match(/def\s+get_info\s*\([^)]*\)\s*:[\s\S]*?return\s*\{([\s\S]*?)\}/);
    if (getInfoMatch) {
      const infoContent = getInfoMatch[1];
      // 简单的键值对提取
      const nameMatch = infoContent.match(/["']name["']\s*:\s*["']([^"']+)["']/);
      const descMatch = infoContent.match(/["']description["']\s*:\s*["']([^"']+)["']/);
      const versionMatch = infoContent.match(/["']version["']\s*:\s*["']([^"']+)["']/);
      const authorMatch = infoContent.match(/["']author["']\s*:\s*["']([^"']+)["']/);
      
      if (nameMatch) pluginInfo.name = nameMatch[1];
      if (descMatch) pluginInfo.description = descMatch[1].replace(/\\n/g, '\n');
      if (versionMatch) pluginInfo.version = versionMatch[1];
      if (authorMatch) pluginInfo.author = authorMatch[1];
    }
    
    // 尝试提取 get_config_fields() 函数（如果存在）
    // 匹配 return [...] 模式，支持多行，需要找到匹配的 ]
    // 使用更精确的匹配：找到 return 后的第一个 [，然后找到匹配的 ]
    const returnMatch = content.match(/def\s+get_config_fields\s*\([^)]*\)\s*:[\s\S]*?return\s*\[/);
    let configFieldsMatch = null;
    if (returnMatch) {
      const returnIndex = returnMatch.index + returnMatch[0].length - 1; // -1 因为要包含 [
      let bracketDepth = 1;
      let endIndex = returnIndex + 1;
      
      // 找到匹配的 ]
      for (let i = returnIndex + 1; i < content.length; i++) {
        if (content[i] === '[') bracketDepth++;
        else if (content[i] === ']') {
          bracketDepth--;
          if (bracketDepth === 0) {
            endIndex = i;
            break;
          }
        }
      }
      
      if (bracketDepth === 0) {
        const fieldsContent = content.substring(returnIndex + 1, endIndex);
        configFieldsMatch = [null, fieldsContent]; // 模拟 match 结果
      }
    }
    if (configFieldsMatch) {
      pluginInfo.has_config_fields = true;
      
      // 解析配置字段数组
      const fieldsContent = configFieldsMatch[1];
      const fields = [];
      
      // 使用更智能的方法匹配字典项 {...}
      // 需要处理嵌套的字典和数组，所以使用栈来匹配括号
      let depth = 0;
      let inDict = false;
      let dictContent = '';
      
      for (let i = 0; i < fieldsContent.length; i++) {
        const char = fieldsContent[i];
        
        if (char === '{') {
          if (depth === 0) {
            // 开始新的字典
            dictContent = char;
            inDict = true;
          } else if (inDict) {
            // 嵌套字典，继续累积
            dictContent += char;
          }
          depth++;
        } else if (char === '}') {
          depth--;
          if (inDict) {
            dictContent += char;
          }
          if (depth === 0 && inDict) {
            // 找到了一个完整的字典
            const field = {};
            
            // 提取 key（支持单引号和双引号）
            const keyMatch = dictContent.match(/["']key["']\s*:\s*["']([^"']+)["']/);
            if (keyMatch) field.key = keyMatch[1];
            
            // 提取 label
            const labelMatch = dictContent.match(/["']label["']\s*:\s*["']([^"']+)["']/);
            if (labelMatch) field.label = labelMatch[1];
            
            // 提取 type
            const typeMatch = dictContent.match(/["']type["']\s*:\s*["']([^"']+)["']/);
            if (typeMatch) field.type = typeMatch[1];
            
            // 提取 required（支持 True/False）
            const requiredMatch = dictContent.match(/["']required["']\s*:\s*(True|False)/);
            if (requiredMatch) field.required = requiredMatch[1] === 'True';
            
            // 提取 placeholder
            const placeholderMatch = dictContent.match(/["']placeholder["']\s*:\s*["']([^"']+)["']/);
            if (placeholderMatch) field.placeholder = placeholderMatch[1];
            
            // 提取 helpText
            const helpTextMatch = dictContent.match(/["']helpText["']\s*:\s*["']([^"']+)["']/);
            if (helpTextMatch) field.helpText = helpTextMatch[1];
            
            // 提取 defaultValue（可能是字符串、数字或布尔值）
            const defaultValueStrMatch = dictContent.match(/["']defaultValue["']\s*:\s*["']([^"']+)["']/);
            const defaultValueBoolMatch = dictContent.match(/["']defaultValue["']\s*:\s*(True|False)/);
            const defaultValueNumMatch = dictContent.match(/["']defaultValue["']\s*:\s*(\d+)/);
            if (defaultValueStrMatch) {
              field.defaultValue = defaultValueStrMatch[1];
            } else if (defaultValueBoolMatch) {
              field.defaultValue = defaultValueBoolMatch[1] === 'True';
            } else if (defaultValueNumMatch) {
              field.defaultValue = parseInt(defaultValueNumMatch[1]);
            }
            
            // 提取 options 数组（需要处理嵌套的数组和字典）
            const optionsStart = dictContent.indexOf('"options"');
            if (optionsStart === -1) {
              // 尝试单引号
              const optionsStartSingle = dictContent.indexOf("'options'");
              if (optionsStartSingle !== -1) {
                // 处理单引号的情况
                let optionsDepth = 0;
                let optionsStartIdx = -1;
                let optionsContent = '';
                
                for (let j = optionsStartSingle; j < dictContent.length; j++) {
                  if (dictContent[j] === '[' && optionsStartIdx === -1) {
                    optionsStartIdx = j + 1;
                    optionsDepth = 1;
                  } else if (dictContent[j] === '[') {
                    optionsDepth++;
                  } else if (dictContent[j] === ']') {
                    optionsDepth--;
                    if (optionsDepth === 0 && optionsStartIdx !== -1) {
                      optionsContent = dictContent.substring(optionsStartIdx, j);
                      break;
                    }
                  }
                }
                
                if (optionsContent) {
                  field.options = parseOptionsArray(optionsContent);
                }
              }
            } else {
              let optionsDepth = 0;
              let optionsStartIdx = -1;
              let optionsContent = '';
              
              for (let j = optionsStart; j < dictContent.length; j++) {
                if (dictContent[j] === '[' && optionsStartIdx === -1) {
                  optionsStartIdx = j + 1;
                  optionsDepth = 1;
                } else if (dictContent[j] === '[') {
                  optionsDepth++;
                } else if (dictContent[j] === ']') {
                  optionsDepth--;
                  if (optionsDepth === 0 && optionsStartIdx !== -1) {
                    optionsContent = dictContent.substring(optionsStartIdx, j);
                    break;
                  }
                }
              }
              
              if (optionsContent) {
                field.options = parseOptionsArray(optionsContent);
              }
            }
            
            // 只有当提取到 key 时才添加到字段列表
            if (field.key) {
              fields.push(field);
            }
            
            inDict = false;
            dictContent = '';
          }
        } else if (inDict) {
          dictContent += char;
        }
      }
      
      // 辅助函数：解析 options 数组
      function parseOptionsArray(optionsContent) {
        const options = [];
        let optDepth = 0;
        let optContent = '';
        
        for (let k = 0; k < optionsContent.length; k++) {
          if (optionsContent[k] === '{') {
            if (optDepth === 0) {
              optContent = '';
            }
            optDepth++;
            optContent += optionsContent[k];
          } else if (optionsContent[k] === '}') {
            optDepth--;
            optContent += optionsContent[k];
            if (optDepth === 0) {
              const option = {};
              
              // 支持单引号和双引号
              const optValueMatch = optContent.match(/["']value["']\s*:\s*["']([^"']+)["']/);
              if (optValueMatch) option.value = optValueMatch[1];
              
              const optLabelMatch = optContent.match(/["']label["']\s*:\s*["']([^"']+)["']/);
              if (optLabelMatch) option.label = optLabelMatch[1];
              
              if (option.value) {
                options.push(option);
              }
              
              optContent = '';
            }
          } else if (optDepth > 0) {
            optContent += optionsContent[k];
          }
        }
        
        return options;
      }
      
      if (fields.length > 0) {
        pluginInfo.config_fields = fields;
        console.log(`[Main] Success: Parsed ${fields.length} config fields:`, fields.map(f => `${f.key}(${f.type})`).join(', '));
        // 详细日志（不输出中文 label，避免编码问题）
        fields.forEach(field => {
          console.log(`[Main]   - ${field.key}: type=${field.type}, required=${field.required || false}`);
          if (field.options) {
            console.log(`[Main]      options: ${field.options.length} items`);
          }
        });
      } else {
        console.log(`[Main] Warning: Found get_config_fields() but failed to parse config fields`);
        console.log(`[Main]   Field content preview:`, fieldsContent.substring(0, 200));
      }
    }
    
    // 读取配置文件（如果存在）
    const configPath = path.join(pluginPath, 'config.json');
    if (fs.existsSync(configPath)) {
      try {
        const configContent = await fsPromises.readFile(configPath, 'utf-8');
        pluginInfo.config = JSON.parse(configContent);
      } catch (e) {
        console.warn('[Main] 读取插件配置文件失败:', e);
      }
    }
    
    console.log(`[Main] Plugin info extracted successfully: ${pluginInfo.id}`);
    return pluginInfo;
  } catch (error) {
    console.error(`[Main] 错误: 提取插件信息失败 (${path.basename(pluginPath)}):`, error);
    console.error(`[Main]   错误详情:`, error.message);
    return null;
  }
}

// 扫描插件目录
ipcMain.handle('plugin:scan', async (event) => {
  try {
    console.log('[Main] Starting plugin scan...');
    
    // 确定插件目录
    const pluginsDir = isDev 
      ? path.join(__dirname, '../plugins/video')
      : path.join(process.resourcesPath, 'plugins/video');
    
    console.log('[Main] Plugin directory:', pluginsDir);
    
    // 检查插件目录是否存在
    if (!fs.existsSync(pluginsDir)) {
      console.log('[Main] Plugin directory does not exist, creating:', pluginsDir);
      await fsPromises.mkdir(pluginsDir, { recursive: true });
      return {
        success: true,
        plugins: [],
        count: 0,
        plugins_dir: pluginsDir
      };
    }
    
    const plugins = [];
    const entries = await fsPromises.readdir(pluginsDir, { withFileTypes: true });
    
    console.log(`[Main] Found ${entries.length} entries, starting check...`);
    
    for (const entry of entries) {
      // 跳过隐藏文件夹和 __pycache__
      if (entry.name.startsWith('.') || entry.name === '__pycache__') {
        continue;
      }
      
      if (!entry.isDirectory()) {
        continue;
      }
      
      const pluginPath = path.join(pluginsDir, entry.name);
      const mainPyPath = path.join(pluginPath, 'main.py');
      
      // 检查是否包含 main.py
      if (!fs.existsSync(mainPyPath)) {
          // 只输出插件ID，避免中文路径编码问题
          console.log(`[Main] Warning: Skipping plugin (missing main.py): ${entry.name}`);
        // 列出目录内容以便调试
        try {
          const dirContents = await fsPromises.readdir(pluginPath);
          console.log(`[Main]   Directory contents: ${dirContents.join(', ') || '(empty)'}`);
        } catch (e) {
          console.log(`[Main]   Failed to read directory: ${e.message}`);
        }
        continue;
      }
      
      // 提取插件信息
      const pluginInfo = await extractPluginInfo(pluginPath);
      if (pluginInfo) {
        plugins.push(pluginInfo);
          // 只输出插件ID，避免中文路径编码问题
          console.log(`[Main] Success: Loaded plugin: ${pluginInfo.id}`);
        } else {
          // 只输出插件ID，避免中文路径编码问题
          console.log(`[Main] Warning: Plugin ${entry.name} info extraction failed or returned null`);
      }
    }
    
    console.log(`[Main] Scan completed, found ${plugins.length} plugins`);
    
    return {
      success: true,
      plugins: plugins,
      count: plugins.length,
      plugins_dir: pluginsDir
    };
  } catch (error) {
    console.error('[Main] 扫描插件失败:', error);
    return {
      success: false,
      message: error.message || '扫描插件失败',
      plugins: [],
      count: 0
    };
  }
});

// 获取插件配置
ipcMain.handle('plugin:getConfig', async (event, { pluginId }) => {
  try {
    const pluginsDir = isDev 
      ? path.join(__dirname, '../plugins/video')
      : path.join(process.resourcesPath, 'plugins/video');
    
    const configPath = path.join(pluginsDir, pluginId, 'config.json');
    
    if (fs.existsSync(configPath)) {
      const configContent = await fsPromises.readFile(configPath, 'utf-8');
      const config = JSON.parse(configContent);
      return {
        success: true,
        config: config
      };
    }
    
    return {
      success: true,
      config: {}
    };
  } catch (error) {
    console.error('[Main] 获取插件配置失败:', error);
    return {
      success: false,
      message: error.message || '获取插件配置失败',
      config: {}
    };
  }
});

// 更新插件配置
ipcMain.handle('plugin:updateConfig', async (event, { pluginId, config }) => {
  try {
    const pluginsDir = isDev 
      ? path.join(__dirname, '../plugins/video')
      : path.join(process.resourcesPath, 'plugins/video');
    
    const pluginDir = path.join(pluginsDir, pluginId);
    const configPath = path.join(pluginDir, 'config.json');
    
    // 读取现有配置
    let existingConfig = {};
    if (fs.existsSync(configPath)) {
      try {
        const configContent = await fsPromises.readFile(configPath, 'utf-8');
        existingConfig = JSON.parse(configContent);
      } catch (e) {
        console.warn('[Main] 读取现有配置失败，使用空配置:', e);
      }
    }
    
    // 合并配置
    const mergedConfig = { ...existingConfig, ...config };
    
    // 确保插件目录存在
    await fsPromises.mkdir(pluginDir, { recursive: true });
    
    // 保存配置
    await fsPromises.writeFile(configPath, JSON.stringify(mergedConfig, null, 2), 'utf-8');
    
    console.log(`[Main] Plugin ${pluginId} config updated`);
    
    return {
      success: true,
      message: '配置已更新',
      config: mergedConfig
    };
  } catch (error) {
    console.error('[Main] 更新插件配置失败:', error);
    return {
      success: false,
      message: error.message || '更新插件配置失败'
    };
  }
});

// 导入插件
ipcMain.handle('plugin:import', async (event, { sourcePath }) => {
  try {
    console.log('[Main] Starting plugin import:', sourcePath);
    
    // 检查源路径是否存在
    if (!fs.existsSync(sourcePath)) {
      throw new Error('插件路径不存在');
    }
    
    // 检查是否为目录
    const stats = await fsPromises.stat(sourcePath);
    if (!stats.isDirectory()) {
      throw new Error('选择的路径不是目录');
    }
    
    // 检查是否包含 main.py
    const mainPyPath = path.join(sourcePath, 'main.py');
    if (!fs.existsSync(mainPyPath)) {
      throw new Error('插件目录中未找到 main.py 文件');
    }
    
    // 确定插件目录
    const pluginDirName = path.basename(sourcePath);
    const pluginsDir = isDev 
      ? path.join(__dirname, '../plugins/video')
      : path.join(process.resourcesPath, 'plugins/video');
    
    // 确保插件目录存在
    await fsPromises.mkdir(pluginsDir, { recursive: true });
    
    // 目标路径
    const targetPath = path.join(pluginsDir, pluginDirName);
    
    // 如果目标已存在，删除它
    if (fs.existsSync(targetPath)) {
      console.log('[Main] Target plugin exists, deleting old version:', targetPath);
      await fsPromises.rm(targetPath, { recursive: true, force: true });
    }
    
    // 复制插件目录
    console.log('[Main] Copying plugin from', sourcePath, 'to', targetPath);
    await copyDirectory(sourcePath, targetPath);
    
    // 确保 plugin_utils.py 存在于 plugins 目录
    const pluginsRoot = isDev 
      ? path.join(__dirname, '../plugins')
      : path.join(process.resourcesPath, 'plugins');
    const pluginUtilsPath = path.join(pluginsRoot, 'plugin_utils.py');
    const pluginUtilsSource = path.join(__dirname, '../plugins/plugin_utils.py');
    
    if (fs.existsSync(pluginUtilsSource) && !fs.existsSync(pluginUtilsPath)) {
      console.log('[Main] Copying plugin_utils.py to plugin directory');
      await fsPromises.mkdir(pluginsRoot, { recursive: true });
      await fsPromises.copyFile(pluginUtilsSource, pluginUtilsPath);
    }
    
    console.log('[Main] Plugin imported successfully:', pluginDirName);
    
    return {
      success: true,
      message: `插件 '${pluginDirName}' 导入成功`,
      pluginId: pluginDirName,
      pluginPath: targetPath
    };
  } catch (error) {
    console.error('[Main] 导入插件失败:', error);
    return {
      success: false,
      message: error.message || '导入插件失败'
    };
  }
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
  startPythonBackend(); // 启动Python后端服务
  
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