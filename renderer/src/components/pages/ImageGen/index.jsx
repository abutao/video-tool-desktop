import React, { useState, useEffect, useMemo } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  RefreshCw, 
  Play,
  Upload,
  Settings,
  Eye,
  Package,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Image,
  Sparkles,
  Loader2,
  X
} from 'lucide-react';
import ClayButton from '../../ClayButton';

import { imageAPI } from '../../../utils/api';
import { useTaskStore } from '../../../stores/useTaskStore';
import { useLogStore } from '../../../stores/useLogStore';
import ImagePreview from './components/ImagePreview';
import '../TaskList/TaskList.css';

const ImageGen = () => {
  // 从 TaskStore 获取任务列表
  const { tasks, selectedTasks, updateTask, toggleSelectTask, selectAll, deselectAll } = useTaskStore();
  const { addLog } = useLogStore();
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({});
  const [showStepsModal, setShowStepsModal] = useState(false);
  const [generationStatus, setGenerationStatus] = useState({});
  const [uploadStatus, setUploadStatus] = useState({});
  const [workflowTemplates, setWorkflowTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [previewImage, setPreviewImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState('select'); // select, config, generate, preview
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pageInputValue, setPageInputValue] = useState('');

  // 加载工作流模板
  useEffect(() => {
    loadWorkflowTemplates();
  }, []);

  const loadWorkflowTemplates = async () => {
    // 这里应该是加载ComfyUI工作流模板
    setWorkflowTemplates([
      { id: 'default', name: '默认工作流', description: '基础图片生成工作流' },
      { id: 'product', name: '产品展示图', description: '专门用于产品展示的图片生成' },
      { id: 'banner', name: '横幅图', description: '广告横幅图片生成' }
    ]);
  };

  // 刷新任务列表（从 store 获取最新数据，无需手动刷新，但保留函数以备需要）
  const loadTasks = () => {
    // 任务列表直接从 useTaskStore 获取，无需手动刷新
    // 如果需要强制刷新，可以在这里触发 store 的刷新逻辑
  };

  // 处理任务选择
  const handleTaskSelect = (taskId) => {
    toggleSelectTask(taskId);
  };

  // 获取选中的任务
  const selectedTaskList = useMemo(() => {
    return tasks.filter(task => selectedTasks.has(task.id));
  }, [tasks, selectedTasks]);

  // 分页计算
  const paginatedTasks = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    return tasks.slice(start, end);
  }, [tasks, currentPage, pageSize]);

  const totalPages = Math.ceil(tasks.length / pageSize);

  // 当任务列表变化时，如果当前页超出范围，重置到第一页
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const handleSelectAll = () => {
    if (selectedTasks.size === paginatedTasks.length && paginatedTasks.length > 0) {
      deselectAll();
    } else {
      selectAll();
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setPageInputValue(''); // 清空输入框
      // 滚动到列表顶部
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePageInputChange = (e) => {
    const value = e.target.value;
    // 只允许数字
    if (value === '' || /^\d+$/.test(value)) {
      setPageInputValue(value);
    }
  };

  const handlePageInputSubmit = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      const pageNum = parseInt(pageInputValue);
      if (pageNum >= 1 && pageNum <= totalPages) {
        handlePageChange(pageNum);
      } else {
        // 如果输入无效，重置为当前页
        setPageInputValue('');
    }
    }
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1); // 重置到第一页
    setPageInputValue('');
  };

  // 计算当前显示范围
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, tasks.length);

  const handleGenerateImages = async () => {
    if (selectedTaskList.length === 0) {
      alert('请先在任务列表中选择任务');
      return;
    }

    setIsGenerating(true);
    setLoading(true);
    addLog({
      type: 'info',
      message: `开始为 ${selectedTaskList.length} 个任务生成图片`,
      source: 'image',
    });

    try {
      for (let i = 0; i < selectedTaskList.length; i++) {
        const task = selectedTaskList[i];
        
        // 更新进度
        setGenerationProgress(prev => ({
          ...prev,
          [task.id]: { status: 'running', progress: 0 },
        }));
        setGenerationStatus(prev => ({
          ...prev,
          [task.id]: { status: 'running', progress: 0 },
        }));

        // 模拟生成过程
        for (let progress = 0; progress <= 100; progress += 20) {
          await new Promise(resolve => setTimeout(resolve, 200));
          setGenerationProgress(prev => ({
            ...prev,
            [task.id]: { status: 'running', progress },
          }));
          setGenerationStatus(prev => ({
            ...prev,
            [task.id]: { status: 'running', progress },
          }));
        }

        // 标记为成功
        setGenerationProgress(prev => ({
          ...prev,
          [task.id]: { status: 'success', progress: 100 },
        }));
        setGenerationStatus(prev => ({
          ...prev,
          [task.id]: { status: 'success', progress: 100, timestamp: new Date().toISOString() },
        }));

        // 更新任务（这里应该调用实际的API）
        updateTask(task.id, {
          gridImageStatus: 'completed',
        });

        addLog({
          type: 'success',
          message: `图片生成成功: ${task.productName}`,
          source: 'image',
        });

        await new Promise(resolve => setTimeout(resolve, 500));
      }

      addLog({
        type: 'success',
        message: `图片生成完成，共生成 ${selectedTaskList.length} 个图片`,
        source: 'image',
      });

      setCurrentStep('preview');
      
      // 刷新任务列表
      loadTasks();
    } catch (error) {
      console.error('图片生成失败:', error);
      addLog({
        type: 'error',
        message: `图片生成失败: ${error.message}`,
        source: 'image',
      });
      
      const errorStatus = {};
      selectedTaskList.forEach(task => {
        errorStatus[task.id] = { status: 'error', error: error.message };
      });
      setGenerationStatus(errorStatus);
    } finally {
      setIsGenerating(false);
      setLoading(false);
      setGenerationProgress({});
    }
  };

  const handleUploadToCDN = async () => {
    if (selectedTasks.size === 0) {
      alert('请至少选择一个任务');
      return;
    }

    const selectedTaskIds = Array.from(selectedTasks);
    setLoading(true);
    try {
      // 更新上传状态
      const newUploadStatus = {};
      selectedTaskIds.forEach(taskId => {
        newUploadStatus[taskId] = { status: 'running', progress: 0 };
      });
      setUploadStatus(newUploadStatus);

      // 调用后端API上传到CDN
      await imageAPI.uploadToCDN(selectedTaskIds);

      // 更新状态
      const updatedStatus = {};
      selectedTaskIds.forEach(taskId => {
        updatedStatus[taskId] = { 
          status: 'success', 
          progress: 100,
          timestamp: new Date().toISOString()
        };
      });
      setUploadStatus(updatedStatus);

      // 刷新任务列表
      loadTasks();
    } catch (error) {
      console.error('上传CDN失败:', error);
      
      const errorStatus = {};
      selectedTaskIds.forEach(taskId => {
        errorStatus[taskId] = { status: 'error', error: error.message };
      });
      setUploadStatus(errorStatus);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'running': return <Clock className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-600" />;
      default: return <Clock className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusText = (status) => {
    switch (status?.status) {
      case 'success': return '已完成';
      case 'running': return '进行中';
      case 'error': return '失败';
      default: return '待处理';
    }
  };

  // 渲染状态徽章
  const renderStatusBadge = (status) => {
    const statusMap = {
      success: { color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', label: '已完成' },
      pending: { color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', label: '待处理' },
      running: { color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30', label: '进行中' },
      fail: { color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', label: '失败' },
      error: { color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30', label: '失败' },
    };
    const statusInfo = statusMap[status] || statusMap.pending;
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color} ${statusInfo.bg}`}>
        {statusInfo.label}
      </span>
    );
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Image style={{ width: '28px', height: '28px' }} />
          图片生成
        </h1>
        <p style={{ color: '#666' }}>为选中的任务批量生成AI图片</p>
      </div>

      {/* 操作说明 */}
      <div className="clay-card" style={{ padding: '20px', marginBottom: '20px', background: 'linear-gradient(135deg, var(--accent-mint) 0%, var(--accent-mint-shadow) 100%)', color: 'white', cursor: 'pointer' }} onClick={() => setShowStepsModal(true)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Sparkles style={{ width: '24px', height: '24px', flexShrink: 0 }} />
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', margin: 0 }}>操作步骤（点击查看）</h3>
        </div>
        </div>
        
      {/* 操作步骤弹窗 */}
      {showStepsModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={() => setShowStepsModal(false)}
          >
          <div
            className="clay-card"
            style={{
              padding: '24px',
              maxWidth: '500px',
              width: '90%',
              backgroundColor: 'white',
              position: 'relative',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Sparkles style={{ width: '24px', height: '24px', color: 'var(--accent-mint)' }} />
                <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>操作步骤</h3>
              </div>
              <button
                onClick={() => setShowStepsModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>
            <ol style={{ paddingLeft: '20px', lineHeight: '2', fontSize: '15px', margin: 0 }}>
              <li>在"任务列表"页面勾选需要生成图片的任务</li>
              <li>返回本页面，点击"开始生成图片"按钮</li>
              <li>等待AI生成完成，图片将自动写回任务列表</li>
            </ol>
          </div>
        </div>
      )}

      {/* 选中任务统计 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{selectedTaskList.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>已选中任务</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-mint)' }}>
            {Object.values(generationProgress).filter(p => p.status === 'running').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>生成中</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--status-success)' }}>
            {Object.values(generationProgress).filter(p => p.status === 'success').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>已完成</div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="clay-card" style={{ padding: '20px', marginBottom: '20px' }}>
              <ClayButton
          variant="primary"
          size="large"
          fullWidth
          onClick={handleGenerateImages}
          disabled={isGenerating || selectedTaskList.length === 0}
          loading={isGenerating}
          leftIcon={isGenerating ? Loader2 : Play}
        >
          {isGenerating ? '生成中...' : '开始生成图片'}
              </ClayButton>
        {selectedTaskList.length === 0 && (
          <p style={{ textAlign: 'center', marginTop: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
            请先在任务列表中选择任务
          </p>
        )}
          </div>

      {/* 数据表格 */}
      <div className="clay-card" style={{ padding: '0', overflow: 'hidden' }}>
          {/* 数据表格 */}
          <div style={{ overflowX: 'auto' }}>
            <table className="clay-table" style={{ width: '100%', minWidth: '800px' }}>
              <thead>
                <tr>
                  <th style={{ width: '50px', padding: '12px' }}>
                    <input
                      type="checkbox"
                      className="clay-checkbox"
                      checked={paginatedTasks.length > 0 && selectedTasks.size === paginatedTasks.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th style={{ width: '100px', padding: '12px', textAlign: 'left' }}>ID</th>
                  <th style={{ width: '120px', padding: '12px', textAlign: 'left' }}>商品名</th>
                  <th style={{ width: '150px', padding: '12px', textAlign: 'left' }}>主图URL</th>
                  <th style={{ width: '100px', padding: '12px', textAlign: 'left' }}>主图下载</th>
                  <th style={{ width: '150px', padding: '12px', textAlign: 'left' }}>标题</th>
                  <th style={{ width: '200px', padding: '12px', textAlign: 'left' }}>提炼卖点</th>
                  <th style={{ width: '100px', padding: '12px', textAlign: 'left' }}>角色</th>
                  <th style={{ width: '100px', padding: '12px', textAlign: 'left' }}>场景</th>
                  <th style={{ width: '150px', padding: '12px', textAlign: 'left' }}>宫格分镜</th>
                  <th style={{ width: '150px', padding: '12px', textAlign: 'left' }}>视频分镜</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTasks.length === 0 ? (
                  <tr>
                    <td colSpan="11" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                      <Package style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
                      <div>暂无任务数据，请先在任务管理页面创建任务</div>
                    </td>
                  </tr>
                ) : (
                  paginatedTasks.map(task => (
                    <tr key={task.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                      <td style={{ padding: '12px' }}>
                        <input
                          type="checkbox"
                          className="clay-checkbox"
                        checked={selectedTasks.has(task.id)}
                        onChange={() => toggleSelectTask(task.id)}
                        />
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ fontSize: '12px', fontFamily: 'monospace', color: 'var(--text-secondary)' }}>
                          {task.productId || task.id.slice(-8)}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {task.productName || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        {task.mainImageUrl ? (
                          <a
                            href={task.mainImageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#3b82f6', textDecoration: 'none' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            查看链接
                          </a>
                        ) : (
                          <span style={{ color: 'var(--text-secondary)' }}>-</span>
                        )}
                      </td>
                      <td style={{ padding: '12px' }}>
                        {renderStatusBadge(task.mainImageDownloadStatus || 'pending')}
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={task.videoTitle}>
                          {task.videoTitle || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={task.sellingPoints}>
                          {task.sellingPoints || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {task.role || task.character || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {task.scene || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={task.gridStoryboard}>
                          {task.gridStoryboard || '-'}
                        </span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={task.videoStoryboard}>
                          {task.videoStoryboard || '-'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
                    </div>
                    
          {/* 分页 */}
          {totalPages > 1 && (
            <div style={{ padding: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                共 {tasks.length} 条记录，第 {currentPage}/{totalPages} 页
                      </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <ClayButton
                  variant="ghost"
                  size="small"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  leftIcon={ChevronLeft}
                >
                  上一页
                </ClayButton>
                      <ClayButton
                        variant="ghost"
                        size="small"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  rightIcon={ChevronRight}
                      >
                  下一页
                      </ClayButton>
                    </div>
              </div>
            )}
          </div>

      {/* 配置区域 */}
      {currentStep === 'config' && (
        <div className="clay-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">生成配置</h3>
              <p className="text-gray-600 dark:text-gray-400 mt-1">配置ComfyUI工作流参数</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 工作流选择 */}
            <div>
              <label className="block text-sm font-medium mb-2">工作流模板</label>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">请选择工作流模板</option>
                {workflowTemplates.map(template => (
                  <option key={template.id} value={template.id}>
                    {template.name} - {template.description}
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-600 mt-2">
                选择适合当前任务的ComfyUI工作流模板
              </p>
            </div>

            {/* 生成参数 */}
            <div>
              <label className="block text-sm font-medium mb-2">生成参数</label>
              <div className="space-y-3">
                <div>
                  <label className="text-sm">图片尺寸</label>
                  <select className="w-full p-2 border border-gray-300 rounded mt-1">
                    <option>1024x1024</option>
                    <option>1024x768</option>
                    <option>768x1024</option>
                    <option>1920x1080</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm">采样步数</label>
                  <input 
                    type="number" 
                    defaultValue="20" 
                    className="w-full p-2 border border-gray-300 rounded mt-1"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 操作按钮 */}
          <div className="flex justify-end gap-3 mt-6 pt-6 border-t">
            <ClayButton
              variant="outline"
              onClick={() => setCurrentStep('select')}
            >
              上一步
            </ClayButton>
            <ClayButton
              variant="primary"
              onClick={handleGenerateImages}
              disabled={!selectedTemplate || selectedTasks.size === 0 || loading}
              loading={loading}
            >
              <Play className="w-4 h-4" />
              开始生成
            </ClayButton>
          </div>
        </div>
      )}

      {/* 预览区域 */}
      {currentStep === 'preview' && (
        <ImagePreview
          selectedTasks={tasks.filter(task => selectedTasks.has(task.id))}
          generationStatus={generationStatus}
          uploadStatus={uploadStatus}
          viewMode={viewMode}
          setViewMode={setViewMode}
          previewImage={previewImage}
          onViewDetails={(task) => setPreviewImage({
            id: task.id,
            name: task.productName,
            taskId: task.id,
            url: task.gridImage || 'https://via.placeholder.com/800x600?text=No+Image',
            status: 'generated',
            timestamp: new Date().toISOString()
          })}
          onClearPreview={() => setPreviewImage(null)}
        />
      )}

      {/* 操作按钮 - 如果在预览步骤 */}
      {currentStep === 'preview' && (
        <div className="flex justify-between">
          <ClayButton
            variant="outline"
            onClick={() => setCurrentStep('config')}
          >
            返回配置
          </ClayButton>
          <ClayButton
            variant="accent"
            onClick={handleUploadToCDN}
            disabled={selectedTasks.size === 0 || loading}
            loading={loading}
          >
            <Upload className="w-4 h-4" />
            上传到CDN
          </ClayButton>
        </div>
      )}
    </div>
  );
};

export default ImageGen;