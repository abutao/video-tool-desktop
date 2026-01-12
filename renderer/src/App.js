import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TaskList from './components/pages/TaskList';
import Copywriting from './components/pages/Copywriting';
import ImageGen from './components/pages/ImageGen';
import VideoGen from './components/pages/VideoGen';
import MaterialLibrary from './components/pages/MaterialLibrary';
import Settings from './components/pages/Settings';
import LogPanel from './components/LogPanel';
import './styles/index.css';
import './styles/variables.css';

const App = () => {
  const [currentPage, setCurrentPage] = useState('task-list');
  const [showLogPanel, setShowLogPanel] = useState(false);

  // 页面映射
  const pageComponents = {
    'copywriting': Copywriting,
    'image-gen': ImageGen,
    'video-gen': VideoGen,
    'task-list': TaskList,
    'settings': Settings,
    'material-library': MaterialLibrary,
  };

  const CurrentPageComponent = pageComponents[currentPage] || TaskList;

  return (
    <div className="app-container" style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100vh',
      width: '100vw',
      overflow: 'hidden'
    }}>
      {/* 主容器：侧边栏 + 主操作区 */}
      <div style={{ 
        display: 'flex', 
        flex: 1, 
        overflow: 'hidden',
        minHeight: 0
      }}>
        {/* 左侧侧边栏 */}
        <Sidebar 
          currentPage={currentPage} 
          onPageChange={setCurrentPage}
          onLogToggle={() => setShowLogPanel(!showLogPanel)}
        />

        {/* 右侧主操作区 */}
        <div style={{
          flex: 1,
          overflow: 'auto',
          backgroundColor: '#F9F6F0',
          padding: '24px',
        }}>
          <CurrentPageComponent />
        </div>
      </div>

      {/* 底部日志区 - 只在需要时显示 */}
      {showLogPanel && <LogPanel />}
    </div>
  );
};

export default App;
