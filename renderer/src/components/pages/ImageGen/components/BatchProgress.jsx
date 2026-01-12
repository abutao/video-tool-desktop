import React from 'react';
import { 
  Clock, AlertCircle, CheckCircle, 
  XCircle, Pause, RefreshCw 
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const BatchProgress = ({ 
  isGenerating, 
  isUploading, 
  batchProgress, 
  currentBatch, 
  onCancel 
}) => {
  const progressPercent = batchProgress.total > 0 
    ? Math.round((batchProgress.current / batchProgress.total) * 100) 
    : 0;
  
  const operationType = isGenerating ? '生成' : '上传';
  const operationColor = isGenerating ? 'coral-red' : 'mint-green';

  return (
    <div className="mb-6 p-4 bg-card/50 rounded-clay-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isGenerating && <RefreshCw className={`w-4 h-4 text-${operationColor} animate-spin`} />}
          {isUploading && <Clock className={`w-4 h-4 text-${operationColor}`} />}
          <span className="font-medium">
            {operationType}进行中 ({batchProgress.current}/{batchProgress.total})
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{progressPercent}%</span>
          <ClayButton
            variant="warning"
            size="small"
            onClick={onCancel}
            leftIcon={Pause}
          >
            取消
          </ClayButton>
        </div>
      </div>
      
      {/* 进度条 */}
      <div className="h-2 bg-card rounded-full overflow-hidden mb-3">
        <div 
          className={`h-full bg-${operationColor} transition-all duration-500`}
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      
      {/* 当前处理的任务 */}
      {currentBatch.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-200/30">
          <div className="text-sm text-text-secondary mb-2">当前处理:</div>
          <div className="flex flex-wrap gap-2">
            {currentBatch.slice(0, 5).map((task, index) => (
              <div
                key={task.id}
                className="flex items-center gap-2 px-2 py-1 bg-card rounded-full"
              >
                <span className="text-xs">{index + 1}.</span>
                <span className="text-xs truncate max-w-[100px]">{task.productName}</span>
              </div>
            ))}
            {currentBatch.length > 5 && (
              <div className="px-2 py-1 bg-card rounded-full">
                <span className="text-xs">+{currentBatch.length - 5}个</span>
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* 状态指示器 */}
      <div className="flex items-center justify-between mt-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-text-secondary">成功</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
            <span className="text-text-secondary">进行中</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-500"></div>
            <span className="text-text-secondary">失败</span>
          </div>
        </div>
        <div className="text-text-secondary">
          预计剩余时间: {Math.round((batchProgress.total - batchProgress.current) * 2)}秒
        </div>
      </div>
    </div>
  );
};

export default BatchProgress;