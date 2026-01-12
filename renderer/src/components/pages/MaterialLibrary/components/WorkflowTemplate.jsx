import React, { useState, useEffect } from 'react';
import { 
  Save, Trash2, Plus, Upload,
  ChevronLeft, ChevronRight, Package, Network
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';
import '../MaterialLibrary.css';

const WorkflowTemplate = ({ searchQuery }) => {
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    content: '',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // 初始化工作流数据
  useEffect(() => {
    const mockWorkflows = [
      {
        id: '1',
        name: '语言模型流',
        description: '使用LLM处理文案的标准工作流',
        content: JSON.stringify({
          workflow: {
            name: '语言模型流',
            version: '1.0',
            nodes: [
              {
                id: '1',
                type: 'input',
                label: '输入文案',
                value: '天下合久必分',
              },
              {
                id: '2',
                type: 'llm',
                label: 'LLM处理',
                parameters: {
                  story: '故事情节',
                  role: '角色信息',
                  matchRole: '匹配角色',
                  reverseRole: '反推角色',
                  novel: '小说原文',
                  tweet: '推文文案',
                  template: '模板名',
                },
              },
              {
                id: '3',
                type: 'output',
                label: '文案输出',
                content: '文案内容',
              },
            ],
            edges: [
              { source: '1', target: '2' },
              { source: '2', target: '3' },
            ],
          },
        }, null, 2),
        updatedAt: '2024-01-15',
      },
      {
        id: '2',
        name: '图片反推流',
        description: '从图片反推提示词的工作流',
        content: JSON.stringify({
          workflow: {
            name: '图片反推流',
            version: '1.0',
            nodes: [
              {
                id: '1',
                type: 'input',
                label: '输入图片',
              },
              {
                id: '2',
                type: 'reverse',
                label: '图片反推',
              },
              {
                id: '3',
                type: 'output',
                label: '提示词输出',
              },
            ],
            edges: [
              { source: '1', target: '2' },
              { source: '2', target: '3' },
            ],
          },
        }, null, 2),
        updatedAt: '2024-01-14',
      },
    ];
    setWorkflows(mockWorkflows);
    if (mockWorkflows.length > 0) {
      setSelectedWorkflowId(mockWorkflows[0].id);
      loadWorkflow(mockWorkflows[0]);
    }
  }, []);

  // 加载工作流数据
  const loadWorkflow = (workflow) => {
    setFormData({
      name: workflow.name,
      content: workflow.content || '',
    });
  };

  // 过滤工作流
  const filteredWorkflows = workflows.filter(workflow => {
    if (searchQuery && !workflow.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  // 分页计算
  const totalPages = Math.ceil(filteredWorkflows.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedWorkflows = filteredWorkflows.slice(startIndex, startIndex + pageSize);

  // 处理分页
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 选择工作流
  const handleSelectWorkflow = (workflowId) => {
    setSelectedWorkflowId(workflowId);
    const workflow = workflows.find(w => w.id === workflowId);
    if (workflow) {
      loadWorkflow(workflow);
    }
  };

  // 新建工作流
  const handleNewWorkflow = () => {
    const newWorkflow = {
      id: `workflow_${Date.now()}`,
      name: '新工作流',
      description: '新建的工作流模板',
      content: JSON.stringify({
        workflow: {
          name: '新工作流',
          version: '1.0',
          nodes: [],
          edges: [],
        },
      }, null, 2),
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setWorkflows(prev => [newWorkflow, ...prev]);
    setSelectedWorkflowId(newWorkflow.id);
    loadWorkflow(newWorkflow);
    setCurrentPage(1);
  };

  // 删除工作流
  const handleDelete = () => {
    if (!selectedWorkflowId) return;
    if (window.confirm('确定要删除这个工作流吗？')) {
      setWorkflows(prev => prev.filter(w => w.id !== selectedWorkflowId));
      if (workflows.length > 1) {
        const remainingWorkflows = workflows.filter(w => w.id !== selectedWorkflowId);
        if (remainingWorkflows.length > 0) {
          setSelectedWorkflowId(remainingWorkflows[0].id);
          loadWorkflow(remainingWorkflows[0]);
        } else {
          setSelectedWorkflowId(null);
        }
      } else {
        setSelectedWorkflowId(null);
      }
    }
  };

  // 处理导入的工作流数据，支持多种格式
  const processImportedWorkflow = (workflowData, fileName = '') => {
    let processedData;
    let workflowName;
    let description;

    // 检查是否是标准格式（有workflow字段）
    if (workflowData && typeof workflowData === 'object' && workflowData.workflow) {
      processedData = workflowData;
      workflowName = workflowData.workflow.name || fileName.replace('.json', '') || '导入的工作流';
      description = workflowData.workflow.description || '从文件导入的工作流';
    } else if (workflowData && typeof workflowData === 'object') {
      // ComfyUI格式：直接是节点对象的集合
      // 检查是否是ComfyUI格式（对象的所有值都是节点对象，有class_type字段）
      const values = Object.values(workflowData);
      const isComfyUIFormat = values.length > 0 && values.some(
        node => node && typeof node === 'object' && node.class_type
      );

      if (isComfyUIFormat) {
        // 转换为标准格式
        processedData = {
          workflow: {
            name: fileName.replace('.json', '') || '导入的工作流',
            version: '1.0',
            format: 'comfyui',
            nodes: Object.entries(workflowData).map(([id, node]) => ({
              id: id,
              class_type: node.class_type,
              inputs: node.inputs,
              _meta: node._meta,
            })),
            edges: [], // ComfyUI格式中没有显式的edges，需要从inputs中解析
          },
        };
        workflowName = fileName.replace('.json', '') || '导入的工作流';
        description = '从ComfyUI导入的工作流';
      } else {
        // 其他格式，尝试直接使用
        processedData = {
          workflow: {
            name: fileName.replace('.json', '') || '导入的工作流',
            version: '1.0',
            data: workflowData,
          },
        };
        workflowName = fileName.replace('.json', '') || '导入的工作流';
        description = '从文件导入的工作流';
      }
    } else {
      // 无效格式
      throw new Error('无效的工作流格式');
    }

    return {
      processedData,
      workflowName,
      description,
    };
  };

  // 导入工作流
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
          const workflowData = JSON.parse(content);
          
          // 提取文件名
          const fileName = filePath.split(/[/\\]/).pop() || '';
          
          // 处理导入的工作流数据
          const { processedData, workflowName, description } = processImportedWorkflow(workflowData, fileName);
          
          const newWorkflow = {
            id: `workflow_${Date.now()}`,
            name: workflowName,
            description: description,
            content: JSON.stringify(processedData, null, 2),
            updatedAt: new Date().toISOString().split('T')[0],
          };
          
          setWorkflows(prev => [newWorkflow, ...prev]);
          setSelectedWorkflowId(newWorkflow.id);
          loadWorkflow(newWorkflow);
          setCurrentPage(1);
          alert('工作流导入成功');
        }
      } else {
        // 浏览器环境下的文件选择
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              try {
                const content = event.target.result;
                const workflowData = JSON.parse(content);
                
                // 提取文件名
                const fileName = file.name || '';
                
                // 处理导入的工作流数据
                const { processedData, workflowName, description } = processImportedWorkflow(workflowData, fileName);
                
                const newWorkflow = {
                  id: `workflow_${Date.now()}`,
                  name: workflowName,
                  description: description,
                  content: JSON.stringify(processedData, null, 2),
                  updatedAt: new Date().toISOString().split('T')[0],
                };
                
                setWorkflows(prev => [newWorkflow, ...prev]);
                setSelectedWorkflowId(newWorkflow.id);
                loadWorkflow(newWorkflow);
                setCurrentPage(1);
                alert('工作流导入成功');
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

  // 保存工作流
  const handleSave = () => {
    if (!selectedWorkflowId) return;
    if (!formData.name.trim()) {
      alert('请输入工作流名称');
      return;
    }

    // 验证JSON格式
    try {
      if (formData.content.trim()) {
        JSON.parse(formData.content);
      }
    } catch (error) {
      alert('工作流内容JSON格式无效，请检查后重试');
      return;
    }

    const updatedWorkflow = {
      ...workflows.find(w => w.id === selectedWorkflowId),
      name: formData.name,
      content: formData.content,
      updatedAt: new Date().toISOString().split('T')[0],
    };

    setWorkflows(prev =>
      prev.map(w => w.id === selectedWorkflowId ? updatedWorkflow : w)
    );
    alert('工作流保存成功');
  };

  const selectedWorkflow = workflows.find(w => w.id === selectedWorkflowId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 统计卡片 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{workflows.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>总工作流数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-mint)' }}>
            {(() => {
              if (!selectedWorkflow || !selectedWorkflow.content) return 0;
              try {
                const parsed = JSON.parse(selectedWorkflow.content);
                return parsed.workflow?.nodes?.length || 0;
              } catch {
                return 0;
              }
            })()}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>当前节点数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--status-success)' }}>
            {(() => {
              if (!selectedWorkflow || !selectedWorkflow.content) return 0;
              try {
                const parsed = JSON.parse(selectedWorkflow.content);
                return parsed.workflow?.edges?.length || 0;
              } catch {
                return 0;
              }
            })()}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>当前连接数</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 3fr', gap: '20px' }}>
        {/* 左侧：工作流列表 */}
        <div className="clay-card" style={{ padding: '20px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>模板列表</h3>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <ClayButton
                variant="primary"
                size="small"
                onClick={handleNewWorkflow}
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
                disabled={!selectedWorkflowId}
              >
                删除
              </ClayButton>
            </div>
          </div>

          {/* 工作流列表 */}
          <div style={{ marginBottom: '16px', maxHeight: '400px', overflowY: 'auto' }}>
            {filteredWorkflows.map(workflow => (
              <div
                key={workflow.id}
                onClick={() => handleSelectWorkflow(workflow.id)}
                style={{
                  padding: '12px',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  marginBottom: '8px',
                  backgroundColor: selectedWorkflowId === workflow.id 
                    ? 'rgba(14, 204, 187, 0.1)' 
                    : 'transparent',
                  border: selectedWorkflowId === workflow.id 
                    ? '2px solid var(--accent-mint)' 
                    : '1px solid transparent',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  if (selectedWorkflowId !== workflow.id) {
                    e.currentTarget.style.backgroundColor = 'var(--canvas-bg)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedWorkflowId !== workflow.id) {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }
                }}
              >
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: selectedWorkflowId === workflow.id ? 600 : 400,
                  color: 'var(--text-primary)'
                }}>
                  {workflow.name}
                  {selectedWorkflowId === workflow.id && (
                    <span style={{ color: 'var(--accent-mint)', marginLeft: '8px' }}>（已选中）</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* 说明信息 */}
          <div className="clay-card" style={{ padding: '16px', background: 'var(--canvas-bg)', fontSize: '13px' }}>
            <p style={{ color: 'var(--text-secondary)', margin: 0, lineHeight: '1.6' }}>
              选择或创建工作流模板来配置工作流参数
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

        {/* 右侧：工作流内容编辑区 */}
        <div className="clay-card" style={{ padding: '20px' }}>
          {selectedWorkflow ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* 基础配置项 */}
              <div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                    工作流名称
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="clay-input"
                    style={{ width: '100%', padding: '10px 12px' }}
                    placeholder="输入工作流名称"
                  />
                </div>
              </div>

              {/* 工作流内容编辑区 */}
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px' }}>
                  工作流内容
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  className="clay-input"
                  style={{
                    width: '100%',
                    minHeight: '400px',
                    padding: '12px',
                    fontFamily: 'monospace',
                    fontSize: '13px',
                    resize: 'vertical'
                  }}
                  placeholder={`例如：
{
  "workflow": {
    "name": "工作流名称",
    "version": "1.0",
    "nodes": [
      {
        "id": "1",
        "type": "input",
        "label": "输入节点"
      }
    ],
    "edges": []
  }
}`}
                />
                <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '8px', margin: 0 }}>
                  工作流内容为JSON格式，请确保格式正确
                </p>
              </div>

              {/* 操作按钮 */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <ClayButton
                  variant="primary"
                  onClick={handleSave}
                  leftIcon={Save}
                >
                  保存工作流
                </ClayButton>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
              <Network style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
              <div>请选择一个工作流或创建新工作流</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkflowTemplate;
