import React, { useState, useEffect, useRef } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import ClayButton from '../../../../ClayButton';

const fieldDisplayNames = {
  productId: '商品ID',
  productName: '商品名',
  mainImageUrl: '主图URL',
  videoTitle: '标题',
  sellingPoints: '提炼卖点',
  role: '角色',
  scene: '场景',
  gridStoryboard: '宫格分镜',
  videoStoryboard: '视频分镜',
  imageCdnUrl: '图床URL',
  videoId: 'Video_ID',
  videoUrl: 'Video_URL',
};

const EditModal = ({ isOpen, onClose, task, field, onSave }) => {
  const [value, setValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const textareaRef = useRef(null);

  useEffect(() => {
    if (task && field) {
      setValue(task[field] || '');
      
      // 自动聚焦并选中文本
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.select();
        }
      }, 100);
    }
  }, [task, field]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.ctrlKey && e.key === 'Enter') {
        handleSave();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [task, field, value]);

  const handleSave = async () => {
    if (!task || !field) return;

    setIsSaving(true);
    try {
      await onSave(task.id, field, value);
      onClose();
    } catch (error) {
      console.error('保存失败:', error);
      alert('保存失败: ' + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (value !== (task?.[field] || '')) {
      if (window.confirm('内容已修改，确定要取消吗？')) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  if (!isOpen || !task || !field) return null;

  const displayName = fieldDisplayNames[field] || field;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="clay-card w-full max-w-lg">
        {/* 模态框头部 */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold">编辑任务 #{task.productId || task.id?.slice(-8)}</h2>
            <p className="text-sm text-text-secondary mt-1">{displayName}</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-card/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 编辑区域 */}
        <div className="mb-6">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="clay-input w-full min-h-[200px] resize-y font-mono text-sm"
            placeholder={`请输入${displayName}...`}
            spellCheck="false"
          />
        </div>

        {/* 快捷键提示 */}
        <div className="mb-6 p-3 bg-card/30 rounded-clay-sm">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-text-secondary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-text-secondary">
              <p className="font-medium">快捷键：</p>
              <ul className="mt-1 space-y-1">
                <li>• Ctrl + Enter：保存修改</li>
                <li>• Esc：取消编辑</li>
                <li>• 点击遮罩层或关闭按钮也可以取消</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 字符统计 */}
        <div className="mb-6 text-right text-sm text-text-secondary">
          字符数: {value.length}
          {value.length > 500 && <span className="ml-2 text-yellow-600">⚠️ 内容较长</span>}
        </div>

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200/30">
          <ClayButton variant="ghost" onClick={handleClose} disabled={isSaving}>
            取消
          </ClayButton>
          <ClayButton
            variant="primary"
            onClick={handleSave}
            loading={isSaving}
            leftIcon={Save}
          >
            保存修改
          </ClayButton>
        </div>
      </div>
    </div>
  );
};

export default EditModal;