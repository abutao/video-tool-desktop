import React, { useState, useEffect } from 'react';
import { Package, Settings, TestTube, RefreshCw, X } from 'lucide-react';
import { pluginAPI } from '../../../../utils/api';
import TestResultCard from './TestResultCard';
import ClayButton from '../../../ClayButton';

/**
 * 视频插件卡片组件
 */
const VideoPluginCard = ({ plugin, isSelected, onSelect, onUpdate }) => {
  const [config, setConfig] = useState(plugin.config || {});
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // 加载插件配置
  useEffect(() => {
    loadPluginConfig();
  }, [plugin.id]);

  const loadPluginConfig = async () => {
    try {
      setIsLoading(true);
      
      // 优先使用 Electron API（不依赖后端服务）
      let result;
      if (window.electronAPI && window.electronAPI.getPluginConfig) {
        console.log('[VideoPluginCard] 使用 Electron API 加载配置:', plugin.id);
        result = await window.electronAPI.getPluginConfig(plugin.id);
      } else {
        // 回退到后端API
        console.log('[VideoPluginCard] 使用后端API加载配置:', plugin.id);
        result = await pluginAPI.getPluginConfig(plugin.id);
      }
      
      if (result && result.success) {
        setConfig(result.config || {});
      } else if (plugin.config) {
        // 如果API失败，使用插件自带的配置
        setConfig(plugin.config || {});
      }
    } catch (error) {
      console.error('加载插件配置失败:', error);
      // 如果加载失败，使用插件自带的配置
      if (plugin.config) {
        setConfig(plugin.config || {});
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfigChange = (key, value) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    if (onUpdate) {
      onUpdate(plugin.id, newConfig);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const result = await pluginAPI.testPluginConnection(plugin.id);
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: error.message || '测试失败'
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleClearTestResult = () => {
    setTestResult(null);
  };

  // 从插件信息中获取配置字段定义（优先使用插件定义的字段）
  const configFields = plugin.config_fields || [];
  
  // 如果没有定义字段，则从现有配置中提取（向后兼容）
  const configKeys = configFields.length > 0 
    ? configFields.map(f => f.key)
    : Object.keys(config).filter(key => !['enabled', 'selected'].includes(key));

  return (
    <div
      className="clay-card"
      style={{
        padding: '16px',
        position: 'relative',
        border: isSelected 
          ? '2px solid var(--accent-mint)' 
          : '1px solid rgba(0, 0, 0, 0.1)',
        backgroundColor: isSelected 
          ? 'rgba(14, 204, 187, 0.05)' 
          : undefined,
        transition: 'all 0.2s',
        cursor: 'pointer',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
      onClick={() => onSelect && onSelect(plugin.id)}
    >
      {/* 选择指示器 */}
      <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
        <input
          type="radio"
          name={`video-plugin-${plugin.id}`}
          checked={isSelected}
          onChange={() => onSelect && onSelect(plugin.id)}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: '20px',
            height: '20px',
            cursor: 'pointer',
            accentColor: 'var(--accent-mint)',
          }}
        />
      </div>

      {/* 插件信息 */}
      <div style={{ marginLeft: '32px', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <Package style={{ width: '20px', height: '20px', color: 'var(--accent-mint)' }} />
          <h3 style={{ fontSize: '16px', fontWeight: '600', margin: 0 }}>
            {plugin.name}
          </h3>
          {isSelected && (
            <span style={{
              fontSize: '12px',
              color: 'var(--accent-mint)',
              fontWeight: '500',
            }}>
              当前使用
            </span>
          )}
        </div>
        {plugin.description && (
          <p style={{
            fontSize: '13px',
            color: 'var(--text-secondary)',
            margin: '4px 0 0 0',
            lineHeight: '1.4',
          }}>
            {plugin.description}
          </p>
        )}
        {plugin.version && (
          <span style={{
            fontSize: '11px',
            color: 'var(--text-tertiary)',
            marginTop: '4px',
            display: 'block',
          }}>
            版本: {plugin.version}
          </span>
        )}
      </div>

      {/* 配置表单 */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {configFields.length > 0 ? (
          configFields.map(field => {
            const fieldKey = typeof field === 'string' ? field : field.key;
            const fieldLabel = typeof field === 'string' ? field : (field.label || field.key);
            const fieldType = typeof field === 'object' ? (field.type || 'text') : 'text';
            const fieldPlaceholder = typeof field === 'object' ? (field.placeholder || `请输入${fieldLabel}`) : `请输入${fieldLabel}`;
            
            // 处理 defaultValue：可能是字符串、数字或布尔值
            let fieldValue = config[fieldKey];
            if (fieldValue === undefined || fieldValue === null || (fieldType !== 'checkbox' && fieldValue === '')) {
              if (typeof field === 'object' && field.defaultValue !== undefined) {
                fieldValue = field.defaultValue;
              } else {
                // 根据字段类型设置默认值
                if (fieldType === 'checkbox') {
                  fieldValue = false;
                } else if (fieldType === 'number') {
                  fieldValue = field.min || 0;
                } else {
                  fieldValue = '';
                }
              }
            }
            
            // 根据字段类型渲染不同的输入组件
            if (fieldType === 'select' && typeof field === 'object' && field.options) {
              return (
                <div key={fieldKey}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '500',
                    marginBottom: '4px',
                    color: 'var(--text-primary)',
                  }}>
                    {fieldLabel}
                    {field.required && <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>}
                  </label>
                  <select
                    className="clay-input"
                    style={{ width: '100%', fontSize: '13px' }}
                    value={fieldValue}
                    onChange={(e) => handleConfigChange(fieldKey, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {field.options.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label || option.value}
                      </option>
                    ))}
                  </select>
                  {field.helpText && (
                    <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            } else if (fieldType === 'checkbox' && typeof field === 'object') {
              return (
                <div key={fieldKey} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={fieldValue === true || fieldValue === 'true'}
                    onChange={(e) => handleConfigChange(fieldKey, e.target.checked)}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      width: '18px',
                      height: '18px',
                      cursor: 'pointer',
                      accentColor: 'var(--accent-mint)',
                    }}
                  />
                  <label style={{
                    fontSize: '13px',
                    fontWeight: '500',
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                    flex: 1,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleConfigChange(fieldKey, !(fieldValue === true || fieldValue === 'true'));
                  }}>
                    {fieldLabel}
                    {field.required && <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>}
                  </label>
                  {field.helpText && (
                    <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            } else if (fieldType === 'number' && typeof field === 'object') {
              return (
                <div key={fieldKey}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '500',
                    marginBottom: '4px',
                    color: 'var(--text-primary)',
                  }}>
                    {fieldLabel}
                    {field.required && <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>}
                  </label>
                  <input
                    type="number"
                    className="clay-input"
                    style={{ width: '100%', fontSize: '13px' }}
                    value={fieldValue}
                    onChange={(e) => handleConfigChange(fieldKey, e.target.value ? parseFloat(e.target.value) : field.min || 0)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder={fieldPlaceholder}
                    min={field.min}
                    max={field.max}
                    step={field.step || 1}
                  />
                  {field.helpText && (
                    <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            } else {
              // text 或 password 类型
              return (
                <div key={fieldKey}>
                  <label style={{
                    display: 'block',
                    fontSize: '13px',
                    fontWeight: '500',
                    marginBottom: '4px',
                    color: 'var(--text-primary)',
                  }}>
                    {fieldLabel}
                    {typeof field === 'object' && field.required && (
                      <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>
                    )}
                  </label>
                  <input
                    type={fieldType === 'password' ? 'password' : 'text'}
                    className="clay-input"
                    style={{ width: '100%', fontSize: '13px' }}
                    value={fieldValue}
                    onChange={(e) => handleConfigChange(fieldKey, e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    placeholder={fieldPlaceholder}
                  />
                  {typeof field === 'object' && field.helpText && (
                    <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {field.helpText}
                    </p>
                  )}
                </div>
              );
            }
          })
        ) : configKeys.length > 0 ? (
          configKeys.map(key => (
            <div key={key}>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '500',
                marginBottom: '4px',
                color: 'var(--text-primary)',
              }}>
                {key}
              </label>
              <input
                type={key.toLowerCase().includes('key') || key.toLowerCase().includes('password') ? 'password' : 'text'}
                className="clay-input"
                style={{ width: '100%', fontSize: '13px' }}
                value={config[key] || ''}
                onChange={(e) => handleConfigChange(key, e.target.value)}
                onClick={(e) => e.stopPropagation()}
                placeholder={`请输入${key}`}
              />
            </div>
          ))
        ) : (
          <div style={{
            padding: '12px',
            background: 'rgba(0, 0, 0, 0.02)',
            borderRadius: '8px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            textAlign: 'center',
          }}>
            该插件无需配置或配置由插件内部管理
          </div>
        )}

        {/* 测试按钮 */}
        <ClayButton
          variant="secondary"
          onClick={(e) => {
            e.stopPropagation();
            handleTest();
          }}
          disabled={isTesting}
          loading={isTesting}
          leftIcon={TestTube}
          style={{ alignSelf: 'flex-start', fontSize: '13px', padding: '6px 12px' }}
        >
          测试连接
        </ClayButton>

        {/* 测试结果 */}
        {testResult && (
          <TestResultCard
            result={testResult}
            onRetry={handleTest}
            onClose={handleClearTestResult}
            apiName={plugin.name}
            autoHide={true}
            autoHideDelay={5000}
          />
        )}
      </div>
    </div>
  );
};

export default VideoPluginCard;
