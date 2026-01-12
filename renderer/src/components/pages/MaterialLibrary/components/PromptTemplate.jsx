import React, { useState, useEffect } from 'react';
import { 
  Save, Trash2, 
  Plus, CheckCircle, FileText, Upload,
  ChevronLeft, ChevronRight, Package
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';
import '../MaterialLibrary.css';

const PromptTemplate = ({ searchQuery }) => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    platform: 'default',
    model: 'deepseek',
    contentSeparator: '::--FIELD::--',
    recordSeparator: '::--RECORD::--',
    outputStart: '_::~OUTPUT_START::~_',
    outputEnd: '_::~OUTPUT_END::~_',
    content: '',
  });
  const [detectedVariables, setDetectedVariables] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 预设变量列表（与任务列表列名一致）
  const presetVariables = [
    '角色',
    '场景',
    '标题',
    '主图URL',
    '提炼卖点',
    '宫格分镜',
    '视频分镜',
    '宫格图',
  ];

  // 初始化模板数据
  useEffect(() => {
    const mockTemplates = [
      {
        id: '1',
        name: '默认 - Sora',
        platform: 'default',
        model: 'deepseek',
        contentSeparator: '::--FIELD::--',
        recordSeparator: '::--RECORD::--',
        outputStart: '_::~OUTPUT_START::~_',
        outputEnd: '_::~OUTPUT_END::~_',
        content: `## 输入信息

*角色: *
{{角色}}

*场景: *
{{场景}}

*标题: *
{{标题}}

*提炼卖点: *
{{提炼卖点}}`,
        variables: ['角色', '场景', '标题', '提炼卖点'],
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
      {
        id: '2',
        name: 'wan2.2 视频提示词',
        platform: 'default',
        model: 'deepseek',
        contentSeparator: '::--FIELD::--',
        recordSeparator: '::--RECORD::--',
        outputStart: '_::~OUTPUT_START::~_',
        outputEnd: '_::~OUTPUT_END::~_',
        content: `请根据以下信息生成视频提示词：
*角色: *
{{角色}}

*场景: *
{{场景}}

*宫格分镜: *
{{宫格分镜}}

*视频分镜: *
{{视频分镜}}`,
        variables: ['角色', '场景', '宫格分镜', '视频分镜'],
        createdAt: '2024-01-02',
        updatedAt: '2024-01-02',
      },
      {
        id: '3',
        name: 'sora10 秒提示词',
        platform: 'default',
        model: 'deepseek',
        contentSeparator: '::--FIELD::--',
        recordSeparator: '::--RECORD::--',
        outputStart: '_::~OUTPUT_START::~_',
        outputEnd: '_::~OUTPUT_END::~_',
        content: `生成10秒视频提示词：
*标题: *
{{标题}}

*提炼卖点: *
{{提炼卖点}}

*主图URL: *
{{主图URL}}`,
        variables: ['标题', '提炼卖点', '主图URL'],
        createdAt: '2024-01-03',
        updatedAt: '2024-01-03',
      },
      {
        id: '4',
        name: 'Sora - 旧版',
        platform: 'default',
        model: 'deepseek',
        contentSeparator: '::--FIELD::--',
        recordSeparator: '::--RECORD::--',
        outputStart: '_::~OUTPUT_START::~_',
        outputEnd: '_::~OUTPUT_END::~_',
        content: `旧版Sora提示词模板：
*角色: *
{{角色}}

*场景: *
{{场景}}

*标题: *
{{标题}}`,
        variables: ['角色', '场景', '标题'],
        createdAt: '2024-01-04',
        updatedAt: '2024-01-04',
      },
    ];
    setTemplates(mockTemplates);
    if (mockTemplates.length > 0) {
      setSelectedTemplateId(mockTemplates[0].id);
      loadTemplate(mockTemplates[0]);
    }
  }, []);

  // 加载模板数据
  const loadTemplate = (template) => {
    setFormData({
      name: template.name,
      platform: template.platform || 'default',
      model: template.model || 'deepseek',
      contentSeparator: template.contentSeparator || '::--FIELD::--',
      recordSeparator: template.recordSeparator || '::--RECORD::--',
      outputStart: template.outputStart || '_::~OUTPUT_START::~_',
      outputEnd: template.outputEnd || '_::~OUTPUT_END::~_',
      content: template.content || '',
    });
    setDetectedVariables(template.variables || []);
  };

  // 检测变量（只检测预设变量，仅支持{{变量}}格式）
  const detectVariables = (content) => {
    const variables = [];
    // 只检测 {{变量}} 格式
    const curlyRegex = /\{\{([^}]+)\}\}/g;
    const curlyMatches = [...content.matchAll(curlyRegex)];
    curlyMatches.forEach(match => {
      const varName = match[1].trim();
      // 只保留预设变量
      if (presetVariables.includes(varName)) {
        variables.push(varName);
      }
    });
    return [...new Set(variables)];
  };

  // 处理内容变化
  const handleContentChange = (content) => {
    setFormData(prev => ({ ...prev, content }));
    // 只检测{{变量}}格式的预设变量
    const variables = detectVariables(content);
    setDetectedVariables(variables);
  };

  // 过滤模板
  const filteredTemplates = templates.filter(template =>
    !searchQuery || template.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 分页计算
  const totalPages = Math.ceil(filteredTemplates.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedTemplates = filteredTemplates.slice(startIndex, startIndex + pageSize);

  // 处理分页
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 选择模板
  const handleSelectTemplate = (templateId) => {
    setSelectedTemplateId(templateId);
    const template = templates.find(t => t.id === templateId);
    if (template) {
      loadTemplate(template);
    }
  };

  // 新建模板
  const handleNewTemplate = () => {
    const newTemplate = {
      id: `template_${Date.now()}`,
      name: '新模板',
      platform: 'default',
      model: 'deepseek',
      contentSeparator: '::--FIELD::--',
      recordSeparator: '::--RECORD::--',
      outputStart: '_::~OUTPUT_START::~_',
      outputEnd: '_::~OUTPUT_END::~_',
      content: '',
      variables: [],
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setTemplates(prev => [newTemplate, ...prev]);
    setSelectedTemplateId(newTemplate.id);
    loadTemplate(newTemplate);
    setCurrentPage(1);
  };

  // 删除模板
  const handleDelete = () => {
    if (!selectedTemplateId) return;
    if (window.confirm('确定要删除这个模板吗？')) {
      setTemplates(prev => prev.filter(t => t.id !== selectedTemplateId));
      if (templates.length > 1) {
        const remainingTemplates = templates.filter(t => t.id !== selectedTemplateId);
        if (remainingTemplates.length > 0) {
          setSelectedTemplateId(remainingTemplates[0].id);
          loadTemplate(remainingTemplates[0]);
        } else {
          setSelectedTemplateId(null);
        }
      } else {
        setSelectedTemplateId(null);
      }
    }
  };

  // 导入模板
  const handleImport = async () => {
    try {
      if (window.electronAPI) {
        const result = await window.electronAPI.openFileDialog({
          filters: [{ name: 'Text Files', extensions: ['txt'] }],
          properties: ['openFile']
        });
        
        if (!result.canceled && result.filePaths.length > 0) {
          const filePath = result.filePaths[0];
          const content = await window.electronAPI.readFile(filePath);
          
          // 提取文件名（不含扩展名）
          const fileName = filePath.split(/[/\\]/).pop() || '';
          const templateName = fileName.replace(/\.txt$/i, '') || '导入的模板';
          
          // 检测变量（只检测{{变量}}格式的预设变量）
          const variables = detectVariables(content);
          
          const newTemplate = {
            id: `template_${Date.now()}`,
            name: templateName,
            platform: 'default',
            model: 'deepseek',
            contentSeparator: '::--FIELD::--',
            recordSeparator: '::--RECORD::--',
            outputStart: '_::~OUTPUT_START::~_',
            outputEnd: '_::~OUTPUT_END::~_',
            content: content, // 保持原始内容，不转换格式
            variables: variables,
            createdAt: new Date().toISOString().split('T')[0],
            updatedAt: new Date().toISOString().split('T')[0],
          };
          
          setTemplates(prev => [newTemplate, ...prev]);
          setSelectedTemplateId(newTemplate.id);
          loadTemplate(newTemplate);
          setCurrentPage(1);
          alert('模板导入成功');
        }
      } else {
        // 浏览器环境下的文件选择
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.txt';
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              try {
                const content = event.target.result;
                
                // 提取文件名（不含扩展名）
                const fileName = file.name || '';
                const templateName = fileName.replace(/\.txt$/i, '') || '导入的模板';
                
                // 检测变量（只检测{{变量}}格式的预设变量）
                const variables = detectVariables(content);
                
                const newTemplate = {
                  id: `template_${Date.now()}`,
                  name: templateName,
                  platform: 'default',
                  model: 'deepseek',
                  contentSeparator: '::--FIELD::--',
                  recordSeparator: '::--RECORD::--',
                  outputStart: '_::~OUTPUT_START::~_',
                  outputEnd: '_::~OUTPUT_END::~_',
                  content: content, // 保持原始内容，不转换格式
                  variables: variables,
                  createdAt: new Date().toISOString().split('T')[0],
                  updatedAt: new Date().toISOString().split('T')[0],
                };
                
                setTemplates(prev => [newTemplate, ...prev]);
                setSelectedTemplateId(newTemplate.id);
                loadTemplate(newTemplate);
                setCurrentPage(1);
                alert('模板导入成功');
              } catch (error) {
                alert('导入失败：' + error.message);
              }
            };
            reader.readAsText(file);
          }
        };
        input.click();
      }
    } catch (error) {
      alert('导入失败: ' + error.message);
    }
  };

  // 保存模板
  const handleSave = () => {
    if (!selectedTemplateId) return;
    if (!formData.name.trim()) {
      alert('请输入模板名称');
      return;
    }

    const updatedTemplate = {
      ...templates.find(t => t.id === selectedTemplateId),
      ...formData,
      variables: detectedVariables,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    setTemplates(prev =>
      prev.map(t => t.id === selectedTemplateId ? updatedTemplate : t)
    );
    alert('模板保存成功');
  };

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 统计卡片 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{templates.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>总模板数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-mint)' }}>
            {detectedVariables.length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>当前变量数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--status-success)' }}>
            {presetVariables.length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>预设变量数</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '20px' }}>
        {/* 左侧：模板列表 */}
        <div className="clay-card" style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>模板列表</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <ClayButton
                variant="primary"
                size="small"
                onClick={handleNewTemplate}
                leftIcon={Plus}
                style={{ flex: 1, minWidth: '80px' }}
              >
                新建
              </ClayButton>
              <ClayButton
                variant="ghost"
                size="small"
                onClick={handleImport}
                leftIcon={Upload}
                style={{ flex: 1, minWidth: '80px' }}
              >
                导入
              </ClayButton>
              <ClayButton
                variant="ghost"
                size="small"
                onClick={handleDelete}
                leftIcon={Trash2}
                style={{ flex: 1, minWidth: '80px' }}
                disabled={!selectedTemplateId}
              >
                删除
              </ClayButton>
            </div>
          </div>

          {/* 模板列表 */}
          <div style={{ marginBottom: '16px', maxHeight: '400px', overflowY: 'auto' }}>
            {filteredTemplates.map(template => (
              <div
                key={template.id}
                onClick={() => handleSelectTemplate(template.id)}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  marginBottom: '8px',
                  backgroundColor: selectedTemplateId === template.id 
                    ? 'rgba(14, 204, 187, 0.1)' 
                    : 'transparent',
                  border: selectedTemplateId === template.id 
                    ? '2px solid var(--accent-mint)' 
                    : '1px solid transparent',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (selectedTemplateId !== template.id) {
                    e.currentTarget.style.backgroundColor = 'var(--canvas-bg)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedTemplateId !== template.id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: selectedTemplateId === template.id ? 600 : 400,
                  color: 'var(--text-primary)'
                }}>
                  {template.name}
                  {selectedTemplateId === template.id && (
                    <span style={{ color: 'var(--accent-mint)', marginLeft: '8px' }}>（已选中）</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 说明信息 */}
          <div className="clay-card" style={{ padding: '16px', background: 'var(--canvas-bg)', fontSize: '13px' }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
              选择或创建提示词模板来配置AI生成内容的参数
            </p>
          </div>

          {/* 分页控件 */}
          {totalPages > 1 && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                第 {currentPage}/{totalPages} 页
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <ClayButton
                  variant="ghost"
                  size="small"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  leftIcon={ChevronLeft}
                />
                <ClayButton
                  variant="ghost"
                  size="small"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  rightIcon={ChevronRight}
                />
              </div>
            </div>
          )}
        </div>

        {/* 右侧：配置编辑区 */}
        <div className="clay-card" style={{ padding: '20px' }}>
          {selectedTemplate ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* 基础配置项 */}
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                    模板名称
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="clay-input"
                    style={{ width: '100%', padding: '10px 12px' }}
                    placeholder="输入模板名称"
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                      模型平台
                    </label>
                    <select
                      value={formData.platform}
                      onChange={(e) => setFormData(prev => ({ ...prev, platform: e.target.value }))}
                      className="clay-select"
                      style={{ width: '100%', padding: '10px 12px' }}
                    >
                      <option value="default">默认-字动动画</option>
                      <option value="other">其他平台</option>
                    </select>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                      模型选择
                    </label>
                    <select
                      value={formData.model}
                      onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                      className="clay-select"
                      style={{ width: '100%', padding: '10px 12px' }}
                    >
                      <option value="deepseek">默认-deepseek-chat</option>
                      <option value="other">其他模型</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 分隔符配置项 */}
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 500, marginBottom: '16px' }}>分隔符配置</h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 500, minWidth: '100px', color: 'var(--text-primary)' }}>
                      内容分隔符：
                    </label>
                    <input
                      type="text"
                      value={formData.contentSeparator}
                      onChange={(e) => setFormData(prev => ({ ...prev, contentSeparator: e.target.value }))}
                      className="clay-input"
                      style={{ flex: 1, padding: '8px 12px', fontSize: '13px' }}
                      title="区分提示词内不同内容块"
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 500, minWidth: '100px', color: 'var(--text-primary)' }}>
                      记录分隔符：
                    </label>
                    <input
                      type="text"
                      value={formData.recordSeparator}
                      onChange={(e) => setFormData(prev => ({ ...prev, recordSeparator: e.target.value }))}
                      className="clay-input"
                      style={{ flex: 1, padding: '8px 12px', fontSize: '13px' }}
                      title="区分提示词内不同记录"
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 500, minWidth: '100px', color: 'var(--text-primary)' }}>
                      输出开始符：
                    </label>
                    <input
                      type="text"
                      value={formData.outputStart}
                      onChange={(e) => setFormData(prev => ({ ...prev, outputStart: e.target.value }))}
                      className="clay-input"
                      style={{ flex: 1, padding: '8px 12px', fontSize: '13px' }}
                      title="区分提示词内开始记录"
                    />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <label style={{ fontSize: '14px', fontWeight: 500, minWidth: '100px', color: 'var(--text-primary)' }}>
                      输出结束符：
                    </label>
                    <input
                      type="text"
                      value={formData.outputEnd}
                      onChange={(e) => setFormData(prev => ({ ...prev, outputEnd: e.target.value }))}
                      className="clay-input"
                      style={{ flex: 1, padding: '8px 12px', fontSize: '13px' }}
                      title="区分提示词结束记录"
                    />
                  </div>
                </div>
              </div>

              {/* 变量状态标签区 */}
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '12px' }}>
                  变量状态（标识模板中引用的变量）
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {presetVariables.map(variable => {
                    const isUsed = detectedVariables.includes(variable);
                    return (
                      <span
                        key={variable}
                        style={{
                          padding: '4px 12px',
                          background: isUsed 
                            ? 'rgba(34, 197, 94, 0.1)' 
                            : 'rgba(0, 0, 0, 0.05)',
                          color: isUsed 
                            ? 'rgb(22, 163, 74)' 
                            : 'var(--text-secondary)',
                          borderRadius: '16px',
                          fontSize: '13px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          border: isUsed 
                            ? '1px solid rgba(34, 197, 94, 0.3)' 
                            : '1px solid transparent',
                        }}
                      >
                        {isUsed && <CheckCircle style={{ width: '14px', height: '14px' }} />}
                        {`{{${variable}}}`}
                      </span>
                    );
                  })}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', margin: 0 }}>
                  绿色标签表示模板中已引用该变量，灰色标签表示未引用
                </p>
              </div>

              {/* 内容编辑区 */}
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                  模板内容
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  className="clay-input"
                  style={{
                    width: '100%',
                    minHeight: '300px',
                    padding: '12px',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                    resize: 'vertical'
                  }}
                  placeholder={`例如：
## 输入信息

*角色: *
{{角色}}

*场景: *
{{场景}}

*标题: *
{{标题}}

*提炼卖点: *
{{提炼卖点}}

*宫格分镜: *
{{宫格分镜}}

*视频分镜: *
{{视频分镜}}`}
                />
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', margin: 0 }}>
                  使用双花括号包裹的变量名会被任务列表对应列的数据替换，格式：{`{{变量名}}`}
                </p>
              </div>

              {/* 操作按钮 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <ClayButton
                  variant="primary"
                  onClick={handleSave}
                  leftIcon={Save}
                >
                  保存模板
                </ClayButton>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <FileText style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
              <div>请选择一个模板或创建新模板</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PromptTemplate;
