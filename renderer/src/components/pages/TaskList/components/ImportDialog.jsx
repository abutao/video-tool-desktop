import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import ClayButton from '../../../../ClayButton';

const ImportDialog = ({ isOpen, onClose, onImport }) => {
  const [filePath, setFilePath] = useState('');
  const [fileType, setFileType] = useState('xlsx');
  const [isDragging, setIsDragging] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [isImporting, setIsImporting] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      const ext = file.name.split('.').pop().toLowerCase();
      
      if (['xlsx', 'xls', 'csv'].includes(ext)) {
        setFilePath(file.path);
        setFileType(ext);
      } else {
        alert('只支持 .xlsx, .xls, .csv 格式的文件');
      }
    }
  };

  const handleFileSelect = async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.openFileDialog({
          filters: [
            { name: 'Excel Files', extensions: ['xlsx', 'xls'] },
            { name: 'CSV Files', extensions: ['csv'] },
          ],
          properties: ['openFile']
        });
        
        if (!result.canceled && result.filePaths.length > 0) {
          const path = result.filePaths[0];
          const ext = path.split('.').pop().toLowerCase();
          setFilePath(path);
          setFileType(ext);
        }
      }
    } catch (error) {
      console.error('选择文件失败:', error);
    }
  };

  const handleImport = async () => {
    if (!filePath) {
      alert('请先选择文件');
      return;
    }

    setIsImporting(true);
    setImportResult(null);

    try {
      const result = await onImport(filePath, fileType);
      setImportResult(result);
    } catch (error) {
      setImportResult({
        success: false,
        message: error.message || '导入失败'
      });
    } finally {
      setIsImporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="clay-card w-full max-w-md mx-4">
        {/* 对话框头部 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Upload className="w-6 h-6 text-coral-red" />
            <h2 className="text-xl font-bold">导入任务</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-card/50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 拖拽区域 */}
        <div
          className={`border-2 border-dashed rounded-clay p-8 text-center mb-6 cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-coral-red bg-coral-red/5'
              : 'border-gray-300 hover:border-coral-red'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleFileSelect}
        >
          <div className="flex flex-col items-center gap-3">
            <div className="p-3 rounded-full bg-card">
              <FileSpreadsheet className="w-8 h-8 text-text-secondary" />
            </div>
            <div>
              <p className="font-medium">拖拽文件到此处或点击选择</p>
              <p className="text-sm text-text-secondary mt-1">
                支持 .xlsx, .xls, .csv 格式
              </p>
            </div>
            {filePath && (
              <div className="mt-4 text-left w-full">
                <div className="flex items-center gap-2 p-3 bg-card rounded-clay-sm">
                  <FileText className="w-4 h-4 text-text-secondary flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{filePath.split('/').pop()}</p>
                    <p className="text-xs text-text-secondary truncate">{filePath}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 文件类型选择 */}
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">文件类型</label>
          <div className="flex gap-2">
            {['xlsx', 'csv'].map((type) => (
              <button
                key={type}
                type="button"
                className={`flex-1 clay-button ${fileType === type ? 'primary' : 'ghost'}`}
                onClick={() => setFileType(type)}
              >
                {type.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* 导入结果 */}
        {importResult && (
          <div className={`mb-6 p-4 rounded-clay-sm ${
            importResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
          }`}>
            <div className="flex items-start gap-3">
              {importResult.success ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className={`font-medium ${importResult.success ? 'text-green-800' : 'text-red-800'}`}>
                  {importResult.success ? '导入成功' : '导入失败'}
                </p>
                <p className="text-sm mt-1">{importResult.message}</p>
                {importResult.imported !== undefined && (
                  <div className="mt-2 space-y-1 text-sm">
                    <p>新增: {importResult.imported} 条</p>
                    <p>更新: {importResult.updated} 条</p>
                    <p>总计: {importResult.total} 条</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200/30">
          <ClayButton variant="ghost" onClick={onClose} disabled={isImporting}>
            取消
          </ClayButton>
          <ClayButton
            variant="primary"
            onClick={handleImport}
            disabled={!filePath || isImporting}
            loading={isImporting}
          >
            {isImporting ? '导入中...' : '开始导入'}
          </ClayButton>
        </div>

        {/* 提示信息 */}
        <div className="mt-6 p-3 bg-card/50 rounded-clay-sm">
          <p className="text-sm text-text-secondary">
            <span className="font-medium">列名映射规则：</span>
            支持多种列名变体（中英文、大小写），系统会自动识别并映射到对应字段。
          </p>
        </div>
      </div>
    </div>
  );
};

export default ImportDialog;