import React, { useState, useMemo, useEffect } from 'react';
import { Settings as SettingsIcon, Key, Server, Image, Video, FolderOpen, Save, TestTube, Plus, RefreshCw, Package, Upload } from 'lucide-react';
import useSettingsStore from '../../../stores/useSettingsStore';
import { useLogStore } from '../../../stores/useLogStore';
import ClayButton from '../../ClayButton';
import ApiPlatformCard from './components/ApiPlatformCard';
import TestResultCard from './components/TestResultCard';
import VideoPluginCard from './components/VideoPluginCard';
import { copywritingPlatforms } from './constants/copywritingPlatforms';
import { imageGenPlatforms } from './constants/imageGenPlatforms';
import { pluginAPI } from '../../../utils/api';
import './Settings.css';

const Settings = () => {
  const { 
    apis, 
    paths, 
    updateApi, 
    updatePath, 
    testApiConnection, 
    getConfigSummary,
    updateCopywritingPlatform,
    selectCopywritingPlatform,
    updateImageGenPlatform,
    selectImageGenPlatform,
  } = useSettingsStore();
  const { addLog } = useLogStore();
  const [activeTab, setActiveTab] = useState('copywriting');
  const [testResults, setTestResults] = useState({});
  const [testing, setTesting] = useState({});
  const [videoPlugins, setVideoPlugins] = useState([]);
  const [loadingPlugins, setLoadingPlugins] = useState(false);
  const [selectedVideoPlugin, setSelectedVideoPlugin] = useState(null);

  // 获取配置摘要
  const summary = useMemo(() => getConfigSummary(), [apis, paths]);

  // 标签页配置
  const tabs = [
    { id: 'copywriting', label: '文案生成API', icon: Key, apiKey: 'copywriting' },
    { id: 'imageGen', label: '图片生成', icon: Image, apiKey: 'imageGen' },
    { id: 'imageCdn', label: '图床服务', icon: Image, apiKey: 'imageCdn' },
    { id: 'video', label: '视频平台', icon: Video, apiKey: 'video' },
    { id: 'paths', label: '路径设置', icon: FolderOpen, apiKey: null },
  ];

  // 当前标签页的API配置
  const currentApi = activeTab !== 'paths' && activeTab !== 'copywriting' && activeTab !== 'imageGen' ? apis[activeTab] : null;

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

  // 测试文案生成API平台连接
  const handleTestCopywritingPlatform = async (platformId) => {
    const testKey = `copywriting-${platformId}`;
    setTesting(prev => ({ ...prev, [testKey]: true }));
    setTestResults(prev => ({ ...prev, [testKey]: null }));

    try {
      // TODO: 实现实际的API测试
      const platform = copywritingPlatforms.find(p => p.id === platformId);
      const config = apis.copywriting?.platforms?.[platformId] || {};
      
      // 模拟测试
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = {
        success: !!(config.apiKey && config.model),
        message: config.apiKey && config.model ? '连接成功' : '请填写完整的配置信息',
      };
      
      setTestResults(prev => ({ ...prev, [testKey]: result }));

      if (result.success) {
        addLog({
          type: 'success',
          message: `${platform?.name} 连接成功`,
          source: 'settings',
        });
      } else {
        addLog({
          type: 'error',
          message: `${platform?.name} 连接失败: ${result.message}`,
          source: 'settings',
        });
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [testKey]: { success: false, message: error.message },
      }));
    } finally {
      setTesting(prev => ({ ...prev, [testKey]: false }));
    }
  };

  // 更新文案生成API平台配置
  const handleUpdateCopywritingPlatform = (platformId, config) => {
    updateCopywritingPlatform(platformId, config);
    addLog({
      type: 'success',
      message: '配置已保存',
      source: 'settings',
    });
  };

  // 选择文案生成API平台
  const handleSelectCopywritingPlatform = (platformId) => {
    selectCopywritingPlatform(platformId);
    addLog({
      type: 'info',
      message: `已选择 ${copywritingPlatforms.find(p => p.id === platformId)?.name}`,
      source: 'settings',
    });
  };

  // 测试图片生成API平台连接
  const handleTestImageGenPlatform = async (platformId) => {
    const testKey = `imageGen-${platformId}`;
    setTesting(prev => ({ ...prev, [testKey]: true }));
    setTestResults(prev => ({ ...prev, [testKey]: null }));

    try {
      // TODO: 实现实际的API测试
      const platform = imageGenPlatforms.find(p => p.id === platformId);
      const config = apis.imageGen?.platforms?.[platformId] || {};
      
      // 模拟测试
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = {
        success: !!(config.baseUrl && (platformId === 'comfyui' || (config.apiKey && config.model))),
        message: config.baseUrl && (platformId === 'comfyui' || (config.apiKey && config.model)) 
          ? '连接成功' 
          : '请填写完整的配置信息',
      };
      
      setTestResults(prev => ({ ...prev, [testKey]: result }));

      if (result.success) {
        addLog({
          type: 'success',
          message: `${platform?.name} 连接成功`,
          source: 'settings',
        });
      } else {
        addLog({
          type: 'error',
          message: `${platform?.name} 连接失败: ${result.message}`,
          source: 'settings',
        });
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [testKey]: { success: false, message: error.message },
      }));
    } finally {
      setTesting(prev => ({ ...prev, [testKey]: false }));
    }
  };

  // 更新图片生成API平台配置
  const handleUpdateImageGenPlatform = (platformId, config) => {
    updateImageGenPlatform(platformId, config);
    addLog({
      type: 'success',
      message: '配置已保存',
      source: 'settings',
    });
  };

  // 选择图片生成API平台
  const handleSelectImageGenPlatform = (platformId) => {
    selectImageGenPlatform(platformId);
    addLog({
      type: 'info',
      message: `已选择 ${imageGenPlatforms.find(p => p.id === platformId)?.name}`,
      source: 'settings',
    });
  };

  // 清除测试结果
  const handleClearTestResult = (testKey) => {
    setTestResults(prev => {
      const newResults = { ...prev };
      delete newResults[testKey];
      return newResults;
    });
  };

  // 检查后端服务是否可用
  const checkBackendService = async () => {
    try {
      const response = await fetch('http://127.0.0.1:5000/docs', { 
        method: 'HEAD',
        mode: 'no-cors',
        cache: 'no-cache'
      });
      return true;
    } catch (error) {
      // 尝试访问健康检查端点
      try {
        const healthResponse = await fetch('http://127.0.0.1:5000/', {
          method: 'GET',
          cache: 'no-cache'
        });
        return healthResponse.ok;
      } catch {
        return false;
      }
    }
  };

  // 加载视频插件列表
  const loadVideoPlugins = async () => {
    setLoadingPlugins(true);
    setVideoPlugins([]); // 清空现有列表
    
    try {
      console.log('[Settings] 开始加载视频插件...');
      
      let result;
      
      // 优先使用 Electron API（不依赖后端服务）
      if (window.electronAPI && window.electronAPI.scanPlugins) {
        console.log('[Settings] 使用 Electron API 扫描插件...');
        result = await window.electronAPI.scanPlugins();
        console.log('[Settings] Electron API 返回结果:', result);
      } else {
        // 回退到后端API
        console.log('[Settings] Electron API 不可用，尝试使用后端API...');
        
        // 先检查后端服务是否可用
        const backendAvailable = await checkBackendService();
        if (!backendAvailable) {
          console.warn('[Settings] 后端服务不可用，尝试等待...');
          // 等待2秒后重试
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
        
        result = await pluginAPI.getVideoPlugins();
        console.log('[Settings] 后端API返回结果:', result);
      }
      
      if (result && result.success !== false) {
        const plugins = result.plugins || [];
        console.log('[Settings] 找到插件:', plugins);
        setVideoPlugins(plugins);
        
        if (plugins.length > 0) {
          addLog({
            type: 'success',
            message: `已加载 ${plugins.length} 个视频插件`,
            source: 'settings',
          });
        } else {
          addLog({
            type: 'warning',
            message: '未找到任何插件，请检查 plugins/video 目录下是否有插件',
            source: 'settings',
          });
        }
      } else {
        console.error('[Settings] 加载插件失败:', result);
        const errorMsg = result?.message || result?.detail || '加载插件列表失败';
        
        // 提供更详细的错误信息和解决建议
        let userFriendlyMessage = errorMsg;
        if (errorMsg.includes('无法连接到后端服务') || errorMsg.includes('Failed to fetch')) {
          userFriendlyMessage = '无法连接到后端服务 (http://127.0.0.1:5000)。\n' +
            '可能的原因：\n' +
            '1. 后端服务未启动 - 请确保使用 start.py 启动应用，或手动启动后端服务\n' +
            '2. 后端服务启动失败 - 请检查后端控制台的错误信息\n' +
            '3. 端口被占用 - 请检查是否有其他程序占用 5000 端口\n' +
            '4. 防火墙阻止 - 请检查防火墙设置';
        }
        
        addLog({
          type: 'error',
          message: userFriendlyMessage,
          source: 'settings',
        });
      }
    } catch (error) {
      console.error('[Settings] 加载插件异常:', error);
      let errorMessage = error.message || '网络请求失败';
      
      // 提供更友好的错误提示
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('无法连接到后端服务')) {
        errorMessage = '无法连接到后端服务，请确保后端服务正在运行在 http://127.0.0.1:5000。\n' +
          '如果使用 start.py 启动，后端服务会自动启动。\n' +
          '如果后端服务未启动，请检查 Electron 主进程的控制台输出。';
      }
      
      addLog({
        type: 'error',
        message: `加载插件失败: ${errorMessage}`,
        source: 'settings',
      });
    } finally {
      setLoadingPlugins(false);
    }
  };

  // 选择视频插件
  const handleSelectVideoPlugin = (pluginId) => {
    setSelectedVideoPlugin(pluginId);
    updateApi('video', { selectedPlugin: pluginId });
    addLog({
      type: 'info',
      message: `已选择插件: ${videoPlugins.find(p => p.id === pluginId)?.name || pluginId}`,
      source: 'settings',
    });
  };

  // 更新视频插件配置
  const handleUpdateVideoPlugin = async (pluginId, config) => {
    try {
      // 优先使用 Electron API（不依赖后端服务）
      let result;
      if (window.electronAPI && window.electronAPI.updatePluginConfig) {
        console.log('[Settings] 使用 Electron API 更新配置:', pluginId);
        result = await window.electronAPI.updatePluginConfig(pluginId, config);
      } else {
        // 回退到后端API
        console.log('[Settings] 使用后端API更新配置:', pluginId);
        result = await pluginAPI.updatePluginConfig(pluginId, config);
      }
      
      if (result && result.success) {
        addLog({
          type: 'success',
          message: '插件配置已保存',
          source: 'settings',
        });
      } else {
        addLog({
          type: 'error',
          message: result?.message || '保存配置失败',
          source: 'settings',
        });
      }
    } catch (error) {
      addLog({
        type: 'error',
        message: `保存配置失败: ${error.message}`,
        source: 'settings',
      });
    }
  };

  // 导入插件
  const handleImportPlugin = async () => {
    try {
      console.log('[Settings] 开始导入插件流程...');
      
      // 检查 electronAPI 是否可用
      if (!window.electronAPI) {
        console.error('[Settings] window.electronAPI 不存在');
        addLog({
          type: 'error',
          message: '无法访问文件系统API，请确保在Electron环境中运行',
          source: 'settings',
        });
        return;
      }

      if (!window.electronAPI.openFolderDialog) {
        console.error('[Settings] window.electronAPI.openFolderDialog 不存在');
        addLog({
          type: 'error',
          message: '文件夹选择对话框API不可用',
          source: 'settings',
        });
        return;
      }

      console.log('[Settings] 打开文件夹选择对话框...');
      
      // 打开文件夹选择对话框
      const result = await window.electronAPI.openFolderDialog({
        title: '选择插件文件夹',
        message: '请选择包含 main.py 的插件文件夹',
        properties: ['openDirectory'],
      });

      console.log('[Settings] 对话框返回结果:', result);

      if (!result) {
        console.warn('[Settings] 对话框返回空结果');
        return;
      }

      if (result.canceled) {
        console.log('[Settings] 用户取消了选择');
        return; // 用户取消了选择
      }

      if (!result.filePaths || result.filePaths.length === 0) {
        console.warn('[Settings] 未选择任何文件夹');
        addLog({
          type: 'warning',
          message: '未选择插件文件夹',
          source: 'settings',
        });
        return;
      }

      const pluginPath = result.filePaths[0];
      console.log('[Settings] 选择的插件路径:', pluginPath);
      
      addLog({
        type: 'info',
        message: `正在导入插件: ${pluginPath}`,
        source: 'settings',
      });

      // 使用 Electron API 导入插件（不依赖后端服务）
      console.log('[Settings] 调用 Electron API 导入插件...');
      let importResult;
      
      if (window.electronAPI && window.electronAPI.importPlugin) {
        // 使用 Electron API（推荐，不依赖后端服务）
        importResult = await window.electronAPI.importPlugin(pluginPath);
        console.log('[Settings] Electron API 导入结果:', importResult);
      } else {
        // 回退到后端API（如果后端服务可用）
        console.log('[Settings] Electron API 不可用，尝试使用后端API...');
        importResult = await pluginAPI.importPlugin(pluginPath);
        console.log('[Settings] 后端API 导入结果:', importResult);
      }
      
      if (importResult.success) {
        addLog({
          type: 'success',
          message: importResult.message || '插件导入成功',
          source: 'settings',
        });
        
        // 导入成功后刷新插件列表
        console.log('[Settings] 刷新插件列表...');
        await loadVideoPlugins();
      } else {
        addLog({
          type: 'error',
          message: importResult.message || importResult.detail || '插件导入失败',
          source: 'settings',
        });
      }
    } catch (error) {
      console.error('[Settings] 导入插件异常:', error);
      addLog({
        type: 'error',
        message: `导入插件失败: ${error.message}`,
        source: 'settings',
      });
    }
  };

  // 组件挂载时和切换到视频标签页时加载插件
  useEffect(() => {
    if (activeTab === 'video') {
      loadVideoPlugins();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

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
          {/* 文案生成API和图片生成API不使用顶部测试按钮，每个卡片有独立的测试按钮 */}
          {apiKey && apiKey !== 'copywriting' && apiKey !== 'imageGen' && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <ClayButton
                variant="secondary"
                onClick={() => handleTestApi(apiKey)}
                disabled={isTestingApi}
                loading={isTestingApi}
                leftIcon={TestTube}
              >
                测试连接
              </ClayButton>
            </div>
          )}
        </div>

        {/* 测试结果 */}
        {testResult && (
          <TestResultCard
            result={testResult}
            onRetry={() => handleTestApi(apiKey)}
            onClose={() => handleClearTestResult(apiKey)}
            apiName={tab?.label || 'API'}
            autoHide={true}
            autoHideDelay={5000}
          />
        )}

        {/* 配置表单 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {apiKey === 'copywriting' ? (
            // 文案生成API - 卡片式布局（2x2网格）
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '20px' 
            }}>
              {copywritingPlatforms.map(platform => {
                const platformConfig = apis.copywriting?.platforms?.[platform.id] || {};
                const isSelected = apis.copywriting?.selectedPlatform === platform.id;
                const testKey = `copywriting-${platform.id}`;
                
                return (
                  <ApiPlatformCard
                    key={platform.id}
                    platform={platform}
                    config={platformConfig}
                    isSelected={isSelected}
                    onSelect={handleSelectCopywritingPlatform}
                    onUpdate={(newConfig) => handleUpdateCopywritingPlatform(platform.id, newConfig)}
                    onTest={handleTestCopywritingPlatform}
                    onCloseTestResult={() => handleClearTestResult(testKey)}
                    testResult={testResults[testKey]}
                    isTesting={testing[testKey]}
                  />
                );
              })}
            </div>
          ) : apiKey === 'imageGen' ? (
            // 图片生成API - 卡片式布局（2x2网格）
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '20px' 
            }}>
              {imageGenPlatforms.map(platform => {
                const platformConfig = apis.imageGen?.platforms?.[platform.id] || {};
                const isSelected = apis.imageGen?.selectedPlatform === platform.id;
                const testKey = `imageGen-${platform.id}`;
                
                return (
                  <ApiPlatformCard
                    key={platform.id}
                    platform={platform}
                    config={platformConfig}
                    isSelected={isSelected}
                    onSelect={handleSelectImageGenPlatform}
                    onUpdate={(newConfig) => handleUpdateImageGenPlatform(platform.id, newConfig)}
                    onTest={handleTestImageGenPlatform}
                    onCloseTestResult={() => handleClearTestResult(testKey)}
                    testResult={testResults[testKey]}
                    isTesting={testing[testKey]}
                  />
                );
              })}
            </div>
          ) : (
            // 其他API保持原有逻辑
            <>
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

          {apiKey === 'video' ? (
            // 视频平台 - 插件形式
            <div>
              {/* 工具栏 */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between',
                marginBottom: '20px',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <ClayButton
                    variant="secondary"
                    onClick={loadVideoPlugins}
                    disabled={loadingPlugins}
                    loading={loadingPlugins}
                    leftIcon={RefreshCw}
                  >
                    刷新插件列表
                  </ClayButton>
                  <ClayButton
                    variant="primary"
                    onClick={handleImportPlugin}
                    disabled={loadingPlugins}
                    leftIcon={Upload}
                  >
                    导入插件
                  </ClayButton>
                  <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                    已加载 {videoPlugins.length} 个插件
                  </span>
                </div>
              </div>

              {/* 插件列表 */}
              {videoPlugins.length > 0 ? (
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', 
                  gap: '20px' 
                }}>
                  {videoPlugins.map(plugin => (
                    <VideoPluginCard
                      key={plugin.id}
                      plugin={plugin}
                      isSelected={selectedVideoPlugin === plugin.id || apis.video?.selectedPlugin === plugin.id}
                      onSelect={handleSelectVideoPlugin}
                      onUpdate={handleUpdateVideoPlugin}
                    />
                  ))}
                </div>
              ) : (
                <div style={{
                  padding: '40px',
                  textAlign: 'center',
                  background: 'rgba(0, 0, 0, 0.02)',
                  borderRadius: '12px',
                  border: '2px dashed rgba(0, 0, 0, 0.1)',
                }}>
                  <Package style={{ width: '48px', height: '48px', color: 'var(--text-tertiary)', margin: '0 auto 16px' }} />
                  <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: '0 0 8px', fontWeight: '500' }}>
                    {loadingPlugins ? '正在加载插件...' : '暂无视频插件'}
                  </p>
                  {loadingPlugins ? (
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '0 0 8px' }}>
                      正在加载插件列表...
                    </p>
                  ) : (
                    <>
                      <p style={{ fontSize: '13px', color: 'var(--text-tertiary)', margin: '0 0 12px' }}>
                        请将插件放置在 <code style={{ 
                          background: 'rgba(0, 0, 0, 0.05)', 
                          padding: '2px 6px', 
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontFamily: 'monospace'
                        }}>plugins/video</code> 目录下
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--text-tertiary)', margin: '0 0 8px' }}>
                        每个插件需要包含 main.py 文件，并实现 generate(context) 函数
                      </p>
                      <p style={{ fontSize: '12px', color: 'var(--status-error)', margin: 0 }}>
                        ⚠️ 如果无法加载插件，请检查后端服务是否正在运行 (http://127.0.0.1:5000)
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : null}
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
        ) : activeTab === 'copywriting' ? (
          renderApiForm('copywriting', apis.copywriting)
        ) : activeTab === 'imageGen' ? (
          renderApiForm('imageGen', apis.imageGen)
        ) : (
          renderApiForm(activeTab, currentApi)
        )}
      </div>
    </div>
  );
};

export default Settings;
