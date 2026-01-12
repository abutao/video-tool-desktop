import React from 'react';

/**
 * 通用配置选择组件
 */
const ConfigSelect = ({
  label,
  value,
  onChange,
  options = [],
  required = false,
  error,
  helpText,
  ...props
}) => {
  return (
    <div>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>
        {label}
        {required && <span style={{ color: 'var(--status-error)', marginLeft: '4px' }}>*</span>}
      </label>
      <select
        className="clay-input"
        style={{ 
          width: '100%',
          borderColor: error ? 'var(--status-error)' : undefined
        }}
        value={value || ''}
        onChange={onChange}
        {...props}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--status-error)' }}>
          {error}
        </p>
      )}
      {helpText && !error && (
        <p style={{ marginTop: '4px', fontSize: '12px', color: 'var(--text-secondary)' }}>
          {helpText}
        </p>
      )}
    </div>
  );
};

export default ConfigSelect;
