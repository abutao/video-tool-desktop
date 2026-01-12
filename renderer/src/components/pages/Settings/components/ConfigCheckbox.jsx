import React from 'react';

/**
 * 通用配置复选框组件
 */
const ConfigCheckbox = ({
  label,
  checked,
  onChange,
  helpText,
  id,
  ...props
}) => {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <input
          type="checkbox"
          id={id}
          checked={checked || false}
          onChange={onChange}
          style={{ 
            width: '18px', 
            height: '18px', 
            cursor: 'pointer',
            accentColor: 'var(--accent-mint)'
          }}
          {...props}
        />
        <label htmlFor={id} style={{ cursor: 'pointer', fontWeight: '500' }}>
          {label}
        </label>
      </div>
      {helpText && (
        <p style={{ marginTop: '4px', marginLeft: '30px', fontSize: '12px', color: 'var(--text-secondary)' }}>
          {helpText}
        </p>
      )}
    </div>
  );
};

export default ConfigCheckbox;
