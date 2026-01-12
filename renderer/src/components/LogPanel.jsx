import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Trash2, AlertCircle, CheckCircle, Info, AlertTriangle, Clock, ArrowDown, Filter, Download } from 'lucide-react';
import { useLogStore } from '../stores/useLogStore';
import './LogPanel.css';

const LogPanel = () => {
  const [filterType, setFilterType] = useState('all');
  const [autoScroll, setAutoScroll] = useState(true);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  
  const logs = useLogStore(state => state.logs);
  const clearLogs = useLogStore(state => state.clearLogs);
  const logsEndRef = useRef(null);
  const containerRef = useRef(null);

  const scrollToBottom = useCallback(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [autoScroll]);

  useEffect(() => {
    scrollToBottom();
  }, [logs, scrollToBottom]);

  const filteredLogs = useMemo(() => {
    return logs.filter(log => 
      filterType === 'all' ? true : log.type === filterType
    );
  }, [logs, filterType]);

  const getLogIcon = useCallback((type) => {
    const iconProps = { className: 'log-item-icon' };
    switch (type) {
      case 'error': return <AlertCircle {...iconProps} />;
      case 'warning': return <AlertTriangle {...iconProps} />;
      case 'success': return <CheckCircle {...iconProps} />;
      case 'info': return <Info {...iconProps} />;
      default: return <Clock {...iconProps} />;
    }
  }, []);

  const handleClearLogs = useCallback(() => {
    if (window.confirm('确定要清空所有日志记录吗？')) {
      clearLogs();
    }
  }, [clearLogs]);

  const handleFilterChange = useCallback((e) => {
    setFilterType(e.target.value);
    setIsFilterOpen(false);
  }, []);

  const formatTimestamp = useCallback((timestamp) => {
    try {
      const date = new Date(timestamp);
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    } catch (error) {
      console.error('Invalid timestamp:', timestamp);
      return '--:--:--';
    }
  }, []);

  const getLogTypeClass = useCallback((type) => {
    return `log-item-type ${type}`;
  }, []);

  const getLogMessageClass = useCallback((type) => {
    return `log-item-message ${type}`;
  }, []);

  const logCounts = useMemo(() => {
    return {
      total: logs.length,
      info: logs.filter(l => l.type === 'info').length,
      success: logs.filter(l => l.type === 'success').length,
      warning: logs.filter(l => l.type === 'warning').length,
      error: logs.filter(l => l.type === 'error').length
    };
  }, [logs]);

  const exportLogs = useCallback(() => {
    const logContent = filteredLogs.map(log => 
      `[${formatTimestamp(log.timestamp)}] [${log.type.toUpperCase()}] ${log.message}`
    ).join('\n');
    
    const blob = new Blob([logContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `log_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [filteredLogs, formatTimestamp]);

  return (
    <div className="log-panel-container" ref={containerRef}>
      <div className="log-panel-header">
        <div className="log-panel-header-left">
          <h3 className="log-panel-title">运行日志</h3>
          <span className="log-panel-badge">
            {logCounts.total} 条记录
          </span>
          <div className="log-panel-badge" style={{ 
            background: 'rgba(231, 76, 60, 0.2)',
            color: '#e74c3c'
          }}>
            {logCounts.error} 错误
          </div>
          <div className="log-panel-badge" style={{ 
            background: 'rgba(241, 196, 15, 0.2)',
            color: '#f39c12'
          }}>
            {logCounts.warning} 警告
          </div>
        </div>
        
        <div className="log-panel-header-right">
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="log-panel-button manual-mode"
              style={{ paddingRight: isFilterOpen ? '28px' : '12px' }}
            >
              <Filter className="w-3 h-3" />
              {filterType === 'all' ? '全部' : 
               filterType === 'info' ? '信息' :
               filterType === 'success' ? '成功' :
               filterType === 'warning' ? '警告' : '错误'}
            </button>
            {isFilterOpen && (
              <select
                value={filterType}
                onChange={handleFilterChange}
                className="log-filter-select"
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  zIndex: 1000,
                  minWidth: '120px'
                }}
                onBlur={() => setTimeout(() => setIsFilterOpen(false), 200)}
              >
                <option value="all">全部日志</option>
                <option value="info">信息 ({logCounts.info})</option>
                <option value="success">成功 ({logCounts.success})</option>
                <option value="warning">警告 ({logCounts.warning})</option>
                <option value="error">错误 ({logCounts.error})</option>
              </select>
            )}
          </div>
          
          <button
            onClick={() => setAutoScroll(!autoScroll)}
            className={`log-panel-button ${autoScroll ? 'auto-scroll' : 'manual-mode'}`}
          >
            <ArrowDown className="w-3 h-3" />
            {autoScroll ? '自动滚动' : '手动模式'}
          </button>
          
          <button
            onClick={exportLogs}
            className="log-panel-button manual-mode"
          >
            <Download className="w-3 h-3" />
            导出
          </button>
          
          <button
            onClick={handleClearLogs}
            className="log-panel-button clear"
          >
            <Trash2 className="w-3 h-3" />
            清空
          </button>
        </div>
      </div>

      <div className="log-panel-content">
        {filteredLogs.length === 0 ? (
          <div className="log-empty-state">
            <Clock className="log-empty-icon" />
            <p className="log-empty-text">
              {filterType === 'all' ? '暂无日志记录' : `暂无${filterType === 'error' ? '错误' : filterType === 'warning' ? '警告' : filterType === 'success' ? '成功' : '信息'}日志`}
            </p>
          </div>
        ) : (
          <>
            {filteredLogs.map((log, index) => (
              <div key={log.id} className="log-item">
                <div className="log-item-content">
                  <div className="log-item-icon">
                    {getLogIcon(log.type)}
                  </div>
                  <div className="log-item-main">
                    <div className="log-item-meta">
                      <span className="log-item-time">
                        {formatTimestamp(log.timestamp)}
                      </span>
                      {log.source && (
                        <span className="log-item-source">
                          {log.source}
                        </span>
                      )}
                      <span className={getLogTypeClass(log.type)}>
                        {log.type}
                      </span>
                    </div>
                    <div className={getLogMessageClass(log.type)}>
                      {log.message}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <div ref={logsEndRef} className="log-scroll-anchor" />
          </>
        )}
      </div>
    </div>
  );
};

export default LogPanel;
