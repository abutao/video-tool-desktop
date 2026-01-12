import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Search, Filter, Grid, List, 
  User, Star, Tag, MoreVertical,
  Copy, Trash2, Eye, ChevronLeft, ChevronRight, Package, X, Mountain, Sun, Upload, Image as ImageIcon
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';
import '../MaterialLibrary.css';

const RoleTemplate = ({ searchQuery }) => {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [filters, setFilters] = useState({
    gender: 'all',
    style: 'all',
  });
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleFormData, setRoleFormData] = useState({
    name: '',
    prompt: '',
    imageUrl: null, // 图片URL（base64或文件路径）
  });
  const imageInputRef = useRef(null);

  // 模拟角色数据
  useEffect(() => {
    const mockRoles = [
      {
        id: '1',
        name: '职场女性',
        gender: 'female',
        age: '30-40',
        style: 'professional',
        description: '自信干练的职场精英，形象优雅大方',
        tags: ['专业', '成熟', '商务'],
        avatarColor: '#E85D75',
        imageUrl: null,
      },
      {
        id: '2',
        name: '阳光少年',
        gender: 'male',
        age: '18-25',
        style: 'casual',
        description: '活泼开朗的年轻男孩，充满活力',
        tags: ['青春', '活力', '运动'],
        avatarColor: '#0ECCBB',
      },
      {
        id: '3',
        name: '知性妈妈',
        gender: 'female',
        age: '35-45',
        style: 'gentle',
        description: '温柔体贴的家庭主妇，形象亲切',
        tags: ['温柔', '家庭', '亲和'],
        avatarColor: '#D85A8F',
      },
      {
        id: '4',
        name: '商务男士',
        gender: 'male',
        age: '35-50',
        style: 'professional',
        description: '成熟稳重的商务人士，形象专业',
        tags: ['商务', '稳重', '专业'],
        avatarColor: '#334155',
      },
      {
        id: '5',
        name: '时尚博主',
        gender: 'female',
        age: '25-35',
        style: 'fashion',
        description: '时尚潮流达人，引领流行趋势',
        tags: ['时尚', '潮流', '个性'],
        avatarColor: '#F2D552',
      },
      {
        id: '6',
        name: '科技极客',
        gender: 'male',
        age: '25-35',
        style: 'tech',
        description: '热爱科技的年轻人，专业有见解',
        tags: ['科技', '专业', '创新'],
        avatarColor: '#0ECCBB',
      },
      {
        id: '7',
        name: '健身教练',
        gender: 'male',
        age: '28-40',
        style: 'sporty',
        description: '健康阳光的健身达人，形象健美',
        tags: ['健康', '运动', '阳光'],
        avatarColor: '#10B981',
      },
      {
        id: '8',
        name: '可爱少女',
        gender: 'female',
        age: '18-25',
        style: 'cute',
        description: '甜美可爱的年轻女孩，充满朝气',
        tags: ['可爱', '甜美', '年轻'],
        avatarColor: '#F49CAF',
      },
    ];
    setRoles(mockRoles);
  }, []);

  // 过滤角色
  const filteredRoles = roles.filter(role => {
    // 搜索过滤
    if (searchQuery && !role.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    // 性别过滤
    if (filters.gender !== 'all' && role.gender !== filters.gender) {
      return false;
    }
    // 风格过滤
    if (filters.style !== 'all' && role.style !== filters.style) {
      return false;
    }
    return true;
  });

  // 分页计算
  const totalPages = Math.ceil(filteredRoles.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedRoles = filteredRoles.slice(startIndex, startIndex + pageSize);

  // 处理分页
  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // 打开角色编辑弹窗
  const handleOpenRoleModal = (role = null) => {
    if (role) {
      setEditingRole(role);
      setRoleFormData({
        name: role.name || '',
        prompt: role.prompt || '',
        imageUrl: role.imageUrl || null,
      });
    } else {
      setEditingRole(null);
      setRoleFormData({
        name: '',
        prompt: '',
        imageUrl: null,
      });
    }
    setShowRoleModal(true);
  };

  // 关闭角色编辑弹窗
  const handleCloseRoleModal = () => {
    setShowRoleModal(false);
    setEditingRole(null);
    setRoleFormData({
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
        setRoleFormData(prev => ({ ...prev, imageUrl: event.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // 触发图片选择
  const handleImageClick = () => {
    imageInputRef.current?.click();
  };

  // 保存角色
  const handleSaveRole = () => {
    if (!roleFormData.name.trim()) {
      alert('请输入角色名称');
      return;
    }

    if (editingRole) {
      // 更新现有角色
      setRoles(prev => prev.map(role => 
        role.id === editingRole.id 
          ? { ...role, name: roleFormData.name, prompt: roleFormData.prompt, imageUrl: roleFormData.imageUrl }
          : role
      ));
    } else {
      // 创建新角色
      const newRole = {
        id: `role_${Date.now()}`,
        name: roleFormData.name,
        prompt: roleFormData.prompt,
        gender: 'female',
        age: '25-35',
        style: 'casual',
        description: '新的角色描述',
        tags: ['新标签'],
        avatarColor: '#E85D75',
        imageUrl: roleFormData.imageUrl,
      };
      setRoles(prev => [newRole, ...prev]);
    }
    handleCloseRoleModal();
  };

  // 添加新角色
  const handleAddRole = () => {
    handleOpenRoleModal();
  };

  // 删除角色
  const handleDeleteRole = (id, e) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个角色吗？')) {
      setRoles(prev => prev.filter(role => role.id !== id));
      if (selectedRole?.id === id) {
        setSelectedRole(null);
      }
    }
  };

  // 渲染角色卡片
  const RoleCard = ({ role }) => (
    <div
      className="role-card clay-card"
      style={{
        padding: '16px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: selectedRole?.id === role.id ? '2px solid var(--accent-mint)' : 'none',
        backgroundColor: selectedRole?.id === role.id ? 'rgba(14, 204, 187, 0.1)' : undefined
      }}
      onClick={() => setSelectedRole(role)}
      onDoubleClick={() => handleOpenRoleModal(role)}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
        {/* 角色头像 */}
        <div
          style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '20px',
            backgroundColor: role.avatarColor,
            flexShrink: 0,
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {role.imageUrl ? (
            <img
              src={role.imageUrl}
              alt={role.name}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
            />
          ) : (
            role.name.charAt(0)
          )}
        </div>
        
        {/* 角色信息 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontWeight: 'bold', fontSize: '16px', margin: 0, marginBottom: '4px' }}>{role.name}</h4>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '12px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
                  {role.gender === 'female' ? '女' : '男'}
                </span>
                <span style={{ fontSize: '12px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
                  {role.age}岁
                </span>
              </div>
            </div>
            <button
              onClick={(e) => handleDeleteRole(role.id, e)}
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
          
          {/* 角色描述 */}
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '8px 0', lineHeight: '1.5', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
            {role.description}
          </p>
          
          {/* 标签 */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '8px' }}>
            {role.tags.map(tag => (
              <span
                key={tag}
                style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // 渲染角色列表
  const RoleList = ({ role }) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '12px',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
        cursor: 'pointer',
        transition: 'background 0.2s',
        backgroundColor: selectedRole?.id === role.id ? 'rgba(14, 204, 187, 0.1)' : undefined
      }}
      onMouseEnter={(e) => {
        if (selectedRole?.id !== role.id) {
          e.currentTarget.style.backgroundColor = 'var(--canvas-bg)';
        }
      }}
      onMouseLeave={(e) => {
        if (selectedRole?.id !== role.id) {
          e.currentTarget.style.backgroundColor = 'transparent';
        }
      }}
      onClick={() => setSelectedRole(role)}
      onDoubleClick={() => handleOpenRoleModal(role)}
    >
      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 'bold',
          marginRight: '12px',
          backgroundColor: role.avatarColor,
          flexShrink: 0,
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {role.imageUrl ? (
          <img
            src={role.imageUrl}
            alt={role.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />
        ) : (
          role.name.charAt(0)
        )}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 500, fontSize: '14px' }}>{role.name}</span>
          <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
            {role.gender === 'female' ? '女' : '男'}
          </span>
          <span style={{ fontSize: '11px', padding: '2px 8px', background: 'var(--canvas-bg)', borderRadius: '12px' }}>
            {role.style}
          </span>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {role.description}
        </p>
      </div>
      <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
        <button
          onClick={(e) => {
            e.stopPropagation();
            // 复制角色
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
          onClick={(e) => handleDeleteRole(role.id, e)}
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
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{filteredRoles.length}</div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>总角色数</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--accent-mint)' }}>
            {filteredRoles.filter(r => r.gender === 'female').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>女性角色</div>
        </div>
        <div className="clay-card" style={{ padding: '16px', textAlign: 'center' }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: 'var(--status-success)' }}>
            {filteredRoles.filter(r => r.gender === 'male').length}
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>男性角色</div>
        </div>
      </div>

      {/* 工具栏 */}
      <div className="clay-card" style={{ padding: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <ClayButton
              variant="primary"
              onClick={handleAddRole}
              leftIcon={Plus}
            >
              添加角色
            </ClayButton>
            
            <select
              value={filters.gender}
              onChange={(e) => setFilters(prev => ({ ...prev, gender: e.target.value }))}
              className="clay-select"
              style={{ padding: '8px 12px', minWidth: '120px' }}
            >
              <option value="all">全部性别</option>
              <option value="female">女性</option>
              <option value="male">男性</option>
            </select>
            
            <select
              value={filters.style}
              onChange={(e) => setFilters(prev => ({ ...prev, style: e.target.value }))}
              className="clay-select"
              style={{ padding: '8px 12px', minWidth: '120px' }}
            >
              <option value="all">全部风格</option>
              <option value="professional">专业</option>
              <option value="casual">休闲</option>
              <option value="fashion">时尚</option>
              <option value="tech">科技</option>
              <option value="sporty">运动</option>
              <option value="cute">可爱</option>
              <option value="gentle">温柔</option>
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

      {/* 角色展示区域 */}
      <div className="clay-card" style={{ padding: '20px', minHeight: '400px' }}>
        {paginatedRoles.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-secondary)' }}>
            <Package style={{ width: '48px', height: '48px', margin: '0 auto 12px', opacity: 0.5 }} />
            <div>暂无角色数据</div>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="template-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
            {paginatedRoles.map(role => (
              <RoleCard key={role.id} role={role} />
            ))}
          </div>
        ) : (
          <div>
            {paginatedRoles.map(role => (
              <RoleList key={role.id} role={role} />
            ))}
          </div>
        )}
      </div>

      {/* 分页控件 */}
      {totalPages > 1 && (
        <div className="clay-card" style={{ padding: '16px', borderTop: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            共 {filteredRoles.length} 条记录，第 {currentPage}/{totalPages} 页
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

      {/* 角色编辑弹窗 */}
      {showRoleModal && (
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
          onClick={handleCloseRoleModal}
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
                {editingRole ? '编辑角色' : '创建角色'}
              </h3>
              <button
                onClick={handleCloseRoleModal}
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
                if (!roleFormData.imageUrl) {
                  e.currentTarget.style.borderColor = 'var(--accent-mint)';
                }
              }}
              onMouseLeave={(e) => {
                if (!roleFormData.imageUrl) {
                  e.currentTarget.style.borderColor = '#e5e7eb';
                }
              }}
            >
              {roleFormData.imageUrl ? (
                <>
                  <img
                    src={roleFormData.imageUrl}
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
                      setRoleFormData(prev => ({ ...prev, imageUrl: null }));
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
                value={roleFormData.name}
                onChange={(e) => setRoleFormData(prev => ({ ...prev, name: e.target.value }))}
                className="clay-input"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '14px',
                }}
                placeholder="请输入角色名称"
              />
            </div>

            {/* 提示词文本区域 */}
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, marginBottom: '8px', color: 'var(--text-primary)' }}>
                提示词
              </label>
              <textarea
                value={roleFormData.prompt}
                onChange={(e) => setRoleFormData(prev => ({ ...prev, prompt: e.target.value }))}
                className="clay-input"
                style={{
                  width: '100%',
                  minHeight: '120px',
                  padding: '10px 12px',
                  fontSize: '14px',
                  resize: 'vertical',
                }}
                placeholder={roleFormData.prompt ? '' : '暂无提示词'}
              />
            </div>

            {/* 底部按钮 */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
              <ClayButton
                variant="primary"
                onClick={handleSaveRole}
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '10px 24px',
                  fontSize: '14px',
                  fontWeight: 500,
                }}
              >
                {editingRole ? '保存角色' : '新建角色'}
              </ClayButton>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RoleTemplate;