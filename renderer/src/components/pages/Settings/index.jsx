import React, { useState, useMemo } from 'react';
import { Settings as SettingsIcon, Key, Server, Image, Video, FolderOpen, Save, TestTube, CheckCircle, XCircle } from 'lucide-react';
import useSettingsStore from '../../../stores/useSettingsStore';
import { useLogStore } from '../../../stores/useLogStore';
import ClayButton from '../../ClayButton';
import './Settings.css';

const Settings = () => {
  const { apis, paths, updateApi, updatePath, testApiConnection, getConfigSummary } = useSettingsStore();
  const { addLog } = useLogStore();
  const [activeTab, setActiveTab] = useState('copywriting');
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState({});

  // 获取配置摘要
  const summary = useMemo(() => getConfigSummary(), [apis, paths]);

  // 标签页配置
  const tabs = [
    { id: 'copywriting', label: '文案生成API', icon: Key, apiKey: 'copywriting' },
    { id: 'comfyui', label: 'ComfyUI', icon: Server, apiKey: 'comfyui' },
    { id: 'imageCdn', label: '图床服务', icon: Image, apiKey: 'imageCdn' },
    { id: 'video', label: '视频平台', icon: Video, apiKey: 'video' },
    { id: 'paths', label: '路径设置', icon: FolderOpen, apiKey: null },
  ];

  // 当前标签页的API配置
  const currentApi = activeTab !== 'paths' ? apis[activeTab] : null;

  // 测试API连接
  const handleTestApi = async (apiKey) => {
    setTesting(prev => ({ ...prev, [apiKey]: true }));
    setTestResults(prev => ({ ...prev, [apiKey]: null }));

    try {
      const result = await testApiConnection(apiKey);
      setTestResults(prev => ({ ...prev, [apiKey]: result }));

      if (result.success) {
        addLog({
          type: 'success',
          message: `${tabs.find(t => t.apiKey === apiKey)?.label} 连接成功`,
          source: 'settings',
        });
      } else {
        addLog({
          type: 'error',
          message: `${tabs.find(t => t.apiKey === apiKey)?.label} 连接失败: ${result.message}`,
          source: 'settings',
        });
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [apiKey]: { success: false, message: error.message },
      }));
    } finally {
      setTesting(prev => ({ ...prev, [apiKey]: false }));
    }
  };

  // 保存API配置
  const handleSaveApi = (apiKey, config) => {
    updateApi(apiKey, config);
    addLog({
      type: 'success',
      message: `${tabs.find(t => t.apiKey === apiKey)?.label} 配置已保存`,
      source: 'settings',
    });
  };

  // 更新路径配置
  const handlePathChange = (pathType, value) => {
    updatePath(pathType, value);
  };

  // 渲染API配置表单
  const renderApiForm = (apiKey, config) => {
    const tab = tabs.find(t => t.apiKey === apiKey);
    const testResult = testResults[apiKey];
    const isTestingApi = testing[apiKey];

    return (
      <div className="clay-card" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <tab.icon style={{ width: '24px', height: '24px' }} />
              {tab.label}配置
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
              配置{tab.label}的相关参数
            </p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            {apiKey && (
              <ClayButton
                variant="secondary"
                onClick={() => handleTestApi(apiKey)}
                disabled={isTestingApi}
                loading={isTestingApi}
                leftIcon={TestTube}
              >
                测试连接
              </ClayButton>
            )}
          </div>
        </div>

        {/* 测试结果 */}
        {testResult && (
          <div
            className="clay-card"
            style={{
              padding: '16px',
              marginBottom: '24px',
              backgroundColor: testResult.success ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${testResult.success ? 'rgba(34, 197, 94, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {testResult.success ? (
                <CheckCircle style={{ width: '20px', height: '20px', color: 'var(--status-success)' }} />
              ) : (
                <XCircle style={{ width: '20px', height: '20px', color: 'var(--status-error)' }} />
              )}
              <span style={{ fontWeight: '500' }}>
                {testResult.success ? '连接成功' : '连接失败'}
              </span>
            </div>
            {testResult.message && (
              <p style={{ marginTop: '8px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                {testResult.message}
              </p>
            )}
          </div>
        )}

        {/* 配置表单 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {apiKey === 'copywriting' && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Base URL
                </label>
                <input
                  type="text"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.baseUrl || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, baseUrl: e.target.value })}
                  placeholder="https://api.example.com"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  API Key
                </label>
                <input
                  type="password"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.apiKey || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, apiKey: e.target.value })}
                  placeholder="请输入API密钥"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  模型
                </label>
                <select
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.model || 'deepseek-chat'}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, model: e.target.value })}
                >
                  <option value="deepseek-chat">DeepSeek Chat</option>
                  <option value="gpt-4">GPT-4</option>
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  id={`${apiKey}-enabled`}
                  checked={config.enabled || false}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, enabled: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor={`${apiKey}-enabled`} style={{ cursor: 'pointer' }}>
                  启用此API
                </label>
              </div>
            </>
          )}

          {apiKey === 'comfyui' && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Base URL
                </label>
                <input
                  type="text"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.baseUrl || 'http://127.0.0.1:8188'}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, baseUrl: e.target.value })}
                  placeholder="http://127.0.0.1:8188"
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  id={`${apiKey}-enabled`}
                  checked={config.enabled || false}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, enabled: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor={`${apiKey}-enabled`} style={{ cursor: 'pointer' }}>
                  启用ComfyUI
                </label>
              </div>
            </>
          )}

          {apiKey === 'imageCdn' && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Base URL
                </label>
                <input
                  type="text"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.baseUrl || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, baseUrl: e.target.value })}
                  placeholder="https://cdn.example.com"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Token
                </label>
                <input
                  type="password"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.token || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, token: e.target.value })}
                  placeholder="请输入Token"
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  id={`${apiKey}-enabled`}
                  checked={config.enabled || false}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, enabled: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor={`${apiKey}-enabled`} style={{ cursor: 'pointer' }}>
                  启用图床服务
                </label>
              </div>
            </>
          )}

          {apiKey === 'video' && (
            <>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  Base URL
                </label>
                <input
                  type="text"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.baseUrl || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, baseUrl: e.target.value })}
                  placeholder="https://yunwu.ai"
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                  API Key
                </label>
                <input
                  type="password"
                  className="clay-input"
                  style={{ width: '100%' }}
                  value={config.apiKey || ''}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, apiKey: e.target.value })}
                  placeholder="请输入API密钥"
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <input
                  type="checkbox"
                  id={`${apiKey}-enabled`}
                  checked={config.enabled || false}
                  onChange={(e) => handleSaveApi(apiKey, { ...config, enabled: e.target.checked })}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor={`${apiKey}-enabled`} style={{ cursor: 'pointer' }}>
                  启用视频平台
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // 渲染路径设置
  const renderPathsForm = () => {
    return (
      <div className="clay-card" style={{ padding: '24px' }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FolderOpen style={{ width: '24px', height: '24px' }} />
            路径设置
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            配置文件下载保存路径
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              图片下载路径
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                className="clay-input"
                style={{ flex: 1 }}
                value={paths.imageDownload || ''}
                onChange={(e) => handlePathChange('imageDownload', e.target.value)}
                placeholder="选择或输入图片保存路径"
              />
              <ClayButton
                variant="secondary"
                onClick={() => {
                  // TODO: 打开文件选择对话框
                  console.log('选择图片下载路径');
                }}
              >
                选择路径
              </ClayButton>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
              视频下载路径
            </label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <input
                type="text"
                className="clay-input"
                style={{ flex: 1 }}
                value={paths.videoDownload || ''}
                onChange={(e) => handlePathChange('videoDownload', e.target.value)}
                placeholder="选择或输入视频保存路径"
              />
              <ClayButton
                variant="secondary"
                onClick={() => {
                  // TODO: 打开文件选择对话框
                  console.log('选择视频下载路径');
                }}
              >
                选择路径
              </ClayButton>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <SettingsIcon style={{ width: '28px', height: '28px' }} />
          参数设置
        </h1>
        <p style={{ color: '#666' }}>配置API服务和路径设置</p>
      </div>

      {/* 配置摘要 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
            {summary.configuredApis}/{summary.totalApis}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>已配置API</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
            {summary.configuredPaths}/{summary.totalPaths}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>已配置路径</div>
        </div>
      </div>

      {/* 标签页导航 */}
      <div className="clay-card" style={{ padding: '8px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const apiConfig = tab.apiKey ? apis[tab.apiKey] : null;
            const isEnabled = apiConfig?.enabled || false;

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  borderRadius: '12px',
                  border: 'none',
                  background: isActive
                    ? 'linear-gradient(135deg, var(--accent-mint) 0%, var(--accent-mint-shadow) 100%)'
                    : 'transparent',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  fontWeight: isActive ? '600' : '500',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'all 0.2s',
                }}
              >
                <Icon style={{ width: '18px', height: '18px' }} />
                <span>{tab.label}</span>
                {isEnabled && tab.apiKey && (
                  <div
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      backgroundColor: isActive ? 'white' : 'var(--status-success)',
                      marginLeft: '4px',
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 标签页内容 */}
      <div className="settings-tab-content">
        {activeTab === 'paths' ? (
          renderPathsForm()
        ) : (
          renderApiForm(activeTab, currentApi)
        )}
      </div>
    </div>
  );
};

export default Settings;
