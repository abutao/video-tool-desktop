import React from 'react';
import { CheckCircle, XCircle, TestTube } from 'lucide-react';
import ConfigInput from './ConfigInput';
import ConfigCheckbox from './ConfigCheckbox';
import TestResultCard from './TestResultCard';
import ClayButton from '../../../ClayButton';

/**
 * API平台配置卡片组件
 */
const ApiPlatformCard = ({
  platform,
  config,
  isSelected,
  onSelect,
  onUpdate,
  onTest,
  testResult,
  isTesting,
  ...props
}) => {
  const handleFieldChange = (field) => (e) => {
    const value = e.target.value;
    onUpdate({
      ...config,
      [field]: value,
    });
  };

  const handleTest = () => {
    if (onTest) {
      onTest(platform.id);
    }
  };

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
      onClick={() => onSelect && onSelect(platform.id)}
      {...props}
    >
      {/* 选择框 - 左上角 */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          left: '12px',
          width: '20px',
          height: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect && onSelect(platform.id);
        }}
      >
        <input
          type="radio"
          name={`api-platform-${platform.id}`}
          checked={isSelected}
          onChange={() => onSelect && onSelect(platform.id)}
          style={{
            width: '20px',
            height: '20px',
            cursor: 'pointer',
            accentColor: 'var(--accent-mint)',
          }}
        />
      </div>

      {/* 卡片内容 */}
      <div style={{ marginLeft: '28px', flex: 1, display: 'flex', flexDirection: 'column' }} onClick={(e) => e.stopPropagation()}>
        {/* 平台标题 */}
        <div style={{ marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
              {platform.icon && <platform.icon style={{ width: '18px', height: '18px' }} />}
              {platform.name}
            </h3>
            {isSelected && (
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '4px', 
                fontSize: '11px', 
                color: 'var(--accent-mint)',
                fontWeight: '500'
              }}>
                <CheckCircle style={{ width: '14px', height: '14px' }} />
                当前使用
              </div>
            )}
          </div>
          {platform.description && (
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, lineHeight: '1.4' }}>
              {platform.description}
            </p>
          )}
        </div>

        {/* 配置表单 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
          {platform.fields.map((field) => {
            if (field.type === 'text' || field.type === 'password') {
              return (
                <ConfigInput
                  key={field.key}
                  label={field.label}
                  type={field.type}
                  value={config[field.key] || field.defaultValue || ''}
                  onChange={handleFieldChange(field.key)}
                  placeholder={field.placeholder}
                  required={field.required}
                  helpText={field.helpText}
                />
              );
            } else if (field.type === 'select') {
              return (
                <div key={field.key}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
                    {field.label}
                    {field.required && <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>}
                  </label>
                  <select
                    className="clay-input"
                    style={{ width: '100%' }}
                    value={config[field.key] || field.defaultValue || ''}
                    onChange={handleFieldChange(field.key)}
                  >
                    {field.options?.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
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
            }
            return null;
          })}
        </div>

        {/* 测试按钮和结果 */}
        <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <ClayButton
            variant="secondary"
            size="small"
            onClick={handleTest}
            disabled={isTesting}
            loading={isTesting}
            leftIcon={TestTube}
            style={{ alignSelf: 'flex-start', fontSize: '13px', padding: '6px 12px' }}
          >
            测试连接
          </ClayButton>
          
          {testResult && (
            <TestResultCard 
              result={testResult}
              onRetry={handleTest}
              onClose={props.onCloseTestResult}
              apiName={platform.name}
              autoHide={true}
              autoHideDelay={5000}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ApiPlatformCard;
