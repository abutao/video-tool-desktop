import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const initialState = {
  tasks: [],
  selectedTasks: new Set(),
  filters: {
    status: 'all',
    search: '',
  },
  pagination: {
    page: 1,
    pageSize: 50,
    total: 0,
  },
};

export const useTaskStore = create(
  persist(
    (set, get) => ({
      ...initialState,
      
      // 任务操作
      addTasks: (newTasks) => set((state) => {
        const updatedTasks = [...state.tasks];
        newTasks.forEach(newTask => {
          const existingIndex = updatedTasks.findIndex(t => t.id === newTask.id);
          if (existingIndex >= 0) {
            // 更新现有任务
            updatedTasks[existingIndex] = { ...updatedTasks[existingIndex], ...newTask };
          } else {
            // 添加新任务
            updatedTasks.push({
              ...newTask,
              id: newTask.id || `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              status: 'pending',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            });
          }
        });
        return { tasks: updatedTasks };
      }),
      
      updateTask: (taskId, updates) => set((state) => ({
        tasks: state.tasks.map(task =>
          task.id === taskId
            ? { ...task, ...updates, updatedAt: new Date().toISOString() }
            : task
        ),
      })),
      
      deleteTasks: (taskIds) => set((state) => ({
        tasks: state.tasks.filter(task => !taskIds.includes(task.id)),
        selectedTasks: new Set(
          Array.from(state.selectedTasks).filter(id => !taskIds.includes(id))
        ),
      })),
      
      // 批量选择
      toggleSelectTask: (taskId) => set((state) => {
        const newSelected = new Set(state.selectedTasks);
        if (newSelected.has(taskId)) {
          newSelected.delete(taskId);
        } else {
          newSelected.add(taskId);
        }
        return { selectedTasks: newSelected };
      }),
      
      selectAll: () => set((state) => {
        const currentTasks = getFilteredTasks(state);
        return {
          selectedTasks: new Set(currentTasks.map(task => task.id)),
        };
      }),
      
      deselectAll: () => set({ selectedTasks: new Set() }),
      
      invertSelection: () => set((state) => {
        const currentTasks = getFilteredTasks(state);
        const newSelected = new Set();
        currentTasks.forEach(task => {
          if (!state.selectedTasks.has(task.id)) {
            newSelected.add(task.id);
          }
        });
        return { selectedTasks: newSelected };
      }),
      
      // 筛选
      setFilter: (filterType, value) => set((state) => ({
        filters: { ...state.filters, [filterType]: value },
        pagination: { ...state.pagination, page: 1 },
      })),
      
      // 分页
      setPage: (page) => set((state) => ({
        pagination: { ...state.pagination, page },
      })),
      
      setPageSize: (pageSize) => set((state) => ({
        pagination: { ...state.pagination, pageSize, page: 1 },
      })),
      
      // 获取筛选后的任务
      getFilteredTasks: () => {
        const state = get();
        return getFilteredTasks(state);
      },
      
      // 任务统计（11项指标）
      getTaskStats: () => {
        const state = get();
        const tasks = getFilteredTasks(state);
        
        return {
          total: tasks.length,
          pending: tasks.filter(t => t.status === 'pending').length,
          running: tasks.filter(t => t.status === 'running').length,
          success: tasks.filter(t => t.status === 'success').length,
          fail: tasks.filter(t => t.status === 'fail').length,
          
          // 11项统计指标
          withVideoTitle: tasks.filter(t => t.videoTitle && t.videoTitle.trim()).length,
          mainImageDownloaded: tasks.filter(t => t.mainImageDownloadStatus === 'success').length,
          withSellingPoints: tasks.filter(t => t.sellingPoints && t.sellingPoints.trim()).length,
          withGridStoryboard: tasks.filter(t => t.gridStoryboard && t.gridStoryboard.trim()).length,
          withVideoStoryboard: tasks.filter(t => t.videoStoryboard && t.videoStoryboard.trim()).length,
          gridImageGenerated: tasks.filter(t => t.gridImage && t.gridImage !== '').length,
          imageCdnUploaded: tasks.filter(t => t.imageCdnUrl && t.imageCdnUrl.trim()).length,
          withVideoId: tasks.filter(t => t.videoId && t.videoId.trim()).length,
          withVideoUrl: tasks.filter(t => t.videoUrl && t.videoUrl.trim()).length,
          videoDownloaded: tasks.filter(t => t.videoDownloadStatus === 'success').length,
          
          // 额外统计
          hasMainImage: tasks.filter(t => t.mainImageUrl).length,
          hasVideo: tasks.filter(t => t.videoUrl).length,
          hasGridImage: tasks.filter(t => t.gridImage).length,
        };
      },
    }),
    {
      name: 'video-tool-tasks',
      partialize: (state) => ({ tasks: state.tasks }),
    }
  )
);

// 辅助函数：获取筛选后的任务
function getFilteredTasks(state) {
  let filtered = [...state.tasks];
  
  // 状态筛选
  if (state.filters.status !== 'all') {
    filtered = filtered.filter(task => task.status === state.filters.status);
  }
  
  // 搜索筛选
  if (state.filters.search) {
    const searchLower = state.filters.search.toLowerCase();
    filtered = filtered.filter(task =>
      task.productName?.toLowerCase().includes(searchLower) ||
      task.productId?.toLowerCase().includes(searchLower) ||
      task.videoTitle?.toLowerCase().includes(searchLower)
    );
  }
  
  return filtered;
}