import { create } from 'zustand';

export const useLogStore = create((set, get) => ({
  logs: [
    {
      id: '1',
      timestamp: new Date().toISOString(),
      type: 'info',
      message: '系统启动成功，欢迎使用视频生成工具 V0.1',
      source: 'system',
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 2000).toISOString(),
      type: 'success',
      message: '任务列表加载完成，共 10 条任务',
      source: 'task',
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 4000).toISOString(),
      type: 'warning',
      message: '检测到 3 个待处理任务，请及时处理',
      source: 'task',
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 6000).toISOString(),
      type: 'success',
      message: '商品 #P001 主图下载成功',
      source: 'image',
    },
    {
      id: '5',
      timestamp: new Date(Date.now() - 8000).toISOString(),
      type: 'info',
      message: '开始生成文案，调用 API 语言模型...',
      source: 'copywriting',
    },
  ],
  maxLogs: 1000,
  
  addLog: (log) => set((state) => {
    const newLogs = [...state.logs, {
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      timestamp: log.timestamp || new Date().toISOString(),
      type: log.type || 'info',
      message: log.message,
      source: log.source || 'system',
    }];
    
    // 限制日志数量
    if (newLogs.length > state.maxLogs) {
      newLogs.splice(0, newLogs.length - state.maxLogs);
    }
    
    return { logs: newLogs };
  }),
  
  clearLogs: () => set({ logs: [] }),
  
  getFilteredLogs: (filterType = 'all') => {
    const state = get();
    if (filterType === 'all') return state.logs;
    return state.logs.filter(log => log.type === filterType);
  },
}));