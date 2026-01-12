import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Grid, List, 
  Map, Image, Tag, MoreVertical,
  Edit, Copy, Trash2, Eye, Star
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

const SceneTemplate = ({ searchQuery }) => {
  const [scenes, setScenes] = useState([]);
  const [selectedScene, setSelectedScene] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [filters, setFilters] = useState({
    type: 'all',
    lighting: 'all',
  });

  // 模拟场景数据
  useEffect(() => {
    const mockScenes = [
      {
        id: '1',
        name: '现代客厅',
        type: 'indoor',
        lighting: 'daylight',
        description: '现代简约风格的客厅，宽敞明亮',
        tags: ['室内', '现代', '简约'],
        color: '#FF6B6B',
        imageUrl: null,
      },
      {
        id: '2',
        name: '海滩日落',
        type: 'outdoor',
        lighting: 'sunset',
        description: '浪漫的海滩日落场景，金色阳光',
        tags: ['户外', '自然', '浪漫'],
        color: '#FFA726',
        imageUrl: null,
      },
      {
        id: '3',
        name: '办公室',
        type: 'indoor',
        lighting: 'artificial',
        description: '现代办公室环境，专业氛围',
        tags: ['商务', '专业', '办公'],
        color: '#42A5F5',
        imageUrl: null,
      },
      {
        id: '4',
        name: '森林小径',
        type: 'outdoor',
        lighting: 'daylight',
        description: '静谧的森林小径，自然清新',
        tags: ['自然', '森林', '户外'],
        color: '#66BB6A',
        imageUrl: null,
      },
      {
        id: '5',
        name: '咖啡厅',
        type: 'indoor',
        lighting: 'warm',
        description: '温馨的咖啡厅，休闲舒适',
        tags: ['休闲', '温馨', '社交'],
        color: '#8D6E63',
        imageUrl: null,
      },
      {
        id: '6',
        name: '城市夜景',
        type: 'outdoor',
        lighting: 'night',
        description: '繁华的城市夜景，灯火辉煌',
        tags: ['城市', '夜景', '现代'],
        color: '#5C6BC0',
        imageUrl: null,
      },
      {
        id: '7',
        name: '健身房',
        type: 'indoor',
        lighting: 'bright',
        description: '现代化的健身房，充满活力',
        tags: ['运动', '健康', '现代'],
        color: '#EC407A',
        imageUrl: null,
      },
      {
        id: '8',
        name: '山顶日出',
        type: 'outdoor',
        lighting: 'sunrise',
        description: '壮丽的山顶日出，云海翻腾',
        tags: ['自然', '壮观', '户外'],
        color: '#FF7043',
        imageUrl: null,
      },
    ];
    setScenes(mockScenes);
  }, []);

  // 过滤场景
  const filteredScenes = scenes.filter(scene => {
    // 搜索过滤
    if (searchQuery && !scene.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // 类型过滤
    if (filters.type !== 'all' && scene.type !== filters.type) {
      return false;
    }
    // 光线过滤
    if (filters.lighting !== 'all' && scene.lighting !== filters.lighting) {
      return false;
    }
    return true;
  });

  // 分页计算
  const totalPages = Math.ceil(filteredScenes.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedScenes = filteredScenes.slice(startIndex, startIndex + pageSize);

  // 处理分页
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 添加新场景
  const handleAddScene = () => {
    const newScene = {
      id: `scene_${Date.now()}`,
      name: '新场景',
      type: 'indoor',
      lighting: 'daylight',
      description: '新的场景描述',
      tags: ['新场景'],
      color: '#E85D75',
      imageUrl: null,
    };
    setScenes(prev => [newScene, ...prev]);
    setSelectedScene(newScene);
  };

  // 删除场景
  const handleDeleteScene = (id, e) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个场景吗？')) {
      setScenes(prev => prev.filter(scene => scene.id !== id));
      if (selectedScene?.id === id) {
        setSelectedScene(null);
      }
    }
  };

  // 渲染场景卡片
  const SceneCard = ({ scene }) => (
    <div
      className={`scene-card clay-card p-4 cursor-pointer transition-all ${
        selectedScene?.id === scene.id ? 'selected' : ''
      }`}
      onClick={() => setSelectedScene(scene)}
    >
      <div className="relative">
        {/* 场景缩略图 */}
        <div
          className="w-full h-40 rounded-clay-sm mb-4 flex items-center justify-center"
          style={{ backgroundColor: scene.color }}
        >
          {scene.imageUrl ? (
            <img
              src={scene.imageUrl}
              alt={scene.name}
              className="w-full h-full object-cover rounded-clay-sm"
            />
          ) : (
            <Map className="w-12 h-12 text-white/70" />
          )}
        </div>
        
        {/* 场景信息 */}
        <div>
          <div className="flex items-start justify-between mb-2">
            <h4 className="font-bold text-lg">{scene.name}</h4>
            <button
              onClick={(e) => handleDeleteScene(scene.id, e)}
              className="p-1 hover:bg-card/50 rounded text-red-500"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          <p className="text-sm text-text-secondary line-clamp-2 mb-3">
            {scene.description}
          </p>
          
          {/* 标签 */}
          <div className="flex flex-wrap gap-1">
            <span className="text-xs px-2 py-1 bg-card rounded-full">
              {scene.type === 'indoor' ? '室内' : '户外'}
            </span>
            <span className="text-xs px-2 py-1 bg-card rounded-full">
              {scene.lighting}
            </span>
            {scene.tags.slice(0, 2).map(tag => (
              <span
                key={tag}
                className="text-xs px-2 py-1 bg-card/50 rounded-full"
              >
                {tag}
              </span>
            ))}
            {scene.tags.length > 2 && (
              <span className="text-xs px-2 py-1 bg-card/50 rounded-full">
                +{scene.tags.length - 2}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // 渲染场景列表
  const SceneList = ({ scene }) => (
    <div
      className={`flex items-center p-3 border-b border-gray-200/30 hover:bg-card/50 cursor-pointer ${
        selectedScene?.id === scene.id ? 'bg-coral-red/10' : ''
      }`}
      onClick={() => setSelectedScene(scene)}
    >
      <div
        className="w-12 h-12 rounded-clay-sm flex items-center justify-center mr-4"
        style={{ backgroundColor: scene.color }}
      >
        <Map className="w-6 h-6 text-white" />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className="font-medium">{scene.name}</span>
          <span className="text-xs px-2 py-0.5 bg-card rounded-full">
            {scene.type === 'indoor' ? '室内' : '户外'}
          </span>
          <span className="text-xs px-2 py-0.5 bg-card rounded-full">
            {scene.lighting}
          </span>
        </div>
        <p className="text-sm text-text-secondary mt-1 line-clamp-1">
          {scene.description}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // 复制场景
          }}
          className="p-1 hover:bg-card/50 rounded"
          title="复制"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => handleDeleteScene(scene.id, e)}
          className="p-1 hover:bg-card/50 rounded text-red-500"
          title="删除"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* 工具栏 */}
      <div className="clay-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <ClayButton
              variant="primary"
              onClick={handleAddScene}
              leftIcon={Plus}
            >
              添加场景
            </ClayButton>
            
            <div className="flex items-center gap-2">
              <select
                value={filters.type}
                onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
                className="clay-select"
              >
                <option value="all">全部类型</option>
                <option value="indoor">室内</option>
                <option value="outdoor">户外</option>
              </select>
              
              <select
                value={filters.lighting}
                onChange={(e) => setFilters(prev => ({ ...prev, lighting: e.target.value }))}
                className="clay-select"
              >
                <option value="all">全部光线</option>
                <option value="daylight">日光</option>
                <option value="artificial">人造光</option>
                <option value="warm">暖光</option>
                <option value="bright">明亮</option>
                <option value="sunset">日落</option>
                <option value="sunrise">日出</option>
                <option value="night">夜晚</option>
              </select>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-card/50 rounded-clay-sm overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-card' : ''}`}
                title="网格视图"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-card' : ''}`}
                title="列表视图"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 场景展示区域 */}
      <div className="clay-card">
        {viewMode === 'grid' ? (
          <div className="template-grid">
            {paginatedScenes.map(scene => (
              <SceneCard key={scene.id} scene={scene} />
            ))}
          </div>
        ) : (
          <div className="divide-y">
            {paginatedScenes.map(scene => (
              <SceneList key={scene.id} scene={scene} />
            ))}
          </div>
        )}
      </div>

      {/* 分页控件 */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-text-secondary">
          显示 {startIndex + 1} - {Math.min(startIndex + pageSize, filteredScenes.length)} 条，
          共 {filteredScenes.length} 条
        </div>
        
        <div className="flex items-center gap-2">
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="clay-select"
          >
            {[12, 24, 36, 48].map(size => (
              <option key={size} value={size}>{size}条/页</option>
            ))}
          </select>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="clay-button p-2 disabled:opacity-30"
            >
              上一页
            </button>
            
            <div className="flex gap-1">
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => handlePageChange(pageNum)}
                    className={`clay-button px-3 py-1 ${
                      currentPage === pageNum
                        ? 'primary'
                        : 'ghost'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="clay-button p-2 disabled:opacity-30"
            >
              下一页
            </button>
          </div>
        </div>
      </div>

      {/* 场景详情面板 */}
      {selectedScene && (
        <div className="clay-card mt-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-20 rounded-clay-sm flex items-center justify-center"
                style={{ backgroundColor: selectedScene.color }}
              >
                <Map className="w-10 h-10 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedScene.name}</h3>
                <p className="text-text-secondary mt-1">{selectedScene.description}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <ClayButton variant="ghost" leftIcon={Edit}>
                编辑
              </ClayButton>
              <ClayButton variant="accent" leftIcon={Copy}>
                复制
              </ClayButton>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-3">基本信息</h4>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-text-secondary">场景类型</label>
                  <div className="font-medium">
                    {selectedScene.type === 'indoor' ? '室内场景' : '户外场景'}
                  </div>
                </div>
                <div>
                  <label className="text-sm text-text-secondary">光线条件</label>
                  <div className="font-medium">{selectedScene.lighting}</div>
                </div>
                <div>
                  <label className="text-sm text-text-secondary">使用次数</label>
                  <div className="font-medium">24次</div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">标签</h4>
              <div className="flex flex-wrap gap-2">
                {selectedScene.tags.map(tag => (
                  <span
                    key={tag}
                    className="px-3 py-1.5 bg-card rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SceneTemplate;