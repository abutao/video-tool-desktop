// renderer/src/components/pages/VideoGen/ApiConfigForm.jsx
import React, { useState, useEffect } from 'react';
import { Save, TestTube, Zap, AlertCircle } from 'lucide-react';
import ClayButton from '../../ClayButton';

const ApiConfigForm = ({ onSave, initialConfig }) => {
  const [config, setConfig] = useState({
    // API基础配置
    apiKey: '',
    baseUrl: 'https://yunwu.ai',
    
    // 创建视频参数映射
    createMapping: {
      images: 'materials.images[*].url', // 从素材图片数组中提取url
      model: 'fixed:sora-2', // 固定值或从表单字段映射
      orientation: 'dynamic:resolution', // 动态根据分辨率判断
      prompt: 'form.productName', // 从表单的productName字段映射
      size: 'form.resolutionToSize', // 通过函数转换
      duration: 'form.duration',
      watermark: 'form.watermark'
    },
    
    // 查询任务参数
    queryMapping: {
      id: 'task.cloudTaskId'
    },
    
    // 默认值
    defaults: {
      model: 'sora-2',
      orientation: 'portrait',
      size: 'large',
      duration: 15,
      watermark: false
    },
    
    // 转换函数配置
    transformers: {
      resolutionToSize: {
        '1920x1080': 'large',
        '1280x720': 'small',
        '3840x2160': 'large',
        '1080x1920': 'portrait_large'
      },
      durationMapping: {
        // 云雾API只支持特定时长，这里做转换
        10: 10,
        15: 15,
        30: 10, // 30秒会被转换为10秒
        60: 10  // 60秒会被转换为10秒
      }
    }
  });

  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  // 初始化配置
  useEffect(() => {
    if (initialConfig) {
      setConfig(prev => ({ ...prev, ...initialConfig }));
    }
  }, [initialConfig]);

  // 处理配置变更
  const handleConfigChange = (section, field, value) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // 处理映射规则变更
  const handleMappingChange = (apiField, mappingRule) => {
    setConfig(prev => ({
      ...prev,
      createMapping: {
        ...prev.createMapping,
        [apiField]: mappingRule
      }
    }));
  };

  // 测试API连接
  const testApiConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.testCloudApi(config);
        setTestResult({
          success: true,
          message: 'API连接测试成功',
          details: result
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: 'API连接失败',
        error: error.message
      });
    } finally {
      setIsTesting(false);
    }
  };

  // 保存配置
  const handleSave = () => {
    onSave(config);
  };

  // 解析映射规则说明
  const getMappingDescription = (rule) => {
    if (rule.startsWith('fixed:')) {
      return `固定值: ${rule.replace('fixed:', '')}`;
    } else if (rule.startsWith('dynamic:')) {
      return `动态计算: ${rule.replace('dynamic:', '')}`;
    } else if (rule.includes('[*]')) {
      return '数组映射（提取所有元素的指定字段）';
    } else {
      return `字段映射: ${rule}`;
    }
  };

  return (
    <div className="api-config-form clay-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Zap className="w-6 h-6 text-coral-red" />
            云雾API参数配置
          </h2>
          <p className="text-text-secondary mt-1">
            配置视频生成API的参数映射规则
          </p>
        </div>
        
        <div className="flex gap-2">
          <ClayButton
            variant="secondary"
            onClick={testApiConnection}
            disabled={isTesting}
            leftIcon={TestTube}
          >
            {isTesting ? '测试中...' : '测试连接'}
          </ClayButton>
          
          <ClayButton
            variant="primary"
            onClick={handleSave}
            leftIcon={Save}
          >
            保存配置
          </ClayButton>
        </div>
      </div>

      {/* 测试结果 */}
      {testResult && (
        <div className={`test-result mb-6 ${testResult.success ? 'success' : 'error'}`}>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <span>{testResult.message}</span>
          </div>
          {testResult.details && (
            <pre className="mt-2 text-sm">{JSON.stringify(testResult.details, null, 2)}</pre>
          )}
          {testResult.error && (
            <p className="mt-2 text-sm">{testResult.error}</p>
          )}
        </div>
      )}

      <div className="space-y-8">
        {/* API基础配置 */}
        <section className="config-section">
          <h3 className="text-lg font-semibold mb-4">API基础配置</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label>API密钥 *</label>
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => handleConfigChange('apiKey', e.target.value)}
                placeholder="请输入云雾API密钥"
                className="clay-input"
              />
              <p className="text-xs text-text-secondary mt-1">
                在云雾平台获取您的API密钥
              </p>
            </div>
            
            <div className="form-group">
              <label>API基础URL</label>
              <input
                type="text"
                value={config.baseUrl}
                onChange={(e) => handleConfigChange('baseUrl', e.target.value)}
                placeholder="https://yunwu.ai"
                className="clay-input"
              />
            </div>
          </div>
        </section>

        {/* 创建视频参数映射 */}
        <section className="config-section">
          <h3 className="text-lg font-semibold mb-4">创建视频参数映射</h3>
          <p className="text-text-secondary mb-4">
            配置前端表单字段如何映射到云雾API参数
          </p>
          
          <div className="mapping-table">
            <table>
              <thead>
                <tr>
                  <th>API参数</th>
                  <th>必填</th>
                  <th>映射规则</th>
                  <th>示例值</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries({
                  images: { required: true, description: '图片链接数组' },
                  model: { required: true, description: '模型名称' },
                  orientation: { required: true, description: '横屏/竖屏' },
                  prompt: { required: true, description: '提示词' },
                  size: { required: true, description: '视频尺寸' },
                  duration: { required: true, description: '视频时长' },
                  watermark: { required: true, description: '是否添加水印' }
                }).map(([param, info]) => (
                  <tr key={param}>
                    <td>
                      <div>
                        <span className="font-medium">{param}</span>
                        <div className="text-xs text-text-secondary">{info.description}</div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${info.required ? 'required' : 'optional'}`}>
                        {info.required ? '必填' : '可选'}
                      </span>
                    </td>
                    <td>
                      <div className="mapping-rule-editor">
                        <select
                          value={config.createMapping[param]?.startsWith('fixed:') ? 'fixed' : 
                                 config.createMapping[param]?.startsWith('dynamic:') ? 'dynamic' : 'field'}
                          onChange={(e) => {
                            const type = e.target.value;
                            let newValue = '';
                            switch (type) {
                              case 'fixed':
                                newValue = `fixed:${config.defaults[param] || ''}`;
                                break;
                              case 'dynamic':
                                newValue = `dynamic:${param}`;
                                break;
                              default:
                                newValue = `form.${param}`;
                            }
                            handleMappingChange(param, newValue);
                          }}
                          className="clay-select"
                        >
                          <option value="field">表单字段映射</option>
                          <option value="fixed">固定值</option>
                          <option value="dynamic">动态计算</option>
                          <option value="custom">自定义规则</option>
                        </select>
                        
                        {config.createMapping[param]?.startsWith('fixed:') && (
                          <input
                            type="text"
                            value={config.createMapping[param].replace('fixed:', '')}
                            onChange={(e) => handleMappingChange(param, `fixed:${e.target.value}`)}
                            className="clay-input ml-2"
                            placeholder="输入固定值"
                          />
                        )}
                        
                        {config.createMapping[param]?.startsWith('field') && (
                          <input
                            type="text"
                            value={config.createMapping[param]}
                            onChange={(e) => handleMappingChange(param, e.target.value)}
                            className="clay-input ml-2"
                            placeholder="例如: form.productName"
                          />
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="text-sm">
                        {getMappingExample(param, config)}
                      </div>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => {/* 打开详细配置 */}}
                        className="text-sm text-blue-500 hover:text-blue-600"
                      >
                        高级
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 默认值配置 */}
        <section className="config-section">
          <h3 className="text-lg font-semibold mb-4">默认值配置</h3>
          
          <div className="defaults-grid">
            <div className="form-group">
              <label>默认模型</label>
              <select
                value={config.defaults.model}
                onChange={(e) => handleConfigChange('defaults', 'model', e.target.value)}
                className="clay-select"
              >
                <option value="sora-2">sora-2</option>
                {/* 可以根据API文档添加其他模型 */}
              </select>
            </div>
            
            <div className="form-group">
              <label>默认屏幕方向</label>
              <select
                value={config.defaults.orientation}
                onChange={(e) => handleConfigChange('defaults', 'orientation', e.target.value)}
                className="clay-select"
              >
                <option value="portrait">竖屏 (portrait)</option>
                <option value="landscape">横屏 (landscape)</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>默认视频尺寸</label>
              <select
                value={config.defaults.size}
                onChange={(e) => handleConfigChange('defaults', 'size', e.target.value)}
                className="clay-select"
              >
                <option value="small">small (720p)</option>
                <option value="large">large (1080p+)</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>默认时长 (秒)</label>
              <select
                value={config.defaults.duration}
                onChange={(e) => handleConfigChange('defaults', 'duration', parseInt(e.target.value))}
                className="clay-select"
              >
                <option value={10}>10秒</option>
                <option value={15}>15秒</option>
              </select>
              <p className="text-xs text-text-secondary mt-1">
                云雾API目前只支持10或15秒
              </p>
            </div>
          </div>
        </section>

        {/* 转换器配置 */}
        <section className="config-section">
          <h3 className="text-lg font-semibold mb-4">转换器配置</h3>
          
          <div className="space-y-4">
            <div className="converter-group">
              <h4 className="font-medium mb-2">分辨率到尺寸映射</h4>
              <div className="converter-items">
                {Object.entries(config.transformers.resolutionToSize).map(([resolution, size]) => (
                  <div key={resolution} className="converter-item">
                    <span className="key">{resolution}</span>
                    <span className="arrow">→</span>
                    <input
                      type="text"
                      value={size}
                      onChange={(e) => {
                        const newTransformers = { ...config.transformers };
                        newTransformers.resolutionToSize[resolution] = e.target.value;
                        setConfig(prev => ({
                          ...prev,
                          transformers: newTransformers
                        }));
                      }}
                      className="clay-input"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const newTransformers = { ...config.transformers };
                        delete newTransformers.resolutionToSize[resolution];
                        setConfig(prev => ({
                          ...prev,
                          transformers: newTransformers
                        }));
                      }}
                      className="remove-button"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const newTransformers = { ...config.transformers };
                  newTransformers.resolutionToSize[''] = '';
                  setConfig(prev => ({
                    ...prev,
                    transformers: newTransformers
                  }));
                }}
                className="add-button"
              >
                + 添加映射
              </button>
            </div>
            
            <div className="converter-group">
              <h4 className="font-medium mb-2">时长映射</h4>
              <div className="converter-items">
                {Object.entries(config.transformers.durationMapping).map(([input, output]) => (
                  <div key={input} className="converter-item">
                    <span>表单输入: {input}秒</span>
                    <span className="arrow">→</span>
                    <span>API参数: {output}秒</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

// 获取示例值的辅助函数
const getMappingExample = (param, config) => {
  const rule = config.createMapping[param];
  
  if (!rule) return '-';
  
  if (rule.startsWith('fixed:')) {
    return rule.replace('fixed:', '');
  } else if (rule === 'dynamic:resolution') {
    return '根据分辨率自动判断 (1080x1920 → portrait)';
  } else if (rule === 'form.productName') {
    return '"商品展示视频"';
  } else if (rule === 'form.duration') {
    return '15 (秒)';
  } else if (rule === 'form.watermark') {
    return 'false (无水印)';
  } else if (rule === 'form.resolutionToSize') {
    return '1920x1080 → large';
  } else if (rule === 'materials.images[*].url') {
    return '["https://example.com/image1.png", "..."]';
  }
  
  return rule;
};

export default ApiConfigForm;