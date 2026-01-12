import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Search, Filter, Grid, List, 
  Map, Image, Tag, MoreVertical,
  Copy, Trash2, Eye, ChevronLeft, ChevronRight, Package, X, Mountain, Sun, Upload
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';
import '../MaterialLibrary.css';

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
  const [showSceneModal, setShowSceneModal] = useState(false);
  const [editingScene, setEditingScene] = useState(null);
  const [sceneFormData, setSceneFormData] = useState({
    name: '',
    prompt: '',
    imageUrl: null, // 图片URL（base64或文件路径）
  });
  const imageInputRef = useRef(null);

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

  // 打开场景编辑弹窗
  const handleOpenSceneModal = (scene = null) => {
    if (scene) {
      setEditingScene(scene);
      setSceneFormData({
        name: scene.name || '',
        prompt: scene.prompt || '',
        imageUrl: scene.imageUrl || null,
      });
    } else {
      setEditingScene(null);
      setSceneFormData({
        name: '',
        prompt: '',
        imageUrl: null,
      });
    }
    setShowSceneModal(true);
  };

  // 关闭场景编辑弹窗
  const handleCloseSceneModal = () => {
    setShowSceneModal(false);
    setEditingScene(null);
    setSceneFormData({
      name: '',
      prompt: '',
      imageUrl: null,
    });
  };

  // 处理图片上传
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      // 检查文件类型
      if (!file.type.startsWith('image/')) {
        alert('请选择图片文件');
        return;
      }
      // 检查文件大小（限制5MB）
      if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过5MB');
        return;
      }
      // 转换为base64
      const reader = new FileReader();
      reader.onload = (event) => {
        setSceneFormData(prev => ({ ...prev, imageUrl: event.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // 触发图片选择
  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  // 保存场景
  const handleSaveScene = () => {
    if (!sceneFormData.name.trim()) {
      alert('请输入场景名称');
      return;
    }

    if (editingScene) {
      // 更新现有场景
      setScenes(prev => prev.map(scene => 
        scene.id === editingScene.id 
          ? { ...scene, name: sceneFormData.name, prompt: sceneFormData.prompt, imageUrl: sceneFormData.imageUrl }
          : scene
      ));
    } else {
      // 创建新场景
      const newScene = {
        id: `scene_${Date.now()}`,
        name: sceneFormData.name,
        prompt: sceneFormData.prompt,
        type: 'indoor',
        lighting: 'daylight',
        description: '新的场景描述',
        tags: ['新场景'],
        color: '#E85D75',
        imageUrl: sceneFormData.imageUrl,
      };
      setScenes(prev => [newScene, ...prev]);
    }
    handleCloseSceneModal();
  };

  // 添加新场景
  const handleAddScene = () => {
    handleOpenSceneModal();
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
      className="scene-card clay-card"
      style={{
        padding: '16px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: selectedScene?.id === scene.id ? '2px solid var(--accent-mint)' : 'none',
        backgroundColor: selectedScene?.id === scene.id ? 'rgba(14, 204, 187, 0.1)' : undefined
      }}
      onClick={() => setSelectedScene(scene)}
      onDoubleClick={() => handleOpenSceneModal(scene)}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {/* 场景缩略图 */}
        <div
          style={{
            width: '100%',
            height: '160px',
            borderRadius: '8px',
            backgroundColor: scene.color,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {scene.imageUrl ? (
            <img
              src={scene.imageUrl}
              alt={scene.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
              }}
            />
          ) : (
            <Map style={{ width: '48px', height: '48px', color: 'rgba(255, 255, 255, 0.7)' }} />
          )}
        </div>
        
        {/* 场景信息 */}
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
            <h4 style={{ fontWeight: 'bold', fontSize: '16px', margin: 0, flex: 1 }}>{scene.name}</h4>
            <button
              onClick={(e) => handleDeleteScene(scene.id, e)}
              style={{
                padding: '4px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--status-error)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
              title="删除"
            >
              <Trash2 style={{ width: '16px', height: '16px' }} />
            </button>
          </div>
          
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {scene.description}
          </p>
          
          {/* 标签 */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
            <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
              {scene.type === 'indoor' ? '室内' : '户外'}
            </span>
            <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
              {scene.lighting}
            </span>
            {scene.tags.slice(0, 2).map(tag => (
              <span
                key={tag}
                style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}
              >
                {tag}
              </span>
            ))}
            {scene.tags.length > 2 && (
              <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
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
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
        cursor: 'pointer',
        transition: 'background 0.2s',
        backgroundColor: selectedScene?.id === scene.id ? 'rgba(14, 204, 187, 0.1)' : undefined
      }}
      onMouseEnter={(e) => {
        if (selectedScene?.id !== scene.id) {
          e.currentTarget.style.backgroundColor = 'var(--canvas-bg)';
        }
      }}
      onMouseLeave={(e) => {
        if (selectedScene?.id !== scene.id) {
          e.currentTarget.style.backgroundColor = 'transparent';
        }
      }}
      onClick={() => setSelectedScene(scene)}
      onDoubleClick={() => handleOpenSceneModal(scene)}
    >
      <div
        style={{
          width: '48px',
          height: '48px',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '12px',
          backgroundColor: scene.color,
          flexShrink: 0,
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {scene.imageUrl ? (
          <img
            src={scene.imageUrl}
            alt={scene.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              borderRadius: '8px',
              backgroundColor: '#f9fafb'
            }}
          />
        ) : (
          <Map style={{ width: '24px', height: '24px', color: 'white' }} />
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 500, fontSize: '14px' }}>{scene.name}</span>
          <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
            {scene.type === 'indoor' ? '室内' : '户外'}
          </span>
          <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
            {scene.lighting}
          </span>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {scene.description}
        </p>
      </div>
      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            // 复制场景
          }}
          style={{
            padding: '6px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--canvas-bg)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          title="复制"
        >
          <Copy style={{ width: '16px', height: '16px' }} />
        </button>
        <button
          onClick={(e) => handleDeleteScene(scene.id, e)}
          style={{
            padding: '6px',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            borderRadius: '4px',
            color: 'var(--status-error)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--canvas-bg)'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          title="删除"
        >
          <Trash2 style={{ width: '16px', height: '16px' }} />
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* 统计卡片 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{filteredScenes.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>总场景数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-mint)' }}>
            {filteredScenes.filter(s => s.type === 'indoor').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>室内场景</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--status-success)' }}>
            {filteredScenes.filter(s => s.type === 'outdoor').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>户外场景</div>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="clay-card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <ClayButton
              variant="primary"
              onClick={handleAddScene}
              leftIcon={Plus}
            >
              添加场景
            </ClayButton>
            
            <select
              value={filters.type}
              onChange={(e) => setFilters(prev => ({ ...prev, type: e.target.value }))}
              className="clay-select"
              style={{ padding: '8px 12px', minWidth: '120px' }}
            >
              <option value="all">全部类型</option>
              <option value="indoor">室内</option>
              <option value="outdoor">户外</option>
            </select>
            
            <select
              value={filters.lighting}
              onChange={(e) => setFilters(prev => ({ ...prev, lighting: e.target.value }))}
              className="clay-select"
              style={{ padding: '8px 12px', minWidth: '120px' }}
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
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--canvas-bg)', borderRadius: '8px', padding: '2px' }}>
            <button
              onClick={() => setViewMode('grid')}
              style={{
                padding: '8px',
                borderRadius: '6px',
                background: viewMode === 'grid' ? 'var(--card-bg)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="网格视图"
            >
              <Grid style={{ width: '18px', height: '18px' }} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              style={{
                padding: '8px',
                borderRadius: '6px',
                background: viewMode === 'list' ? 'var(--card-bg)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              title="列表视图"
            >
              <List style={{ width: '18px', height: '18px' }} />
            </button>
          </div>
        </div>
      </div>

      {/* 场景展示区域 */}
      <div className="clay-card" style={{ padding: '20px', minHeight: '400px' }}>
        {paginatedScenes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
            <Package style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
            <div>暂无场景数据</div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="template-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {paginatedScenes.map(scene => (
              <SceneCard key={scene.id} scene={scene} />
            ))}
          </div>
        ) : (
          <div>
            {paginatedScenes.map(scene => (
              <SceneList key={scene.id} scene={scene} />
            ))}
          </div>
        )}
      </div>

      {/* 分页控件 */}
      {totalPages > 1 && (
        <div className="clay-card" style={{ padding: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            共 {filteredScenes.length} 条记录，第 {currentPage}/{totalPages} 页
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="clay-select"
              style={{ padding: '6px 10px', fontSize: '13px' }}
            >
              {[12, 24, 36, 48].map(size => (
                <option key={size} value={size}>{size}条/页</option>
              ))}
            </select>
            
            <ClayButton
              variant="ghost"
              size="small"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              leftIcon={ChevronLeft}
            >
              上一页
            </ClayButton>
            <ClayButton
              variant="ghost"
              size="small"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              rightIcon={ChevronRight}
            >
              下一页
            </ClayButton>
          </div>
        </div>
      )}

      {/* 场景编辑弹窗 */}
      {showSceneModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          onClick={handleCloseSceneModal}
        >
          <div
            className="clay-card"
            style={{
              width: '90%',
              maxWidth: '500px',
              backgroundColor: 'white',
              padding: '24px',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 弹窗顶部 */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0 }}>
                {editingScene ? '编辑场景' : '创建场景'}
              </h3>
              <button
                onClick={handleCloseSceneModal}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-secondary)',
                }}
              >
                <X style={{ width: '20px', height: '20px' }} />
              </button>
            </div>

            {/* 图片占位符 */}
            <div
              style={{
                width: '100%',
                height: '200px',
                backgroundColor: '#ffffff',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                position: 'relative',
                cursor: 'pointer',
                overflow: 'hidden'
              }}
              onClick={handleImageClick}
              onMouseEnter={(e) => {
                if (!sceneFormData.imageUrl) {
                  e.currentTarget.style.borderColor = 'var(--accent-mint)';
                }
              }}
              onMouseLeave={(e) => {
                if (!sceneFormData.imageUrl) {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }
              }}
            >
              {sceneFormData.imageUrl ? (
                <>
                  <img
                    src={sceneFormData.imageUrl}
                    alt="预览"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      borderRadius: '6px',
                      backgroundColor: '#f9fafb'
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      backgroundColor: 'rgba(0, 0, 0, 0.6)',
                      borderRadius: '4px',
                      padding: '4px 8px',
                      color: 'white',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      cursor: 'pointer'
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSceneFormData(prev => ({ ...prev, imageUrl: null }));
                    }}
                  >
                    <X style={{ width: '14px', height: '14px' }} />
                    删除
                  </div>
                </>
              ) : (
                <>
                  {/* 相框样式 */}
                  <div
                    style={{
                      width: '80%',
                      height: '80%',
                      border: '2px dashed #d1d5db',
                      borderRadius: '4px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                    }}
                  >
                    {/* 山和太阳图标 */}
                    <div style={{ position: 'relative', width: '80px', height: '60px' }}>
                      <Mountain
                        style={{
                          width: '60px',
                          height: '60px',
                          color: '#9ca3af',
                          position: 'absolute',
                          bottom: 0,
                          left: '50%',
                          transform: 'translateX(-50%)',
                        }}
                      />
                      <Sun
                        style={{
                          width: '24px',
                          height: '24px',
                          color: '#fbbf24',
                          position: 'absolute',
                          top: 0,
                          right: 0,
                        }}
                      />
                    </div>
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginTop: '8px' }}>
                      点击上传图片
                    </div>
                  </div>
                </>
              )}
              {/* 隐藏的文件输入 */}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                style={{ display: 'none' }}
              />
            </div>

            {/* 名称输入框 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-primary)' }}>
                名称
              </label>
              <input
                type="text"
                value={sceneFormData.name}
                onChange={(e) => setSceneFormData(prev => ({ ...prev, name: e.target.value }))}
                className="clay-input"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                }}
                placeholder="请输入场景名称"
              />
            </div>

            {/* 提示词文本区域 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-primary)' }}>
                提示词
              </label>
              <textarea
                value={sceneFormData.prompt}
                onChange={(e) => setSceneFormData(prev => ({ ...prev, prompt: e.target.value }))}
                className="clay-input"
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '10px 12px',
                  fontSize: '14px',
                  resize: 'vertical',
                }}
                placeholder={sceneFormData.prompt ? '' : '暂无提示词'}
              />
            </div>

            {/* 底部按钮 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <ClayButton
                variant="primary"
                onClick={handleSaveScene}
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 24px',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                {editingScene ? '保存场景' : '新建场景'}
              </ClayButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SceneTemplate;
