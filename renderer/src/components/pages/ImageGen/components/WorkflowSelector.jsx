import React, { useState } from 'react';
import { 
  Check, Cpu, Zap, Clock, 
  Layers, ChevronDown, ChevronUp, Info
} from 'lucide-react';

const WorkflowSelector = ({ 
  title, 
  description, 
  workflows, 
  selectedWorkflow, 
  onSelect 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getWorkflowIcon = (type) => {
    switch (type) {
      case 'product': return <Cpu className="w-4 h-4" />;
      case 'storyboard': return <Layers className="w-4 h-4" />;
      case 'portrait': return <Zap className="w-4 h-4" />;
      case 'batch': return <Clock className="w-4 h-4" />;
      default: return <Cpu className="w-4 h-4" />;
    }
  };

  const getWorkflowColor = (type) => {
    switch (type) {
      case 'product': return 'text-coral-red';
      case 'storyboard': return 'text-bean-pink';
      case 'portrait': return 'text-mint-green';
      case 'batch': return 'text-cream-yellow';
      default: return 'text-text-primary';
    }
  };

  return (
    <div className="clay-card">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold">{title}</h3>
          <p className="text-sm text-text-secondary mt-1">{description}</p>
        </div>
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-2 hover:bg-card/50 rounded-full transition-colors"
        >
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* 当前选择的工作流 */}
      {selectedWorkflow && (
        <div className="mb-4 p-3 bg-card/50 rounded-clay-sm">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                {getWorkflowIcon(selectedWorkflow.type)}
                <span className="font-medium">{selectedWorkflow.name}</span>
                <span className={`text-xs px-2 py-0.5 ${getWorkflowColor(selectedWorkflow.type).replace('text-', 'bg-')}/10 ${getWorkflowColor(selectedWorkflow.type)} rounded-full`}>
                  {selectedWorkflow.type}
                </span>
              </div>
              <div className="text-sm text-text-secondary mt-1">
                {selectedWorkflow.description}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                  {selectedWorkflow.nodes} 个节点
                </span>
                <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                  {selectedWorkflow.estimatedTime}
                </span>
              </div>
            </div>
            <Check className="w-5 h-5 text-green-500" />
          </div>
        </div>
      )}

      {/* 工作流选择下拉框 */}
      <select
        value={selectedWorkflow?.id || ''}
        onChange={(e) => {
          const workflow = workflows.find(w => w.id === e.target.value);
          if (workflow) onSelect(workflow);
        }}
        className="clay-select w-full"
      >
        <option value="">选择工作流模板...</option>
        {workflows.map(workflow => (
          <option key={workflow.id} value={workflow.id}>
            {workflow.name} - {workflow.description}
          </option>
        ))}
      </select>

      {/* 展开的工作流列表 */}
      {isExpanded && workflows.length > 0 && (
        <div className="mt-4 border-t border-gray-200/30 pt-4">
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {workflows.map(workflow => (
              <div
                key={workflow.id}
                className={`p-3 rounded-clay-sm cursor-pointer transition-all ${
                  selectedWorkflow?.id === workflow.id
                    ? `border ${getWorkflowColor(workflow.type).replace('text-', 'border-')} ${getWorkflowColor(workflow.type).replace('text-', 'bg-')}/10`
                    : 'hover:bg-card'
                }`}
                onClick={() => {
                  onSelect(workflow);
                  setIsExpanded(false);
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {getWorkflowIcon(workflow.type)}
                      <span className="font-medium">{workflow.name}</span>
                    </div>
                    <p className="text-sm text-text-secondary mt-1">
                      {workflow.description}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      <span className="text-xs px-2 py-0.5 bg-card/50 rounded-full">
                        {workflow.nodes} 节点
                      </span>
                      <span className="text-xs px-2 py-0.5 bg-card/50 rounded-full">
                        {workflow.estimatedTime}
                      </span>
                      {workflow.outputs.map((output, index) => (
                        <span
                          key={index}
                          className="text-xs px-2 py-0.5 bg-card/50 rounded-full"
                        >
                          {output}
                        </span>
                      ))}
                    </div>
                  </div>
                  {selectedWorkflow?.id === workflow.id && (
                    <Check className="w-4 h-4 text-green-500" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 工作流详细信息 */}
      {selectedWorkflow && isExpanded && (
        <div className="mt-4 p-3 bg-card/30 rounded-clay-sm">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-text-secondary" />
            <span className="text-sm font-medium">工作流配置详情</span>
          </div>
          <div className="p-3 bg-card rounded-clay-sm">
            <div className="text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-text-secondary">模型:</span>
                <span>{selectedWorkflow.config.model}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">采样器:</span>
                <span>{selectedWorkflow.config.sampler}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">采样步数:</span>
                <span>{selectedWorkflow.config.steps}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">CFG Scale:</span>
                <span>{selectedWorkflow.config.cfg}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowSelector;