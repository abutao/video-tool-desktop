import React, { useState, useMemo, useEffect } from 'react';
import { 
  Video, Play, Loader2, CheckCircle, AlertCircle, Sparkles,
  ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight,
  RefreshCw, Package, Clock, XCircle, FileSpreadsheet, X
} from 'lucide-react';
import { useTaskStore } from '../../../stores/useTaskStore';
import { useLogStore } from '../../../stores/useLogStore';
import ClayButton from '../../ClayButton';
import '../TaskList/TaskList.css';

const VideoGen = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState({});
  const [showStepsModal, setShowStepsModal] = useState(false);
  
  // 分页状态
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [pageInputValue, setPageInputValue] = useState('');
  
  const { tasks, selectedTasks, updateTask, toggleSelectTask, selectAll, deselectAll } = useTaskStore();
  const { addLog } = useLogStore();

  // 处理任务选择
  const handleTaskSelect = (taskId) => {
    toggleSelectTask(taskId);
  };

  const handleSelectAll = () => {
    if (selectedTasks.size === paginatedTasks.length && paginatedTasks.length > 0) {
      deselectAll();
    } else {
      selectAll();
    }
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

  // 分页处理函数
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      setPageInputValue('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePageInputChange = (e) => {
    const value = e.target.value;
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
        setPageInputValue('');
      }
    }
  };

  const handlePageSizeChange = (newSize) => {
    setPageSize(newSize);
    setCurrentPage(1);
    setPageInputValue('');
  };

  // 状态徽章渲染
  const renderStatusBadge = (status) => {
    const statusMap = {
      success: { color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30', label: '成功' },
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

  // 模拟视频生成
  const handleGenerateVideo = async () => {
    if (selectedTaskList.length === 0) {
      alert('请先在任务列表中选择任务');
      return;
    }

    setIsGenerating(true);
    addLog({
      type: 'info',
      message: `开始为 ${selectedTaskList.length} 个任务生成视频`,
      source: 'video',
    });

    try {
      for (let i = 0; i < selectedTaskList.length; i++) {
        const task = selectedTaskList[i];
        
        // 更新进度
        setGenerationProgress(prev => ({
          ...prev,
          [task.id]: { status: 'running', progress: 0 },
        }));

        // 模拟生成过程
        for (let progress = 0; progress <= 100; progress += 10) {
          await new Promise(resolve => setTimeout(resolve, 200));
          setGenerationProgress(prev => ({
            ...prev,
            [task.id]: { status: 'running', progress },
          }));
        }

        // 标记为成功
        setGenerationProgress(prev => ({
          ...prev,
          [task.id]: { status: 'success', progress: 100 },
        }));

        // 更新任务（这里应该调用实际的API）
        updateTask(task.id, {
          videoStatus: 'completed',
        });

        await new Promise(resolve => setTimeout(resolve, 500));
      }

      addLog({
        type: 'success',
        message: `视频生成完成，共生成 ${selectedTaskList.length} 个视频`,
        source: 'video',
      });

    } catch (error) {
      addLog({
        type: 'error',
        message: `视频生成失败: ${error.message}`,
        source: 'video',
      });
    } finally {
      setIsGenerating(false);
      setGenerationProgress({});
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      {/* 头部 */}
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Video style={{ width: '28px', height: '28px' }} />
          视频生成
        </h1>
        <p style={{ color: '#666' }}>为选中的任务批量生成AI视频</p>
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
              <li>在"任务列表"页面勾选需要生成视频的任务</li>
              <li>返回本页面，点击"开始生成视频"按钮</li>
              <li>等待AI生成完成，视频将自动写回任务列表</li>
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
          onClick={handleGenerateVideo}
          disabled={isGenerating || selectedTaskList.length === 0}
          loading={isGenerating}
          leftIcon={isGenerating ? Loader2 : Play}
        >
          {isGenerating ? '生成中...' : '开始生成视频'}
        </ClayButton>
        {selectedTaskList.length === 0 && (
          <p style={{ textAlign: 'center', marginTop: '12px', color: 'var(--text-secondary)', fontSize: '14px' }}>
            请先在任务列表中选择任务
          </p>
        )}
      </div>

      {/* 数据表格 */}
      <div className="clay-card" style={{ padding: '0', overflow: 'hidden' }}>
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
                        onChange={() => handleTaskSelect(task.id)}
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
    </div>
  );
};

export default VideoGen;
