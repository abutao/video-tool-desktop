import React from 'react';
import { Save, Check, ChevronDown, Info } from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const TemplateSelector = ({ 
  type, 
  title, 
  description, 
  templates, 
  selectedTemplate, 
  onSelect, 
  onSave 
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const handleSelect = (template) => {
    onSelect(template);
    setIsExpanded(false);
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
          <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* 当前选择的模板 */}
      {selectedTemplate && (
        <div className="mb-4 p-3 bg-card/50 rounded-clay-sm">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-medium">{selectedTemplate.name}</div>
              <div className="text-xs text-text-secondary mt-1">
                {selectedTemplate.description}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                  {selectedTemplate.model}
                </span>
                <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                  {selectedTemplate.variables?.length} 个变量
                </span>
                {selectedTemplate.separator && (
                  <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                    分隔符: {selectedTemplate.separator}
                  </span>
                )}
              </div>
            </div>
            <ClayButton
              variant="ghost"
              size="small"
              onClick={() => onSave(selectedTemplate)}
              leftIcon={Save}
            >
              保存
            </ClayButton>
          </div>
        </div>
      )}

      {/* 模板选择下拉框 */}
      <div className="relative">
        <select
          value={selectedTemplate?.id || ''}
          onChange={(e) => {
            const template = templates.find(t => t.id === e.target.value);
            if (template) onSelect(template);
          }}
          className="clay-select w-full"
        >
          <option value="">选择模板...</option>
          {templates.map(template => (
            <option key={template.id} value={template.id}>
              {template.name} - {template.description}
            </option>
          ))}
        </select>
      </div>

      {/* 展开的模板列表 */}
      {isExpanded && templates.length > 0 && (
        <div className="mt-4 border-t border-gray-200/30 pt-4">
          <div className="space-y-2 max-h-[300px] overflow-y-auto">
            {templates.map(template => (
              <div
                key={template.id}
                className={`p-3 rounded-clay-sm cursor-pointer transition-all ${
                  selectedTemplate?.id === template.id
                    ? 'bg-coral-red/10 border border-coral-red'
                    : 'hover:bg-card'
                }`}
                onClick={() => handleSelect(template)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{template.name}</span>
                      {selectedTemplate?.id === template.id && (
                        <Check className="w-4 h-4 text-green-500" />
                      )}
                    </div>
                    <p className="text-sm text-text-secondary mt-1">
                      {template.description}
                    </p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {template.variables?.map(variable => (
                        <span
                          key={variable}
                          className="text-xs px-2 py-0.5 bg-card/50 rounded-full"
                        >
                          {variable}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSave(template);
                    }}
                    className="p-1 hover:bg-card/50 rounded ml-2"
                    title="保存为默认模板"
                  >
                    <Save className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 模板内容预览 */}
      {selectedTemplate && isExpanded && (
        <div className="mt-4 p-3 bg-card/30 rounded-clay-sm">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-text-secondary" />
            <span className="text-sm font-medium">模板内容预览</span>
          </div>
          <div className="p-3 bg-card rounded-clay-sm">
            <pre className="text-xs whitespace-pre-wrap font-mono">
              {selectedTemplate.content}
            </pre>
          </div>
          <div className="text-xs text-text-secondary mt-2">
            提示：使用 {`{变量名}`} 作为占位符，系统会自动替换
          </div>
        </div>
      )}
    </div>
  );
};

export default TemplateSelector;