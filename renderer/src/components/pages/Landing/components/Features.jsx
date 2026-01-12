import React from 'react';
import { 
  FileText, 
  Image, 
  Video, 
  Zap, 
  Database, 
  Settings,
  Sparkles,
  CloudUpload,
  Download
} from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: FileText,
      title: 'AI 文案生成',
      description: '智能生成产品卖点和分镜脚本，支持自定义模板，让文案创作更高效',
      color: 'coral'
    },
    {
      icon: Image,
      title: '批量图片生成',
      description: '集成 ComfyUI，批量生成高质量产品图，支持多工作流模板',
      color: 'pink'
    },
    {
      icon: Video,
      title: '一键视频制作',
      description: '对接云雾平台，从脚本到成片全自动，支持批量任务处理',
      color: 'mint'
    },
    {
      icon: Zap,
      title: '高效任务管理',
      description: '统一任务列表，全流程状态追踪，支持批量导入导出操作',
      color: 'yellow'
    },
    {
      icon: Database,
      title: '智能素材库',
      description: '管理提示词模板、角色场景配置，可复用素材提升效率',
      color: 'coral'
    },
    {
      icon: CloudUpload,
      title: '图床自动上传',
      description: '生成图片自动上传到图床，获取 CDN 链接，加速内容分发',
      color: 'mint'
    },
    {
      icon: Settings,
      title: '灵活 API 配置',
      description: '支持多平台 API 接入，火山引擎、ComfyUI、七牛云等',
      color: 'pink'
    },
    {
      icon: Download,
      title: '批量下载管理',
      description: '支持批量下载图片和视频，自动重命名，本地文件管理',
      color: 'yellow'
    }
  ];

  return (
    <section className="features-section">
      <div className="features-container">
        <div className="section-header">
          <h2 className="section-title">强大的功能特性</h2>
          <p className="section-description">
            从文案创作到视频输出，一站式解决方案
          </p>
        </div>
        
        <div className="features-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div key={index} className={`feature-card ${feature.color}`}>
                <div className="feature-icon">
                  <Icon size={28} />
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Features;
