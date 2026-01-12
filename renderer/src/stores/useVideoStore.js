// renderer/src/stores/useVideoStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useVideoStore = create(
  persist(
    (set, get) => ({
      tasks: [],
      isLoading: false,
      error: null,
      
      // 获取视频任务列表
      fetchVideoTasks: async () => {
        set({ isLoading: true, error: null });
        try {
          if (window.electronAPI) {
            const tasks = await window.electronAPI.getVideoTasks();
            set({ tasks: tasks || [], isLoading: false });
          }
        } catch (err) {
          set({ error: '获取任务列表失败', isLoading: false });
        }
      },
      
      // 提交新视频任务
      submitVideoTask: async (taskData) => {
        set({ isLoading: true, error: null });
        try {
          if (window.electronAPI) {
            const newTask = {
              ...taskData,
              id: Date.now().toString(),
              progress: 0,
              status: 'pending'
            };
            
            // 更新本地状态
            set(state => ({
              tasks: [newTask, ...state.tasks],
              isLoading: false
            }));
            
            // 提交到后端
            const result = await window.electronAPI.submitVideoTask(newTask);
            
            // 更新任务状态
            set(state => ({
              tasks: state.tasks.map(task => 
                task.id === newTask.id 
                  ? { ...task, ...result, status: 'processing' }
                  : task
              )
            }));
            
            return result;
          }
        } catch (err) {
          set({ 
            error: '提交任务失败', 
            isLoading: false,
            tasks: get().tasks.filter(task => task.id !== taskData.id)
          });
        }
      },
      
      // 更新任务状态
      updateTaskStatus: async (taskId, updates) => {
        set(state => ({
          tasks: state.tasks.map(task =>
            task.id === taskId ? { ...task, ...updates } : task
          )
        }));
      },
      
      // 删除任务
      deleteTask: async (taskId) => {
        try {
          if (window.electronAPI) {
            await window.electronAPI.deleteVideoTask(taskId);
          }
          set(state => ({
            tasks: state.tasks.filter(task => task.id !== taskId)
          }));
        } catch (err) {
          set({ error: '删除任务失败' });
        }
      },
      
      // 重试失败的任务
      retryTask: async (taskId) => {
        const task = get().tasks.find(t => t.id === taskId);
        if (!task) return;
        
        try {
          set(state => ({
            tasks: state.tasks.map(t =>
              t.id === taskId 
                ? { ...t, status: 'pending', error: null, progress: 0 }
                : t
            )
          }));
          
          if (window.electronAPI) {
            await window.electronAPI.retryVideoTask(taskId);
          }
        } catch (err) {
          set({ error: '重试任务失败' });
        }
      },
      
      // 清除所有任务
      clearAllTasks: () => {
        set({ tasks: [] });
      }
    }),
    {
      name: 'video-store',
      getStorage: () => localStorage
    }
  )
);

export { useVideoStore };