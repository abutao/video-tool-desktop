// renderer/src/components/pages/Settings/ApiSettingsTab.jsx
import React, { useState } from 'react';
import { Save, RefreshCw, TestTube } from 'lucide-react';
import ClayButton from '../../ClayButton';
import ApiConfigForm from '../VideoGen/ApiConfigForm';

const ApiSettingsTab = () => {
  const [activeApi, setActiveApi] = useState('yunwu'); // yunwu, comfyui, qiniu
  const [apiConfigs, setApiConfigs] = useState({
    yunwu: {
      apiKey: '',
      baseUrl: 'https://yunwu.ai',
      enabled: true,
      // ... 其他配置
    },
    comfyui: {
      serverUrl: 'http://localhost:8188',
      enabled: true
    },
    qiniu: {
      accessKey: '',
      secretKey: '',
      bucket: '',
      domain: '',
      enabled: true
    }
  });

  const [testResults, setTestResults] = useState({});

  // 测试API连接
  const testApi = async (apiName) => {
    const config = apiConfigs[apiName];
    
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.testApiConnection(apiName, config);
        
        setTestResults(prev => ({
          ...prev,
          [apiName]: result
        }));
        
        // 显示通知
        if (result.success) {
          window.electronAPI.sendLog({
            type: 'success',
            message: `${apiName} API连接成功`,
            source: 'api-test'
          });
        } else {
          window.electronAPI.sendLog({
            type: 'error',
            message: `${apiName} API连接失败: ${result.error}`,
            source: 'api-test'
          });
        }
      }
    } catch (error) {
      setTestResults(prev => ({
        ...prev,
        [apiName]: {
          success: false,
          error: error.message
        }
      }));
    }
  };

  // 保存配置
  const saveConfig = async (apiName, config) => {
    setApiConfigs(prev => ({
      ...prev,
      [apiName]: { ...prev[apiName], ...config }
    }));
    
    // 保存到本地存储或后端
    if (window.electronAPI) {
      await window.electronAPI.saveApiConfig(apiName, config);
    }
    
    window.electronAPI.sendLog({
      type: 'success',
      message: `${apiName} 配置已保存`,
      source: 'api-config'
    });
  };

  // 获取API显示名称
  const getApiDisplayName = (apiName) => {
    const names = {
      yunwu: '云雾视频API',
      comfyui: 'ComfyUI',
      qiniu: '七牛云存储',
      volcano: '火山引擎文案'
    };
    return names[apiName] || apiName;
  };

  return (
    <div className="api-settings">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold">API服务配置</h2>
        <p className="text-text-secondary">配置视频生成工具所需的各种API服务</p>
      </div>
      
      {/* API选择标签页 */}
      <div className="api-tabs mb-6">
        <div className="flex gap-1 p-1 clay-card rounded-clay-lg">
          {Object.keys(apiConfigs).map(apiName => (
            <button
              key={apiName}
              onClick={() => setActiveApi(apiName)}
              className={`api-tab ${activeApi === apiName ? 'active' : ''}`}
            >
              {getApiDisplayName(apiName)}
              {apiConfigs[apiName].enabled && (
                <span className="status-dot enabled"></span>
              )}
            </button>
          ))}
        </div>
      </div>
      
      {/* API配置区域 */}
      <div className="api-config-area">
        {activeApi === 'yunwu' && (
          <ApiConfigForm
            initialConfig={apiConfigs.yunwu}
            onSave={(config) => saveConfig('yunwu', config)}
          />
        )}
        
        {/* 其他API的配置界面 */}
        {activeApi === 'comfyui' && (
          <div className="comfyui-config clay-card p-6">
            <h3 className="text-lg font-semibold mb-4">ComfyUI配置</h3>
            {/* ComfyUI配置表单 */}
          </div>
        )}
        
        {activeApi === 'qiniu' && (
          <div className="qiniu-config clay-card p-6">
            <h3 className="text-lg font-semibold mb-4">七牛云存储配置</h3>
            {/* 七牛云配置表单 */}
          </div>
        )}
      </div>
      
      {/* 测试结果展示 */}
      <div className="test-results mt-6">
        {Object.entries(testResults).map(([apiName, result]) => (
          <div key={apiName} className={`test-result ${result.success ? 'success' : 'error'}`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">{getApiDisplayName(apiName)}</span>
                <span className="ml-2 text-sm">
                  {result.success ? '连接成功' : '连接失败'}
                </span>
              </div>
              <button
                onClick={() => testApi(apiName)}
                className="text-sm hover:underline"
              >
                重新测试
              </button>
            </div>
            {result.error && (
              <p className="text-sm mt-1">{result.error}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ApiSettingsTab;