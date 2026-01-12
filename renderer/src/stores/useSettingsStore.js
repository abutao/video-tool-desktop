import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * 设置状态管理
 * 管理API配置、路径设置等全局配置
 */
const useSettingsStore = create(
  persist(
    (set, get) => ({
      // ===== API 配置 =====
      apis: {
        // 文案生成 API (火山引擎)
        copywriting: {
          baseUrl: '',
          apiKey: '',
          model: 'deepseek-chat',
          enabled: false,
        },
        // ComfyUI
        comfyui: {
          baseUrl: 'http://127.0.0.1:8188',
          enabled: false,
        },
        // 图床服务
        imageCdn: {
          baseUrl: '',
          token: '',
          enabled: false,
        },
        // 视频平台 (云雾 sora2)
        video: {
          baseUrl: '',
          apiKey: '',
          enabled: false,
        },
      },

      // ===== 路径配置 =====
      paths: {
        imageDownload: '',  // 图片下载保存路径
        videoDownload: '',  // 视频下载保存路径
      },

      // ===== 更新 API 配置 =====
      updateApi: (type, config) => set((state) => ({
        apis: {
          ...state.apis,
          [type]: {
            ...state.apis[type],
            ...config,
          },
        },
      })),

      // ===== 测试 API 连通性 =====
      testApiConnection: async (type) => {
        const api = get().apis[type];
        try {
          // 这里调用实际的API测试接口
          console.log(`Testing ${type} API...`, api);
          // TODO: 实现实际的连通性测试
          return { success: true, message: '连接成功' };
        } catch (error) {
          return { success: false, message: error.message };
        }
      },

      // ===== 更新路径配置 =====
      updatePath: (pathType, path) => set((state) => ({
        paths: {
          ...state.paths,
          [pathType]: path,
        },
      })),

      // ===== 重置所有配置 =====
      resetSettings: () => set({
        apis: {
          copywriting: { baseUrl: '', apiKey: '', model: 'deepseek-chat', enabled: false },
          comfyui: { baseUrl: 'http://127.0.0.1:8188', enabled: false },
          imageCdn: { baseUrl: '', token: '', enabled: false },
          video: { baseUrl: '', apiKey: '', enabled: false },
        },
        paths: {
          imageDownload: '',
          videoDownload: '',
        },
      }),

      // ===== 获取配置摘要 =====
      getConfigSummary: () => {
        const { apis, paths } = get();
        return {
          configuredApis: Object.entries(apis).filter(([_, config]) => config.enabled).length,
          configuredPaths: Object.values(paths).filter(path => path !== '').length,
          totalApis: Object.keys(apis).length,
          totalPaths: Object.keys(paths).length,
        };
      },
    }),
    {
      name: 'settings-storage', // 本地存储key
      partialize: (state) => ({
        apis: state.apis,
        paths: state.paths,
      }),
    }
  )
);

export default useSettingsStore;
