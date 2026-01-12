import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, Grid, List, 
  User, Star, Tag, MoreVertical,
  Edit, Copy, Trash2, Eye
} from 'lucide-react';
import ClayButton from '../../../../components/ClayButton';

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

  // 添加新角色
  const handleAddRole = () => {
    const newRole = {
      id: `role_${Date.now()}`,
      name: '新角色',
      gender: 'female',
      age: '25-35',
      style: 'casual',
      description: '新的角色描述',
      tags: ['新标签'],
      avatarColor: '#E85D75',
    };
    setRoles(prev => [newRole, ...prev]);
    setSelectedRole(newRole);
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
      className={`role-card clay-card p-4 cursor-pointer transition-all ${
        selectedRole?.id === role.id ? 'selected' : ''
      }`}
      onClick={() => setSelectedRole(role)}
    >
      <div className="flex items-start gap-4">
        {/* 角色头像 */}
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-lg"
          style={{ backgroundColor: role.avatarColor }}
        >
          {role.name.charAt(0)}
        </div>
        
        {/* 角色信息 */}
        <div className="flex-1">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-bold text-lg">{role.name}</h4>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs px-2 py-1 bg-card rounded-full">
                  {role.gender === 'female' ? '女' : '男'}
                </span>
                <span className="text-xs px-2 py-1 bg-card rounded-full">
                  {role.age}岁
                </span>
              </div>
            </div>
            <button
              onClick={(e) => handleDeleteRole(role.id, e)}
              className="p-1 hover:bg-card/50 rounded text-red-500"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          
          {/* 角色描述 */}
          <p className="text-sm text-text-secondary mt-2 line-clamp-2">
            {role.description}
          </p>
          
          {/* 标签 */}
          <div className="flex flex-wrap gap-1 mt-3">
            {role.tags.map(tag => (
              <span
                key={tag}
                className="text-xs px-2 py-1 bg-card/50 rounded-full"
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
      className={`flex items-center p-3 border-b border-gray-200/30 hover:bg-card/50 cursor-pointer ${
        selectedRole?.id === role.id ? 'bg-coral-red/10' : ''
      }`}
      onClick={() => setSelectedRole(role)}
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold mr-3"
        style={{ backgroundColor: role.avatarColor }}
      >
        {role.name.charAt(0)}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <span className="font-medium">{role.name}</span>
          <span className="text-xs px-2 py-0.5 bg-card rounded-full">
            {role.gender === 'female' ? '女' : '男'}
          </span>
          <span className="text-xs px-2 py-0.5 bg-card rounded-full">
            {role.style}
          </span>
        </div>
        <p className="text-sm text-text-secondary mt-1 line-clamp-1">
          {role.description}
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation();
            // 复制角色
          }}
          className="p-1 hover:bg-card/50 rounded"
          title="复制"
        >
          <Copy className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => handleDeleteRole(role.id, e)}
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
              onClick={handleAddRole}
              leftIcon={Plus}
            >
              添加角色
            </ClayButton>
            
            <div className="flex items-center gap-2">
              <select
                value={filters.gender}
                onChange={(e) => setFilters(prev => ({ ...prev, gender: e.target.value }))}
                className="clay-select"
              >
                <option value="all">全部性别</option>
                <option value="female">女性</option>
                <option value="male">男性</option>
              </select>
              
              <select
                value={filters.style}
                onChange={(e) => setFilters(prev => ({ ...prev, style: e.target.value }))}
                className="clay-select"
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

      {/* 角色展示区域 */}
      <div className="clay-card">
        {viewMode === 'grid' ? (
          <div className="template-grid">
            {paginatedRoles.map(role => (
              <RoleCard key={role.id} role={role} />
            ))}
          </div>
        ) : (
          <div className="divide-y">
            {paginatedRoles.map(role => (
              <RoleList key={role.id} role={role} />
            ))}
          </div>
        )}
      </div>

      {/* 分页控件 */}
      <div className="flex items-center justify-between">
        <div className="text-sm text-text-secondary">
          显示 {startIndex + 1} - {Math.min(startIndex + pageSize, filteredRoles.length)} 条，
          共 {filteredRoles.length} 条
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

      {/* 角色详情面板 */}
      {selectedRole && (
        <div className="clay-card mt-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div
                className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-2xl"
                style={{ backgroundColor: selectedRole.avatarColor }}
              >
                {selectedRole.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-xl font-bold">{selectedRole.name}</h3>
                <p className="text-text-secondary mt-1">{selectedRole.description}</p>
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
                  <label className="text-sm text-text-secondary">性别</label>
                  <div className="font-medium">{selectedRole.gender === 'female' ? '女性' : '男性'}</div>
                </div>
                <div>
                  <label className="text-sm text-text-secondary">年龄范围</label>
                  <div className="font-medium">{selectedRole.age}</div>
                </div>
                <div>
                  <label className="text-sm text-text-secondary">风格类型</label>
                  <div className="font-medium">{selectedRole.style}</div>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-3">标签</h4>
              <div className="flex flex-wrap gap-2">
                {selectedRole.tags.map(tag => (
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

export default RoleTemplate;