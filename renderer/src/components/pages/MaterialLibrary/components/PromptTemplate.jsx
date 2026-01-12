import React, { useState, useEffect } from 'react';
import { 
  Save, Copy, Trash2, Upload, Download, 
  Check, X, Eye, EyeOff, Code,
  Plus, Edit, CheckCircle, AlertCircle, FileText
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const PromptTemplate = ({ searchQuery }) => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    model: 'deepseek-chat',
    contentSeparator: '【输入符号】',
    recordSeparator: '【输入符号】',
    outputStart: '【输入符号】',
    outputEnd: '【输入符号】',
    content: '',
  });
  const [detectedVariables, setDetectedVariables] = useState([]);

  // 过滤模板
  const filteredTemplates = templates.filter(template =>
    template.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 初始化模板数据
  useEffect(() => {
    // 模拟数据
    const mockTemplates = [
      {
        id: '1',
        name: '标准分镜模板',
        model: 'deepseek-chat',
        content: '请根据以下信息生成分镜脚本：\n商品：{productName}\n角色：{role}\n场景：{scene}\n卖点：{sellingPoints}\n\n请生成包含图片提示词和视频提示词的完整分镜脚本。',
        variables: ['productName', 'role', 'scene', 'sellingPoints'],
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        name: '短视频脚本模板',
        model: 'default-deepseek-chat',
        content: '生成一个15秒的短视频脚本：\n商品：{productName}\n目标用户：{targetUser}\n核心卖点：{sellingPoints}\n\n要求：吸引眼球，突出卖点，有感染力。',
        variables: ['productName', 'targetUser', 'sellingPoints'],
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      },
    ];
    setTemplates(mockTemplates);
  }, []);

  // 检测变量
  const detectVariables = (content) => {
    const variableRegex = /\{([^}]+)\}/g;
    const matches = [...content.matchAll(variableRegex)];
    const variables = matches.map(match => match[1]);
    return [...new Set(variables)];
  };

  // 处理内容变化
  const handleContentChange = (content) => {
    setFormData(prev => ({ ...prev, content }));
    const variables = detectVariables(content);
    setDetectedVariables(variables);
  };

  // 保存模板
  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('请输入模板名称');
      return;
    }

    const newTemplate = {
      id: selectedTemplate?.id || Date.now().toString(),
      ...formData,
      variables: detectedVariables,
      updatedAt: new Date().toISOString(),
      createdAt: selectedTemplate?.createdAt || new Date().toISOString(),
    };

    if (selectedTemplate) {
      setTemplates(prev => 
        prev.map(t => t.id === selectedTemplate.id ? newTemplate : t)
      );
    } else {
      setTemplates(prev => [newTemplate, ...prev]);
    }

    setIsEditing(false);
    setSelectedTemplate(newTemplate);
  };

  // 删除模板
  const handleDelete = (id) => {
    if (window.confirm('确定要删除这个模板吗？')) {
      setTemplates(prev => prev.filter(t => t.id !== id));
      if (selectedTemplate?.id === id) {
        setSelectedTemplate(null);
        setIsEditing(false);
      }
    }
  };

  // 导出模板
  const handleExport = (template) => {
    const data = JSON.stringify(template, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // 导入模板
  const handleImport = async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.openFileDialog({
          filters: [{ name: 'JSON Files', extensions: ['json'] }],
          properties: ['openFile']
        });
        
        if (!result.canceled && result.filePaths.length > 0) {
          const filePath = result.filePaths[0];
          const content = await window.electronAPI.readFile(filePath);
          const template = JSON.parse(content);
          
          setTemplates(prev => [template, ...prev]);
          setSelectedTemplate(template);
          setIsEditing(true);
        }
      }
    } catch (error) {
      alert('导入失败: ' + error.message);
    }
  };

  // 应用模板到任务
  const handleApplyToTasks = () => {
    if (!selectedTemplate) return;
    alert(`将模板 "${selectedTemplate.name}" 应用到选中的任务`);
    // 这里需要实现实际的应用逻辑
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* 左侧：模板列表 */}
      <div className="col-span-4">
        <div className="clay-card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold">提示词模板</h3>
            <div className="flex gap-2">
              <ClayButton
                variant="primary"
                size="small"
                onClick={() => {
                  setSelectedTemplate(null);
                  setIsEditing(true);
                  setFormData({
                    name: '',
                    model: 'deepseek-chat',
                    contentSeparator: '【输入符号】',
                    recordSeparator: '【输入符号】',
                    outputStart: '【输入符号】',
                    outputEnd: '【输入符号】',
                    content: '',
                  });
                  setDetectedVariables([]);
                }}
                leftIcon={Plus}
              >
                新建
              </ClayButton>
              <ClayButton
                variant="secondary"
                size="small"
                onClick={handleImport}
                leftIcon={Upload}
              >
                导入
              </ClayButton>
            </div>
          </div>

          {/* 模板列表 */}
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                className={`p-3 rounded-clay-sm cursor-pointer transition-all ${
                  selectedTemplate?.id === template.id
                    ? 'bg-coral-red/10 border border-coral-red'
                    : 'hover:bg-card'
                }`}
                onClick={() => {
                  setSelectedTemplate(template);
                  setIsEditing(false);
                  setFormData({
                    name: template.name,
                    model: template.model,
                    contentSeparator: template.contentSeparator || '【输入符号】',
                    recordSeparator: template.recordSeparator || '【输入符号】',
                    outputStart: template.outputStart || '【输入符号】',
                    outputEnd: template.outputEnd || '【输入符号】',
                    content: template.content,
                  });
                  setDetectedVariables(template.variables || []);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{template.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-text-secondary">{template.model}</span>
                      <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                        {template.variables?.length || 0} 个变量
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExport(template);
                      }}
                      className="p-1 hover:bg-card/50 rounded"
                      title="导出"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(template.id);
                      }}
                      className="p-1 hover:bg-card/50 rounded text-red-500"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 右侧：模板编辑 */}
      <div className="col-span-8">
        <div className="clay-card">
          {selectedTemplate || isEditing ? (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-bold">
                    {isEditing ? '编辑模板' : selectedTemplate?.name}
                  </h3>
                  {selectedTemplate && !isEditing && (
                    <p className="text-sm text-text-secondary mt-1">
                      最后更新: {new Date(selectedTemplate.updatedAt).toLocaleString()}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {!isEditing && (
                    <>
                      <ClayButton
                        variant="ghost"
                        size="small"
                        onClick={() => setIsEditing(true)}
                        leftIcon={Edit}
                      >
                        编辑
                      </ClayButton>
                      <ClayButton
                        variant="accent"
                        size="small"
                        onClick={handleApplyToTasks}
                        leftIcon={Copy}
                      >
                        应用到任务
                      </ClayButton>
                    </>
                  )}
                  {isEditing && (
                    <>
                      <ClayButton
                        variant="ghost"
                        size="small"
                        onClick={() => setIsEditing(false)}
                        leftIcon={X}
                      >
                        取消
                      </ClayButton>
                      <ClayButton
                        variant="primary"
                        size="small"
                        onClick={handleSave}
                        leftIcon={Save}
                      >
                        保存
                      </ClayButton>
                    </>
                  )}
                </div>
              </div>

              {/* 模板配置表单 */}
              <div className="space-y-6">
                {/* 基础配置 */}
                <div>
                  <h4 className="font-medium mb-3">模板基础配置</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm mb-2">模板名称</label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="clay-input w-full"
                        disabled={!isEditing}
                        placeholder="输入模板名称"
                      />
                    </div>
                    <div>
                      <label className="block text-sm mb-2">模型选择</label>
                      <select
                        value={formData.model}
                        onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                        className="clay-select w-full"
                        disabled={!isEditing}
                      >
                        <option value="default-deepseek-chat">默认-deepseek-chat</option>
                        <option value="deepseek-chat">deepseek-chat</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* 分隔符配置 */}
                <div>
                  <h4 className="font-medium mb-3">分隔符配置</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {[
                      { key: 'contentSeparator', label: '内容分隔符', placeholder: '【输入符号】' },
                      { key: 'recordSeparator', label: '记录分隔符', placeholder: '【输入符号】' },
                      { key: 'outputStart', label: '输出开始符', placeholder: '【输入符号】' },
                      { key: 'outputEnd', label: '输出结束符', placeholder: '【输入符号】' },
                    ].map(({ key, label, placeholder }) => (
                      <div key={key}>
                        <label className="block text-sm mb-2">{label}</label>
                        <input
                          type="text"
                          value={formData[key]}
                          onChange={(e) => setFormData(prev => ({ ...prev, [key]: e.target.value }))}
                          className="clay-input w-full"
                          disabled={!isEditing}
                          placeholder={placeholder}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* 变量状态 */}
                <div>
                  <h4 className="font-medium mb-3">变量状态</h4>
                  <div className="p-3 bg-card/50 rounded-clay-sm">
                    <div className="flex items-start gap-2 mb-2">
                      <AlertCircle className="w-4 h-4 text-text-secondary flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-text-secondary">
                        变量状态自动识别，无需手动操作
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {detectedVariables.length > 0 ? (
                        detectedVariables.map(variable => (
                          <span
                            key={variable}
                            className="variable-tag used"
                          >
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {variable}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-text-secondary">
                          未检测到变量
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* 内容框架编辑 */}
                <div>
                  <h4 className="font-medium mb-3">内容框架编辑</h4>
                  <div className="mb-3 p-3 bg-card/50 rounded-clay-sm">
                    <h5 className="font-medium text-sm mb-2">内容框架结构说明</h5>
                    <ul className="text-sm text-text-secondary space-y-1">
                      <li>• <strong>核心任务</strong>: 明确 AI 的角色与目标</li>
                      <li>• <strong>输入信息</strong>: 用 {} 占位符关联变量</li>
                      <li>• <strong>输出要求</strong>: 生成完整分镜脚本</li>
                    </ul>
                  </div>
                  <textarea
                    value={formData.content}
                    onChange={(e) => handleContentChange(e.target.value)}
                    className="clay-input w-full min-h-[300px] resize-y font-mono text-sm"
                    disabled={!isEditing}
                    placeholder={`例如：
请根据以下信息生成分镜脚本：
商品：{productName}
角色：{role}
场景：{scene}
卖点：{sellingPoints}

请生成包含图片提示词和视频提示词的完整分镜脚本。`}
                  />
                  <div className="flex items-center justify-between mt-2 text-sm text-text-secondary">
                    <div>
                      <Code className="w-4 h-4 inline mr-1" />
                      {detectedVariables.length} 个变量已检测
                    </div>
                    <div>字符数: {formData.content.length}</div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-text-secondary mx-auto mb-4" />
              <h4 className="text-lg font-medium mb-2">请选择一个模板进行编辑</h4>
              <p className="text-text-secondary mb-6">
                选择一个现有模板或创建新模板以开始编辑
              </p>
              <ClayButton
                variant="primary"
                onClick={() => {
                  setFormData({
                    name: '',
                    model: 'deepseek-chat',
                    contentSeparator: '【输入符号】',
                    recordSeparator: '【输入符号】',
                    outputStart: '【输入符号】',
                    outputEnd: '【输入符号】',
                    content: '',
                  });
                  setDetectedVariables([]);
                  setIsEditing(true);
                }}
                leftIcon={Plus}
              >
                创建新模板
              </ClayButton>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromptTemplate;