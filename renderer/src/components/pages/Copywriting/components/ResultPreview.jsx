import React, { useState } from 'react';
import { 
  CheckCircle, XCircle, Eye, EyeOff, 
  Copy, ChevronDown, ChevronUp, Filter,
  Download, AlertCircle, Info, ExternalLink
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const ResultPreview = ({ results, generationType, selectedTasks }) => {
  const [expandedTask, setExpandedTask] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [filter, setFilter] = useState('all'); // all, success, failed

  if (Object.keys(results).length === 0) {
    return (
      <div className="clay-card">
        <h3 className="font-bold mb-4">生成结果</h3>
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-text-secondary mx-auto mb-4" />
          <h4 className="text-lg font-medium mb-2">暂无生成结果</h4>
          <p className="text-text-secondary">
            点击上方的按钮开始生成文案
          </p>
        </div>
      </div>
    );
  }

  // 过滤结果
  const filteredResults = Object.values(results).filter(result => {
    if (filter === 'all') return true;
    if (filter === 'success') return result.success;
    if (filter === 'failed') return !result.success;
    return true;
  });

  // 统计信息
  const stats = {
    total: Object.keys(results).length,
    success: Object.values(results).filter(r => r.success).length,
    failed: Object.values(results).filter(r => !r.success).length,
    withParsed: Object.values(results).filter(r => r.parsed?.length > 0).length,
  };

  // 复制结果
  const copyResult = (text) => {
    navigator.clipboard.writeText(text);
    alert('已复制到剪贴板');
  };

  // 导出单个结果
  const exportResult = (result) => {
    const data = JSON.stringify(result, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `文案生成_${result.productName}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 渲染结果项
  const renderResultItem = (result) => {
    const isExpanded = expandedTask === result.taskId;
    const isSuccessful = result.success;

    return (
      <div
        key={result.taskId}
        className={`border rounded-clay-sm overflow-hidden transition-all ${
          isSuccessful ? 'border-green-200' : 'border-red-200'
        }`}
      >
        {/* 结果头部 */}
        <div className={`p-4 ${isSuccessful ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                {isSuccessful ? (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
                <div>
                  <h4 className="font-medium">{result.productName}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                      {generationType === 'selling_points' ? '卖点提炼' : '分镜生成'}
                    </span>
                    <span className="text-xs text-text-secondary">
                      任务ID: {result.taskId.slice(-8)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => copyResult(result.generated)}
                leftIcon={Copy}
              >
                复制
              </ClayButton>
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => setExpandedTask(isExpanded ? null : result.taskId)}
                leftIcon={isExpanded ? ChevronUp : ChevronDown}
              >
                {isExpanded ? '收起' : '详情'}
              </ClayButton>
            </div>
          </div>
        </div>

        {/* 展开的内容 */}
        {isExpanded && (
          <div className="p-4 bg-white">
            {/* 提示词 */}
            <div className="mb-4">
              <h5 className="font-medium mb-2 flex items-center gap-2">
                <Info className="w-4 h-4" />
                使用的提示词
              </h5>
              <div className="p-3 bg-card rounded-clay-sm">
                <pre className="text-xs whitespace-pre-wrap font-mono">
                  {result.prompt}
                </pre>
              </div>
            </div>

            {/* 生成结果 */}
            <div className="mb-4">
              <h5 className="font-medium mb-2">生成结果</h5>
              <div className="p-3 bg-card rounded-clay-sm max-h-[200px] overflow-y-auto">
                <pre className="text-sm whitespace-pre-wrap">
                  {result.generated}
                </pre>
              </div>
            </div>

            {/* 解析结果 */}
            {result.parsed && result.parsed.length > 0 && (
              <div className="mb-4">
                <h5 className="font-medium mb-2">解析后的内容</h5>
                <div className="space-y-2">
                  {result.parsed.map((part, index) => (
                    <div
                      key={index}
                      className="p-3 bg-green-50 border border-green-100 rounded-clay-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="text-sm">{part}</div>
                        </div>
                        <button
                          onClick={() => copyResult(part)}
                          className="p-1 hover:bg-white/50 rounded ml-2"
                          title="复制"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 操作按钮 */}
            <div className="flex justify-end gap-2 pt-4 border-t border-gray-200/30">
              <ClayButton
                variant="ghost"
                size="small"
                onClick={() => exportResult(result)}
                leftIcon={Download}
              >
                导出
              </ClayButton>
              <ClayButton
                variant="secondary"
                size="small"
                onClick={() => {
                  // 查看任务详情
                  console.log('查看任务详情:', result.taskId);
                }}
                leftIcon={ExternalLink}
              >
                查看任务
              </ClayButton>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="clay-card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-bold">生成结果</h3>
          <p className="text-sm text-text-secondary mt-1">
            {generationType === 'selling_points' ? '商品卖点提炼结果' : '视频分镜生成结果'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="clay-select"
          >
            <option value="all">全部结果</option>
            <option value="success">成功</option>
            <option value="failed">失败</option>
          </select>
          <ClayButton
            variant="ghost"
            onClick={() => setShowAll(!showAll)}
            leftIcon={showAll ? EyeOff : Eye}
          >
            {showAll ? '收起全部' : '展开全部'}
          </ClayButton>
        </div>
      </div>

      {/* 统计信息 */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="clay-card text-center p-3">
          <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
          <div className="text-sm text-text-secondary">总任务数</div>
        </div>
        <div className="clay-card text-center p-3">
          <div className="text-2xl font-bold text-green-600">{stats.success}</div>
          <div className="text-sm text-text-secondary">成功</div>
        </div>
        <div className="clay-card text-center p-3">
          <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
          <div className="text-sm text-text-secondary">失败</div>
        </div>
        <div className="clay-card text-center p-3">
          <div className="text-2xl font-bold text-purple-600">{stats.withParsed}</div>
          <div className="text-sm text-text-secondary">已解析</div>
        </div>
      </div>

      {/* 结果列表 */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {showAll ? (
          // 展开全部模式
          filteredResults.map(result => {
            setExpandedTask(result.taskId);
            return renderResultItem(result);
          })
        ) : (
          // 普通模式
          filteredResults.map(result => renderResultItem(result))
        )}
      </div>

      {/* 底部总结 */}
      <div className="mt-6 pt-6 border-t border-gray-200/30">
        <div className="flex items-center justify-between">
          <div className="text-sm text-text-secondary">
            共处理 {stats.total} 个任务，成功 {stats.success} 个，失败 {stats.failed} 个
          </div>
          <div className="flex gap-2">
            <ClayButton
              variant="ghost"
              size="small"
              onClick={() => {
                const allText = filteredResults.map(r => r.generated).join('\n\n');
                copyResult(allText);
              }}
              leftIcon={Copy}
            >
              复制全部
            </ClayButton>
            <ClayButton
              variant="secondary"
              size="small"
              onClick={() => {
                const data = JSON.stringify(filteredResults, null, 2);
                const blob = new Blob([data], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `文案生成批量结果_${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              leftIcon={Download}
            >
              导出全部
            </ClayButton>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultPreview;