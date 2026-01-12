# AI视频生成工具桌面客户端

这是一个基于 Electron + React + Python 的AI视频生成桌面应用程序，支持批量商品视频制作、AI文案生成、图像生成等功能。

## 功能特性

- 🎬 AI驱动的商品视频生成
- 📝 批量文案创作与优化
- 🖼️ AI图像生成与处理
- 📊 任务管理与进度跟踪
- ⚙️ API配置管理
- 📁 素材库管理

## 技术栈

- **前端**: React, TailwindCSS
- **桌面框架**: Electron
- **后端**: Python FastAPI
- **数据库**: SQLite
- **状态管理**: Zustand

## 项目结构

```
video-tool-desktop/
├── backend/                 # Python后端 (FastAPI)
│   ├── app.py              # 主应用入口
│   ├── models/             # 数据模型
│   ├── services/           # 业务逻辑服务
│   └── utils/              # 工具函数
├── main/                   # Electron主进程
│   ├── main.js             # 主进程逻辑
│   ├── preload.js          # 预加载脚本
│   └── python-server.js    # Python服务器管理
├── renderer/               # React渲染进程
│   ├── src/
│   │   ├── components/     # React组件
│   │   ├── stores/         # Zustand状态管理
│   │   └── utils/          # 工具函数
│   └── public/             # 静态资源
└── resources/              # 应用资源
```

## 安装与运行

### 环境要求

- Node.js >= 16.x
- Python >= 3.8
- npm 或 yarn

### 安装步骤

1. 克隆项目：
```bash
git clone <your-repo-url>
cd video-tool-desktop
```

2. 安装前端依赖：
```bash
cd renderer
npm install
cd ..
```

3. 安装主应用依赖：
```bash
npm install
```

4. 设置Python后端：
```bash
# 在backend目录下安装Python依赖
cd backend
pip install fastapi uvicorn python-multipart pandas
```

5. 启动开发模式：
```bash
npm run dev
```

## 构建应用

构建桌面应用：
```bash
npm run dist
```

## 配置说明

应用支持以下配置项：
- AI文案API密钥
- 图像生成API配置
- CDN上传设置
- 自定义工作流模板

## 开发说明

- React前端运行在 http://localhost:3000
- Electron主进程管理Python后端服务
- Python FastAPI后端默认运行在 http://localhost:5000
- SQLite数据库存储任务和配置信息

## 贡献

欢迎提交Issue和Pull Request来改进这个项目。

## 许可证

MIT License