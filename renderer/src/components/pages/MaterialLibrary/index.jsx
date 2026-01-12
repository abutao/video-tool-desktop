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
    <div className="material-library-page" style={{ padding: '20px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Package style={{ width: '28px', height: '28px' }} />
          素材库
        </h1>
        <p style={{ color: '#666' }}>管理提示词模板、角色、场景和工作流模板</p>
      </div>

      {/* 搜索栏 */}
      <div className="clay-card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Search style={{ width: '20px', height: '20px', color: 'var(--text-secondary)', flexShrink: 0 }} />
          <input
            type="text"
            className="clay-input"
            style={{ flex: 1, padding: '10px 12px' }}
            placeholder="搜索模板、角色、场景或工作流..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="tab-buttons clay-card" style={{ marginBottom: '20px', padding: '8px', display: 'flex', gap: '8px' }}>
        {tabs.map(tab => {
          const Icon = tab.icon;
          const count = stats[tab.id === 'prompt' ? 'promptTemplates' : tab.id === 'role' ? 'roles' : tab.id === 'scene' ? 'scenes' : 'workflows'];
          return (
            <ClayButton
              key={tab.id}
              variant={activeTab === tab.id ? 'accent' : 'ghost'}
              size="small"
              onClick={() => setActiveTab(tab.id)}
              leftIcon={Icon}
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
