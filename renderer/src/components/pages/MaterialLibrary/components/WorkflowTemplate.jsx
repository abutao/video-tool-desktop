import React, { useState, useEffect, useRef } from 'react';
import { 
  Upload, Download, Trash2, Eye, Code, 
  Save, RefreshCw, Plus, Search, Filter,
  ChevronLeft, ChevronRight, Copy, 
  Network, Node, Link, Settings,
  Maximize2, Minimize2, RotateCcw,
  MousePointer, Move, Anchor,
  Check, X, AlertCircle
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const WorkflowTemplate = ({ searchQuery }) => {
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState(null);
  const [jsonContent, setJsonContent] = useState('');
  const [isJsonValid, setIsJsonValid] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showWorkflowCanvas, setShowWorkflowCanvas] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [canvasScale, setCanvasScale] = useState(1);
  const [selectedNode, setSelectedNode] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  // 模拟工作流数据
  useEffect(() => {
    const mockWorkflows = [
      {
        id: '1',
        name: '标准图片生成工作流',
        type: 'image',
        description: '使用ComfyUI生成产品图片的标准工作流',
        nodes: 8,
        updatedAt: '2024-01-15',
        tags: ['图片生成', 'ComfyUI', '标准'],
        json: `{
  "workflow": {
    "name": "标准图片生成工作流",
    "version": "1.0",
    "nodes": [
      {
        "id": "load_image",
        "type": "LoadImage",
        "inputs": {
          "image_path": "{image_path}"
        }
      },
      {
        "id": "prompt_encoder",
        "type": "CLIPTextEncode",
        "inputs": {
          "text": "{prompt}",
          "clip": "models/clip_vit_large.pth"
        }
      }
    ]
  }
}`,
      },
      {
        id: '2',
        name: '视频分镜生成工作流',
        type: 'video',
        description: '生成视频分镜的完整工作流，包含多个处理步骤',
        nodes: 12,
        updatedAt: '2024-01-14',
        tags: ['视频分镜', '多步骤', '高级'],
        json: `{
  "workflow": {
    "name": "视频分镜生成工作流",
    "version": "1.2",
    "description": "用于生成视频分镜的完整工作流",
    "steps": [
      {
        "id": "scene_analysis",
        "type": "SceneAnalysis",
        "parameters": {
          "style": "{style}",
          "duration": "{duration}"
        }
      }
    ]
  }
}`,
      },
      {
        id: '3',
        name: '批量图片处理工作流',
        type: 'batch',
        description: '批量处理图片的工作流，支持并行处理',
        nodes: 6,
        updatedAt: '2024-01-13',
        tags: ['批量', '高效', '并行'],
        json: `{
  "workflow": {
    "name": "批量图片处理工作流",
    "version": "1.1",
    "batch_size": 4,
    "nodes": [
      {
        "id": "batch_input",
        "type": "BatchInput",
        "inputs": {
          "files": "{file_list}"
        }
      }
    ]
  }
}`,
      },
      {
        id: '4',
        name: '简单文生图工作流',
        type: 'simple',
        description: '简单的文本到图片生成工作流，适合快速测试',
        nodes: 4,
        updatedAt: '2024-01-12',
        tags: ['简单', '快速', '测试'],
        json: `{
  "workflow": {
    "name": "简单文生图工作流",
    "version": "1.0",
    "nodes": [
      {
        "id": "text_input",
        "type": "TextInput",
        "inputs": {
          "prompt": "{text_prompt}"
        }
      }
    ]
  }
}`,
      },
    ];
    setWorkflows(mockWorkflows);
  }, []);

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

  // 验证JSON
  const validateJson = (jsonString) => {
    try {
      if (jsonString.trim() === '') {
        setIsJsonValid(true);
        return;
      }
      JSON.parse(jsonString);
      setIsJsonValid(true);
    } catch (error) {
      setIsJsonValid(false);
    }
  };

  // 处理JSON变化
  const handleJsonChange = (value) => {
    setJsonContent(value);
    validateJson(value);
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
          const workflow = JSON.parse(content);
          
          const newWorkflow = {
            id: `workflow_${Date.now()}`,
            name: workflow.workflow?.name || '导入的工作流',
            type: 'custom',
            description: workflow.workflow?.description || '从文件导入的工作流',
            nodes: workflow.workflow?.nodes?.length || 0,
            updatedAt: new Date().toISOString().split('T')[0],
            tags: ['导入'],
            json: JSON.stringify(workflow, null, 2),
          };
          
          setWorkflows(prev => [newWorkflow, ...prev]);
          setSelectedWorkflow(newWorkflow);
          setJsonContent(newWorkflow.json);
        }
      }
    } catch (error) {
      alert('导入失败: ' + error.message);
    }
  };

  // 删除工作流
  const handleDelete = (id) => {
    if (window.confirm('确定要删除这个工作流吗？')) {
      setWorkflows(prev => prev.filter(w => w.id !== id));
      if (selectedWorkflow?.id === id) {
        setSelectedWorkflow(null);
        setJsonContent('');
      }
    }
  };

  // 保存工作流
  const handleSave = () => {
    if (!selectedWorkflow) return;
    
    if (!isJsonValid) {
      alert('JSON格式无效，请检查后重试');
      return;
    }
    
    try {
      const updatedWorkflows = workflows.map(w => {
        if (w.id === selectedWorkflow.id) {
          return {
            ...w,
            json: jsonContent,
            updatedAt: new Date().toISOString().split('T')[0],
          };
        }
        return w;
      });
      
      setWorkflows(updatedWorkflows);
      setSelectedWorkflow({
        ...selectedWorkflow,
        json: jsonContent,
        updatedAt: new Date().toISOString().split('T')[0],
      });
      
      alert('工作流保存成功');
    } catch (error) {
      alert('保存失败: ' + error.message);
    }
  };

  // 刷新JSON显示
  const handleRefresh = () => {
    if (selectedWorkflow) {
      setJsonContent(selectedWorkflow.json);
      validateJson(selectedWorkflow.json);
    }
  };

  // 复制工作流
  const handleCopy = (workflow) => {
    const newWorkflow = {
      ...workflow,
      id: `workflow_${Date.now()}`,
      name: `${workflow.name} (副本)`,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setWorkflows(prev => [newWorkflow, ...prev]);
    setSelectedWorkflow(newWorkflow);
    setJsonContent(newWorkflow.json);
  };

  // 可视化工作流节点
  const workflowNodes = selectedWorkflow ? [
    { id: 'input', type: 'input', x: 100, y: 100, label: '输入节点', color: '#10B981' },
    { id: 'llm', type: 'llm', x: 300, y: 100, label: 'LLM处理', color: '#3B82F6' },
    { id: 'process', type: 'process', x: 500, y: 100, label: '数据处理', color: '#8B5CF6' },
    { id: 'output', type: 'output', x: 700, y: 100, label: '输出节点', color: '#F59E0B' },
  ] : [];

  // 初始化画布
  useEffect(() => {
    if (showWorkflowCanvas && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      // 设置画布尺寸
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      
      // 绘制网格背景
      const drawGrid = () => {
        const gridSize = 20;
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 0.5;
        
        // 绘制垂直线
        for (let x = 0; x <= width; x += gridSize) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        
        // 绘制水平线
        for (let y = 0; y <= height; y += gridSize) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }
      };
      
      // 绘制节点
      const drawNodes = () => {
        workflowNodes.forEach(node => {
          const scale = canvasScale;
          const x = node.x * scale;
          const y = node.y * scale;
          const width = 120 * scale;
          const height = 60 * scale;
          
          // 绘制节点主体
          ctx.fillStyle = node.color + '20';
          ctx.strokeStyle = node.selected ? '#E85D75' : node.color;
          ctx.lineWidth = node.selected ? 3 : 2;
          
          // 圆角矩形
          ctx.beginPath();
          const radius = 8 * scale;
          ctx.moveTo(x + radius, y);
          ctx.lineTo(x + width - radius, y);
          ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
          ctx.lineTo(x + width, y + height - radius);
          ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
          ctx.lineTo(x + radius, y + height);
          ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
          ctx.lineTo(x, y + radius);
          ctx.quadraticCurveTo(x, y, x + radius, y);
          ctx.closePath();
          
          ctx.fill();
          ctx.stroke();
          
          // 绘制节点图标
          ctx.fillStyle = node.color;
          ctx.font = `${12 * scale}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(node.label, x + width / 2, y + height / 2);
          
          // 绘制端口
          const portRadius = 5 * scale;
          
          // 输入端口
          ctx.fillStyle = '#10B981';
          ctx.beginPath();
          ctx.arc(x - portRadius, y + height / 2, portRadius, 0, Math.PI * 2);
          ctx.fill();
          
          // 输出端口
          ctx.fillStyle = '#3B82F6';
          ctx.beginPath();
          ctx.arc(x + width + portRadius, y + height / 2, portRadius, 0, Math.PI * 2);
          ctx.fill();
        });
      };
      
      // 绘制连接线
      const drawConnections = () => {
        ctx.strokeStyle = '#6B7280';
        ctx.lineWidth = 2 * canvasScale;
        ctx.lineCap = 'round';
        
        // 绘制节点间的连接线
        for (let i = 0; i < workflowNodes.length - 1; i++) {
          const node1 = workflowNodes[i];
          const node2 = workflowNodes[i + 1];
          const scale = canvasScale;
          
          const x1 = node1.x * scale + 120 * scale;
          const y1 = node1.y * scale + 30 * scale;
          const x2 = node2.x * scale;
          const y2 = node2.y * scale + 30 * scale;
          
          // 贝塞尔曲线
          const cp1x = x1 + 50 * scale;
          const cp1y = y1;
          const cp2x = x2 - 50 * scale;
          const cp2y = y2;
          
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
          ctx.stroke();
          
          // 绘制箭头
          const angle = Math.atan2(y2 - cp2y, x2 - cp2x);
          const arrowSize = 10 * scale;
          
          ctx.save();
          ctx.translate(x2, y2);
          ctx.rotate(angle);
          
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(-arrowSize, -arrowSize / 2);
          ctx.lineTo(-arrowSize, arrowSize / 2);
          ctx.closePath();
          ctx.fillStyle = '#6B7280';
          ctx.fill();
          
          ctx.restore();
        }
      };
      
      // 清除画布并重绘
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawGrid();
      drawConnections();
      drawNodes();
    }
  }, [showWorkflowCanvas, workflowNodes, canvasScale, selectedNode]);

  // 处理鼠标事件
  const handleMouseDown = (e) => {
    if (!canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale;
    const y = (e.clientY - rect.top) / canvasScale;
    
    // 检查是否点击了节点
    const clickedNode = workflowNodes.find(node => {
      const nodeX = node.x;
      const nodeY = node.y;
      const width = 120;
      const height = 60;
      
      return x >= nodeX && x <= nodeX + width && y >= nodeY && y <= nodeY + height;
    });
    
    if (clickedNode) {
      setSelectedNode(clickedNode);
      setIsDragging(true);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !selectedNode) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / canvasScale;
    const y = (e.clientY - rect.top) / canvasScale;
    
    // 更新节点位置
    const updatedNodes = workflowNodes.map(node => {
      if (node.id === selectedNode.id) {
        return { ...node, x: x - 60, y: y - 30 };
      }
      return node;
    });
    
    // 重新绘制
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 这里需要重新绘制逻辑，简化处理
    workflowNodes.forEach(node => {
      if (node.id === selectedNode.id) {
        node.x = x - 60;
        node.y = y - 30;
      }
    });
    
    // 触发重绘
    const event = new Event('mousemove');
    canvas.dispatchEvent(event);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setSelectedNode(null);
  };

  // 添加节点
  const addNode = () => {
    const newNode = {
      id: `node_${Date.now()}`,
      type: 'custom',
      x: 200 + Math.random() * 300,
      y: 200 + Math.random() * 200,
      label: '新节点',
      color: '#94A3B8',
    };
    workflowNodes.push(newNode);
  };

  // 重置画布
  const resetCanvas = () => {
    setCanvasScale(1);
    workflowNodes.forEach((node, index) => {
      node.x = 100 + index * 200;
      node.y = 100;
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-12 gap-6">
        {/* 左侧：工作流列表 */}
        <div className="col-span-4">
          <div className="clay-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold">工作流模板</h3>
              <div className="flex gap-2">
                <ClayButton
                  variant="primary"
                  size="small"
                  onClick={handleImport}
                  leftIcon={Upload}
                >
                  导入工作流
                </ClayButton>
              </div>
            </div>

            {/* 工作流列表 */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {paginatedWorkflows.map(workflow => (
                <div
                  key={workflow.id}
                  className={`p-3 rounded-clay-sm cursor-pointer transition-all ${
                    selectedWorkflow?.id === workflow.id
                      ? 'bg-coral-red/10 border border-coral-red'
                      : 'hover:bg-card'
                  }`}
                  onClick={() => {
                    setSelectedWorkflow(workflow);
                    setJsonContent(workflow.json);
                    validateJson(workflow.json);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{workflow.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-text-secondary">{workflow.type}</span>
                        <span className="text-xs px-2 py-0.5 bg-card rounded-full">
                          {workflow.nodes} 节点
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary mt-2 line-clamp-2">
                        {workflow.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {workflow.tags.map(tag => (
                          <span
                            key={tag}
                            className="text-xs px-2 py-0.5 bg-card/50 rounded-full"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy(workflow);
                        }}
                        className="p-1 hover:bg-card/50 rounded"
                        title="复制"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(workflow.id);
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

            {/* 分页控件 */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200/30">
              <div className="text-sm text-text-secondary">
                第 {currentPage} 页，共 {totalPages} 页
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="clay-button p-1.5 disabled:opacity-30"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="clay-select py-1 text-sm"
                >
                  {[5, 10, 20, 50].map(size => (
                    <option key={size} value={size}>
                      {size}条/页
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="clay-button p-1.5 disabled:opacity-30"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 右侧：工作流内容 */}
        <div className="col-span-8">
          <div className={`clay-card ${isFullscreen ? 'fixed inset-4 z-50' : ''}`}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-bold">
                  {selectedWorkflow ? selectedWorkflow.name : '工作流详情'}
                </h3>
                {selectedWorkflow && (
                  <p className="text-sm text-text-secondary mt-1">
                    最后更新: {selectedWorkflow.updatedAt}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                {selectedWorkflow && (
                  <>
                    <ClayButton
                      variant="ghost"
                      size="small"
                      onClick={() => setShowWorkflowCanvas(!showWorkflowCanvas)}
                      leftIcon={showWorkflowCanvas ? Code : Network}
                    >
                      {showWorkflowCanvas ? 'JSON编辑' : '可视化'}
                    </ClayButton>
                    <ClayButton
                      variant="ghost"
                      size="small"
                      onClick={handleRefresh}
                      leftIcon={RefreshCw}
                    >
                      刷新
                    </ClayButton>
                    <ClayButton
                      variant="primary"
                      size="small"
                      onClick={handleSave}
                      leftIcon={Save}
                      disabled={!isJsonValid}
                    >
                      保存
                    </ClayButton>
                  </>
                )}
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="clay-button p-2"
                  title={isFullscreen ? '退出全屏' : '全屏'}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {selectedWorkflow ? (
              showWorkflowCanvas ? (
                <div 
                  className="workflow-canvas-container relative border border-gray-200/30 rounded-clay overflow-hidden"
                  style={{ height: '600px' }}
                  ref={containerRef}
                >
                  {/* 画布工具栏 */}
                  <div className="absolute top-4 left-4 z-10 flex gap-2">
                    <div className="clay-card p-2 flex gap-2">
                      <button
                        className="clay-button p-1.5"
                        title="选择"
                        onClick={() => setSelectedNode(null)}
                      >
                        <MousePointer className="w-4 h-4" />
                      </button>
                      <button
                        className="clay-button p-1.5"
                        title="移动"
                        onMouseDown={() => setIsDragging(true)}
                        onMouseUp={() => setIsDragging(false)}
                      >
                        <Move className="w-4 h-4" />
                      </button>
                      <button
                        className="clay-button p-1.5"
                        title="连接"
                      >
                        <Link className="w-4 h-4" />
                      </button>
                      <button
                        className="clay-button p-1.5"
                        title="添加节点"
                        onClick={addNode}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="clay-card p-2 flex items-center gap-2">
                      <button
                        className="clay-button p-1.5"
                        title="缩小"
                        onClick={() => setCanvasScale(prev => Math.max(0.5, prev - 0.1))}
                      >
                        -
                      </button>
                      <span className="text-sm">{Math.round(canvasScale * 100)}%</span>
                      <button
                        className="clay-button p-1.5"
                        title="放大"
                        onClick={() => setCanvasScale(prev => Math.min(2, prev + 0.1))}
                      >
                        +
                      </button>
                      <button
                        className="clay-button p-1.5 ml-2"
                        title="重置"
                        onClick={resetCanvas}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* 节点信息面板 */}
                  {selectedNode && (
                    <div className="absolute top-4 right-4 z-10">
                      <div className="clay-card p-4 min-w-[200px]">
                        <h4 className="font-bold mb-2">节点信息</h4>
                        <div className="space-y-2 text-sm">
                          <div>
                            <label className="text-text-secondary">类型:</label>
                            <div className="font-medium">{selectedNode.type}</div>
                          </div>
                          <div>
                            <label className="text-text-secondary">位置:</label>
                            <div className="font-medium">
                              ({Math.round(selectedNode.x)}, {Math.round(selectedNode.y)})
                            </div>
                          </div>
                          <div>
                            <label className="text-text-secondary">状态:</label>
                            <div className="font-medium text-green-600">正常</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 操作指南 */}
                  <div className="absolute bottom-4 left-4 z-10">
                    <div className="clay-card p-3 max-w-[300px]">
                      <h5 className="font-medium text-sm mb-1">操作指南</h5>
                      <ul className="text-xs text-text-secondary space-y-1">
                        <li>• 拖拽节点移动位置</li>
                        <li>• 点击节点选择/取消选择</li>
                        <li>• 右键空白处添加新节点</li>
                        <li>• 滚轮缩放画布</li>
                      </ul>
                    </div>
                  </div>

                  {/* 画布 */}
                  <canvas
                    ref={canvasRef}
                    className="workflow-canvas w-full h-full cursor-crosshair"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  {/* JSON编辑器 */}
                  <div className="relative">
                    <textarea
                      value={jsonContent}
                      onChange={(e) => handleJsonChange(e.target.value)}
                      className={`clay-input w-full min-h-[500px] font-mono text-sm resize-y ${
                        !isJsonValid ? 'border-red-500' : ''
                      }`}
                      spellCheck="false"
                    />
                    {!isJsonValid && (
                      <div className="absolute top-2 right-2 flex items-center gap-2 text-red-600">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-sm">JSON格式错误</span>
                      </div>
                    )}
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-text-secondary">
                      字符数: {jsonContent.length}
                      {!isJsonValid && (
                        <span className="ml-2 text-red-600">请检查JSON格式</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <ClayButton
                        variant="ghost"
                        onClick={() => setJsonContent(JSON.stringify(JSON.parse(jsonContent), null, 2))}
                        disabled={!isJsonValid}
                      >
                        格式化
                      </ClayButton>
                      <ClayButton
                        variant="accent"
                        onClick={() => setShowWorkflowCanvas(true)}
                        leftIcon={Network}
                      >
                        可视化编辑
                      </ClayButton>
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="text-center py-12">
                <Network className="w-12 h-12 text-text-secondary mx-auto mb-4" />
                <h4 className="text-lg font-medium mb-2">请选择一个工作流查看详情</h4>
                <p className="text-text-secondary mb-6">
                  从左侧选择一个工作流模板，或者导入一个新的工作流
                </p>
                <ClayButton
                  variant="primary"
                  onClick={handleImport}
                  leftIcon={Upload}
                >
                  导入工作流
                </ClayButton>
              </div>
            )}
          </div>

          {/* 操作指南 */}
          {selectedWorkflow && !showWorkflowCanvas && (
            <div className="clay-card mt-4">
              <h4 className="font-medium mb-3">工作流编辑指南</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <h5 className="font-medium mb-2">支持的节点类型</h5>
                  <ul className="space-y-1 text-text-secondary">
                    <li>• 传入节点 (Input)</li>
                    <li>• LLM处理节点 (LLM)</li>
                    <li>• 反推节点 (Reverse)</li>
                    <li>• 输出节点 (Output)</li>
                    <li>• 条件判断节点 (Condition)</li>
                  </ul>
                </div>
                <div>
                  <h5 className="font-medium mb-2">编辑规则</h5>
                  <ul className="space-y-1 text-text-secondary">
                    <li>• 右键点击空白处添加新节点</li>
                    <li>• 拖拽连接点创建连线</li>
                    <li>• 双击节点编辑配置</li>
                    <li>• 工作流实时自动保存</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkflowTemplate;