import React, { useState, useMemo } from 'react';
import { 
  Package, FileText, User, Map, Network, Search
} from 'lucide-react';
import ClayButton from '../../ClayButton';
import useMaterialStore from '../../../stores/useMaterialStore';
import PromptTemplate from './components/PromptTemplate';
import RoleTemplate from './components/RoleTemplate';
import SceneTemplate from './components/SceneTemplate';
import WorkflowTemplate from './components/WorkflowTemplate';
import './MaterialLibrary.css';

const MaterialLibrary = () => {
  const [activeTab, setActiveTab] = useState('prompt'); // prompt, role, scene, workflow
  const [searchQuery, setSearchQuery] = useState('');
  
  const { promptTemplates, roles, scenes, workflows } = useMaterialStore();
  
  // 标签页配置
  const tabs = [
    { id: 'prompt', label: '提示词模板', icon: FileText },
    { id: 'role', label: '角色库', icon: User },
    { id: 'scene', label: '场景库', icon: Map },
    { id: 'workflow', label: '工作流模板', icon: Network },
  ];

  // 获取统计数据
  const stats = useMemo(() => ({
    promptTemplates: promptTemplates?.length || 0,
    roles: roles?.length || 0,
    scenes: scenes?.length || 0,
    workflows: workflows?.length || 0,
  }), [promptTemplates, roles, scenes, workflows]);

  // 渲染当前标签页内容
  const renderTabContent = () => {
    switch (activeTab) {
      case 'prompt':
        return <PromptTemplate searchQuery={searchQuery} />;
      case 'role':
        return <RoleTemplate searchQuery={searchQuery} />;
      case 'scene':
        return <SceneTemplate searchQuery={searchQuery} />;
      case 'workflow':
        return <WorkflowTemplate searchQuery={searchQuery} />;
      default:
        return null;
    }
  };

  return (
    <div className="material-library-page" style={{ padding: '24px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ 
          fontSize: '28px', 
          fontWeight: 'bold', 
          marginBottom: '8px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '12px',
          color: 'var(--text-primary)'
        }}>
          <Package style={{ width: '32px', height: '32px', color: 'var(--accent-mint)' }} />
          素材库
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', margin: 0 }}>
          管理提示词模板、角色、场景和工作流模板
        </p>
      </div>

      {/* 搜索栏 */}
      <div className="clay-card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Search style={{ width: '20px', height: '20px', color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            className="clay-input"
            style={{ 
              flex: 1, 
              padding: '10px 12px',
              fontSize: '14px',
              border: 'none',
              background: 'transparent',
              outline: 'none'
            }}
            placeholder="搜索模板、角色、场景或工作流..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="tab-buttons clay-card" style={{ 
        marginBottom: '20px', 
        padding: '8px', 
        display: 'flex', 
        gap: '8px',
        flexWrap: 'wrap'
      }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const count = stats[tab.id === 'prompt' ? 'promptTemplates' : tab.id === 'role' ? 'roles' : tab.id === 'scene' ? 'scenes' : 'workflows'];
          const isActive = activeTab === tab.id;
          return (
            <ClayButton
              key={tab.id}
              variant={isActive ? 'accent' : 'ghost'}
              size="small"
              onClick={() => setActiveTab(tab.id)}
              leftIcon={Icon}
              style={{
                minWidth: '140px',
                justifyContent: 'center'
              }}
            >
              {tab.label} ({count})
            </ClayButton>
          );
        })}
      </div>

      {/* 标签页内容 */}
      <div className="tab-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default MaterialLibrary;
