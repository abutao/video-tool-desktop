import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

/**
 * 测试结果卡片组件
 */
const TestResultCard = ({ result, onRetry, onClose, apiName, autoHide = true, autoHideDelay = 5000 }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!result || !autoHide) return;

    // 成功消息显示3秒后自动消失，失败消息显示5秒后自动消失
    const delay = result.success ? 3000 : autoHideDelay;
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) {
        // 延迟一点再调用 onClose，让消失动画完成
        setTimeout(() => onClose(), 300);
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [result, autoHide, autoHideDelay, onClose]);

  // 当 result 变化时，重置 visible 状态
  useEffect(() => {
    if (result) {
      setVisible(true);
    }
  }, [result]);

  if (!result || !visible) return null;

  const handleClose = () => {
    setVisible(false);
    if (onClose) {
      setTimeout(() => onClose(), 300);
    }
  };

  return (
    <div
      className="clay-card"
      style={{
        padding: '16px',
        marginBottom: '24px',
        backgroundColor: result.success 
          ? 'rgba(34, 197, 94, 0.1)' 
          : 'rgba(239, 68, 68, 0.1)',
        border: `1px solid ${result.success 
          ? 'rgba(34, 197, 94, 0.3)' 
          : 'rgba(239, 68, 68, 0.3)'}`,
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.3s ease-out',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
          {result.success ? (
            <CheckCircle style={{ width: '20px', height: '20px', color: 'var(--status-success)', flexShrink: 0 }} />
          ) : (
            <XCircle style={{ width: '20px', height: '20px', color: 'var(--status-error)', flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <span style={{ fontWeight: '500' }}>
              {result.success ? '连接成功' : '连接失败'}
            </span>
            {result.message && (
              <p style={{ marginTop: '4px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                {result.message}
              </p>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          {onRetry && !result.success && (
            <button
              onClick={onRetry}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                border: '1px solid var(--status-error)',
                background: 'transparent',
                color: 'var(--status-error)',
                cursor: 'pointer',
                fontSize: '12px',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              重试
            </button>
          )}
          {onClose && (
            <button
              onClick={handleClose}
              style={{
                padding: '4px',
                borderRadius: '4px',
                border: 'none',
                background: 'transparent',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                width: '24px',
                height: '24px',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
              title="关闭"
            >
              <X style={{ width: '16px', height: '16px' }} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestResultCard;
