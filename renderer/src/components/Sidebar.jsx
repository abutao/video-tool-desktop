import React, { useState } from 'react';
import { FileText, Image, Video, List, Settings, Folder, Terminal } from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ currentPage, onPageChange, onLogToggle }) => {
  const menuItems = [
    { id: 'copywriting', label: '文案生成', icon: FileText },
    { id: 'image-gen', label: '图片生成', icon: Image },
    { id: 'video-gen', label: '视频生成', icon: Video },
    { id: 'task-list', label: '任务列表', icon: List },
    { id: 'settings', label: '参数设置', icon: Settings },
    { id: 'material-library', label: '素材库', icon: Folder },
  ];

  return (
    <div className="sidebar">
      {/* 顶部软件名称 */}
      <div className="sidebar-header">
        <h1 className="app-title">视频生成工具</h1>
        <p className="app-version">V0.1</p>
      </div>

      {/* 导航菜单 */}
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          
          return (
            <button
              key={item.id}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onPageChange(item.id)}
            >
              <Icon className="nav-icon" />
              <span className="nav-label">{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      {/* 底部日志按钮 */}
      <div className="sidebar-footer">
        <button
          className="nav-item"
          onClick={onLogToggle}
        >
          <Terminal className="nav-icon" />
          <span className="nav-label">日志</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
