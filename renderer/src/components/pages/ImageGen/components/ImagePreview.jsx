import React from 'react';
import { 
  Eye, Download, ExternalLink, X, 
  CheckCircle, Clock, XCircle, Image as ImageIcon,
  Maximize2, Copy, AlertCircle, RefreshCw,
  Grid, List
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const ImagePreview = ({ 
  selectedTasks, 
  generationStatus, 
  uploadStatus, 
  viewMode, 
  setViewMode, 
  previewImage, 
  onViewDetails,
  onClearPreview 
}) => {
  // 渲染网格视图
  const renderGridView = () => (
    <div className="grid grid-cols-3 gap-4">
      {selectedTasks.slice(0, 6).map(task => {
        const genStatus = generationStatus[task.id];
        const uplStatus = uploadStatus[task.id];
        const hasImage = task.gridImage;
        
        return (
          <div
            key={task.id}
            className="clay-card p-3 cursor-pointer transition-all hover:scale-[1.02]"
            onClick={() => onViewDetails(task)}
          >
            {/* 图片预览 */}
            <div className="relative aspect-square rounded-clay-sm overflow-hidden mb-3 bg-card">
              {hasImage ? (
                <div className="w-full h-full bg-gradient-to-br from-coral-red/20 to-mint-green/20 flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-text-secondary/50" />
                </div>
              ) : (
                <div className="w-full h-full bg-card flex items-center justify-center">
                  <ImageIcon className="w-12 h-12 text-text-secondary" />
                </div>
              )}
              
              {/* 状态角标 */}
              <div className="absolute top-2 right-2">
                {uplStatus?.status === 'success' ? (
                  <div className="p-1 bg-green-500 rounded-full">
                    <CheckCircle className="w-3 h-3 text-white" />
                  </div>
                ) : genStatus?.status === 'success' ? (
                  <div className="p-1 bg-yellow-500 rounded-full">
                    <Clock className="w-3 h-3 text-white" />
                  </div>
                ) : genStatus?.status === 'running' ? (
                  <div className="p-1 bg-blue-500 rounded-full">
                    <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : (
                  <div className="p-1 bg-gray-400 rounded-full">
                    <XCircle className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            </div>
            
            {/* 任务信息 */}
            <div className="text-center">
              <div className="text-sm font-medium truncate">{task.productName}</div>
              <div className="text-xs text-text-secondary mt-1">
                {hasImage ? '已生成' : '未生成'}
              </div>
            </div>
          </div>
        );
      })}
      
      {/* 空白占位 */}
      {selectedTasks.length < 6 && Array.from({ length: 6 - selectedTasks.length }).map((_, index) => (
        <div key={`empty-${index}`} className="clay-card p-3 opacity-30">
          <div className="aspect-square rounded-clay-sm bg-card mb-3"></div>
          <div className="text-center">
            <div className="text-sm text-text-secondary">等待任务</div>
          </div>
        </div>
      ))}
    </div>
  );

  // 渲染列表视图
  const renderListView = () => (
    <div className="space-y-2">
      {selectedTasks.map(task => {
        const genStatus = generationStatus[task.id];
        const uplStatus = uploadStatus[task.id];
        const hasImage = task.gridImage;
        
        return (
          <div
            key={task.id}
            className="flex items-center p-3 border border-gray-200/30 rounded-clay-sm hover:bg-card/50 cursor-pointer transition-all"
            onClick={() => onViewDetails(task)}
          >
            <div className="w-12 h-12 rounded-clay-sm bg-card mr-3 flex items-center justify-center">
              {hasImage ? (
                <div className="w-10 h-10 bg-gradient-to-br from-coral-red/20 to-mint-green/20 rounded flex items-center justify-center">
                  <ImageIcon className="w-6 h-6 text-text-secondary/50" />
                </div>
              ) : (
                <ImageIcon className="w-6 h-6 text-text-secondary" />
              )}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{task.productName}</div>
                  <div className="text-sm text-text-secondary mt-1 truncate">
                    ID: {task.id.slice(-8)}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 ml-4">
                  {/* 生成状态 */}
                  <div className="text-xs">
                    {genStatus?.status === 'success' ? (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        已生成
                      </span>
                    ) : genStatus?.status === 'running' ? (
                      <span className="flex items-center gap-1 text-blue-600">
                        <Clock className="w-3 h-3 animate-pulse" />
                        生成中
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-gray-500">
                        <XCircle className="w-3 h-3" />
                        未生成
                      </span>
                    )}
                  </div>
                  
                  {/* 上传状态 */}
                  <div className="text-xs">
                    {uplStatus?.status === 'success' ? (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-3 h-3" />
                        已上传
                      </span>
                    ) : uplStatus?.status === 'running' ? (
                      <span className="flex items-center gap-1 text-blue-600">
                        <Clock className="w-3 h-3 animate-pulse" />
                        上传中
                      </span>
                    ) : hasImage ? (
                      <span className="text-yellow-600">待上传</span>
                    ) : (
                      <span className="text-gray-500">未生成</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="clay-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold">图片预览</h3>
          <p className="text-sm text-text-secondary mt-1">
            {selectedTasks.length > 0 
              ? `共 ${selectedTasks.length} 个任务` 
              : '暂无任务'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ClayButton
            variant={viewMode === 'grid' ? 'primary' : 'outline'}
            size="small"
            onClick={() => setViewMode('grid')}
            leftIcon={Grid}
          >
            网格
          </ClayButton>
          <ClayButton
            variant={viewMode === 'list' ? 'primary' : 'outline'}
            size="small"
            onClick={() => setViewMode('list')}
            leftIcon={List}
          >
            列表
          </ClayButton>
          <ClayButton
            variant="ghost"
            size="small"
            onClick={() => {
              // 刷新预览
              console.log('刷新预览');
            }}
            leftIcon={RefreshCw}
          >
            刷新
          </ClayButton>
        </div>
      </div>

      {/* 预览内容 */}
      {selectedTasks.length > 0 ? (
        viewMode === 'grid' ? renderGridView() : renderListView()
      ) : (
        <div className="text-center py-12">
          <ImageIcon className="w-16 h-16 text-text-secondary mx-auto mb-4" />
          <h4 className="text-lg font-medium mb-2">暂无图片生成任务</h4>
          <p className="text-text-secondary mb-6">
            请在任务列表中选择需要生成图片的任务
          </p>
        </div>
      )}

      {/* 图片详情模态框 */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="clay-card w-full max-w-4xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold">图片详情</h3>
                <p className="text-text-secondary mt-1">{previewImage.name}</p>
              </div>
              <button
                onClick={onClearPreview}
                className="p-2 hover:bg-card/50 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-6">
              {/* 图片预览 */}
              <div className="col-span-2">
                <div className="clay-card p-4">
                  <div className="aspect-video bg-card rounded-clay-sm overflow-hidden flex items-center justify-center">
                    {previewImage.url.startsWith('http') ? (
                      <img
                        src={previewImage.url}
                        alt={previewImage.name}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://via.placeholder.com/800x600?text=Image+Not+Found';
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon className="w-16 h-16 text-text-secondary" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 图片信息 */}
              <div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">基本信息</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-text-secondary">任务ID:</span>
                        <span className="font-mono">{previewImage.taskId?.slice(-8)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">状态:</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs ${
                          previewImage.status === 'uploaded' 
                            ? 'bg-green-100 text-green-800'
                            : previewImage.status === 'generated'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {previewImage.status === 'uploaded' ? '已上传' : 
                           previewImage.status === 'generated' ? '已生成' : '未生成'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-text-secondary">生成时间:</span>
                        <span>{new Date(previewImage.timestamp).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">操作</h4>
                    <div className="flex flex-col gap-2">
                      <ClayButton
                        variant="secondary"
                        onClick={() => {
                          // 下载图片
                          console.log('下载图片:', previewImage.url);
                        }}
                        leftIcon={Download}
                      >
                        下载图片
                      </ClayButton>
                      <ClayButton
                        variant="accent"
                        onClick={() => {
                          // 复制链接
                          navigator.clipboard.writeText(previewImage.url);
                          alert('图片链接已复制到剪贴板');
                        }}
                        leftIcon={Copy}
                      >
                        复制链接
                      </ClayButton>
                      <ClayButton
                        variant="primary"
                        onClick={() => {
                          // 在新窗口打开
                          window.open(previewImage.url, '_blank');
                        }}
                        leftIcon={ExternalLink}
                      >
                        在新窗口打开
                      </ClayButton>
                    </div>
                  </div>

                  {/* 图片元数据 */}
                  <div className="p-3 bg-card/30 rounded-clay-sm">
                    <div className="flex items-center gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-text-secondary" />
                      <span className="text-sm font-medium">图片信息</span>
                    </div>
                    <div className="text-xs space-y-1 text-text-secondary">
                      <div>尺寸: 1920x1080</div>
                      <div>格式: PNG</div>
                      <div>大小: ~2.4MB</div>
                      <div>色彩空间: sRGB</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImagePreview;