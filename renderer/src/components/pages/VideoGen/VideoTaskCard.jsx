// renderer/src/components/pages/VideoGen/VideoTaskCard.jsx
import React from 'react';
import { 
  Play, Pause, Trash2, Download, Eye, Clock, 
  CheckCircle, XCircle, AlertCircle, RefreshCw 
} from 'lucide-react';
import ClayButton from '../../ClayButton';

const VideoTaskCard = ({ task, onAction }) => {
  const getStatusConfig = (status) => {
    const configs = {
      pending: { 
        icon: Clock, 
        color: 'text-blue-500', 
        bgColor: 'bg-blue-100',
        label: '等待中'
      },
      processing: { 
        icon: RefreshCw, 
        color: 'text-yellow-500', 
        bgColor: 'bg-yellow-100',
        label: '生成中',
        spinning: true
      },
      uploading: { 
        icon: Clock, 
        color: 'text-purple-500', 
        bgColor: 'bg-purple-100',
        label: '上传中'
      },
      completed: { 
        icon: CheckCircle, 
        color: 'text-green-500', 
        bgColor: 'bg-green-100',
        label: '已完成'
      },
      failed: { 
        icon: XCircle, 
        color: 'text-red-500', 
        bgColor: 'bg-red-100',
        label: '失败'
      }
    };
    return configs[status] || configs.pending;
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const statusConfig = getStatusConfig(task.status);
  const StatusIcon = statusConfig.icon;

  return (
    <div className="video-task-card clay-card">
      <div className="task-header">
        <div className="flex items-center gap-3">
          <div className={`status-badge ${statusConfig.bgColor} ${statusConfig.color}`}>
            <StatusIcon className={`w-4 h-4 ${statusConfig.spinning ? 'animate-spin' : ''}`} />
            <span>{statusConfig.label}</span>
          </div>
          <div>
            <h3 className="font-medium">{task.productName || '未命名任务'}</h3>
            <p className="text-sm text-text-secondary">
              任务ID: {task.id} • 创建时间: {new Date(task.createdAt).toLocaleString()}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {task.progress !== undefined && (
            <div className="progress-indicator">
              <div className="progress-label">{Math.round(task.progress)}%</div>
              <div className="progress-bar">
                <div 
                  className="progress-fill" 
                  style={{ width: `${task.progress}%` }}
                />
              </div>
            </div>
          )}
          
          {/* 操作按钮 */}
          <div className="flex gap-1">
            {task.status === 'completed' && (
              <>
                <ClayButton
                  variant="ghost"
                  size="small"
                  onClick={() => onAction(task.id, 'preview')}
                  leftIcon={Eye}
                >
                  预览
                </ClayButton>
                <ClayButton
                  variant="ghost"
                  size="small"
                  onClick={() => onAction(task.id, 'download')}
                  leftIcon={Download}
                >
                  下载
                </ClayButton>
              </>
            )}
            
            {task.status === 'failed' && (
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => onAction(task.id, 'retry')}
                leftIcon={RefreshCw}
              >
                重试
              </ClayButton>
            )}
            
            {!['processing', 'uploading'].includes(task.status) && (
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => onAction(task.id, 'delete')}
                leftIcon={Trash2}
                className="text-red-500 hover:text-red-600"
              >
                删除
              </ClayButton>
            )}
          </div>
        </div>
      </div>
      
      {/* 任务详情 */}
      <div className="task-details">
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">视频平台:</span>
            <span className="detail-value">{task.platform || '云雾平台'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">视频时长:</span>
            <span className="detail-value">{formatDuration(task.duration)}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">分辨率:</span>
            <span className="detail-value">{task.resolution || '1920x1080'}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">帧率:</span>
            <span className="detail-value">{task.fps || 30} FPS</span>
          </div>
        </div>
        
        {/* 使用的素材 */}
        {task.materials && (
          <div className="materials-used">
            <h4 className="text-sm font-medium mb-2">使用素材:</h4>
            <div className="flex flex-wrap gap-2">
              {task.materials.images?.map((img, idx) => (
                <span key={idx} className="material-tag">图片 {idx + 1}</span>
              ))}
              {task.materials.text && (
                <span className="material-tag">文案素材</span>
              )}
              {task.materials.music && (
                <span className="material-tag">背景音乐</span>
              )}
            </div>
          </div>
        )}
        
        {/* 错误信息 */}
        {task.error && (
          <div className="error-message">
            <AlertCircle className="w-4 h-4 text-red-500" />
            <span>{task.error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoTaskCard;