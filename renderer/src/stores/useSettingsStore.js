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
        // 文案生成 API - 支持多个平台
        copywriting: {
          platforms: {
            // 火山方舟
            volcano: {
              baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
              apiKey: '',
              model: '', // 推理接入点ID，如 ep-20251212220312-qrllk
              enabled: false,
            },
            // DeepSeek
            deepseek: {
              baseUrl: 'https://api.deepseek.com',
              apiKey: '',
              model: 'deepseek-chat',
              enabled: false,
            },
            // 阿里云百炼
            aliyun: {
              baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
              apiKey: '',
              model: 'qwen-plus',
              enabled: false,
            },
          },
          selectedPlatform: null, // 当前选中的平台ID
        },
        // 图片生成 API - 支持多个平台
        imageGen: {
          platforms: {
            // ComfyUI
            comfyui: {
              baseUrl: 'http://127.0.0.1:8188',
              enabled: false,
            },
            // RunningHub
            runninghub: {
              baseUrl: 'https://www.runninghub.cn',
              apiKey: '',
              model: 'rhart-image-n-pro-official',
              enabled: false,
            },
          },
          selectedPlatform: null, // 当前选中的平台ID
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

      // ===== 更新文案生成API平台配置 =====
      updateCopywritingPlatform: (platformId, config) => set((state) => ({
        apis: {
          ...state.apis,
          copywriting: {
            ...state.apis.copywriting,
            platforms: {
              ...state.apis.copywriting.platforms,
              [platformId]: {
                ...state.apis.copywriting.platforms[platformId],
                ...config,
              },
            },
          },
        },
      })),

      // ===== 选择文案生成API平台 =====
      selectCopywritingPlatform: (platformId) => set((state) => ({
        apis: {
          ...state.apis,
          copywriting: {
            ...state.apis.copywriting,
            selectedPlatform: platformId,
          },
        },
      })),

      // ===== 更新图片生成API平台配置 =====
      updateImageGenPlatform: (platformId, config) => set((state) => {
        // 确保 imageGen 和 platforms 存在
        const imageGen = state.apis.imageGen || { platforms: {}, selectedPlatform: null };
        const platforms = imageGen.platforms || {};
        
        return {
          apis: {
            ...state.apis,
            imageGen: {
              ...imageGen,
              platforms: {
                ...platforms,
                [platformId]: {
                  ...platforms[platformId],
                  ...config,
                },
              },
            },
          },
        };
      }),

      // ===== 选择图片生成API平台 =====
      selectImageGenPlatform: (platformId) => set((state) => {
        // 确保 imageGen 存在
        const imageGen = state.apis.imageGen || { platforms: {}, selectedPlatform: null };
        
        return {
          apis: {
            ...state.apis,
            imageGen: {
              ...imageGen,
              selectedPlatform: platformId,
            },
          },
        };
      }),

      // ===== 重置所有配置 =====
      resetSettings: () => set({
        apis: {
          copywriting: {
            platforms: {
              volcano: {
                baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
                apiKey: '',
                model: '',
                enabled: false,
              },
              deepseek: {
                baseUrl: 'https://api.deepseek.com',
                apiKey: '',
                model: 'deepseek-chat',
                enabled: false,
              },
              aliyun: {
                baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
                apiKey: '',
                model: 'qwen-plus',
                enabled: false,
              },
            },
            selectedPlatform: null,
          },
          imageGen: {
            platforms: {
              comfyui: {
                baseUrl: 'http://127.0.0.1:8188',
                enabled: false,
              },
              runninghub: {
                baseUrl: 'https://www.runninghub.cn',
                apiKey: '',
                model: 'rhart-image-n-pro-official',
                enabled: false,
              },
            },
            selectedPlatform: null,
          },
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
      merge: (persistedState, currentState) => {
        // 迁移旧数据格式到新格式
        const merged = { ...currentState, ...persistedState };
        
        // 确保 imageGen 有正确的结构
        if (merged.apis && merged.apis.imageGen) {
          if (!merged.apis.imageGen.platforms) {
            // 如果 imageGen 存在但没有 platforms，迁移旧数据
            const oldImageGen = merged.apis.imageGen;
            merged.apis.imageGen = {
              platforms: {
                comfyui: {
                  baseUrl: oldImageGen.baseUrl || 'http://127.0.0.1:8188',
                  enabled: oldImageGen.enabled || false,
                },
                runninghub: {
                  baseUrl: 'https://www.runninghub.cn',
                  apiKey: '',
                  model: 'rhart-image-n-pro-official',
                  enabled: false,
                },
              },
              selectedPlatform: null,
            };
          }
        } else if (merged.apis) {
          // 如果 imageGen 不存在，创建默认结构
          merged.apis.imageGen = {
            platforms: {
              comfyui: {
                baseUrl: 'http://127.0.0.1:8188',
                enabled: false,
              },
              runninghub: {
                baseUrl: 'https://www.runninghub.cn',
                apiKey: '',
                model: 'rhart-image-n-pro-official',
                enabled: false,
              },
            },
            selectedPlatform: null,
          };
        }
        
        // 确保 copywriting 有正确的结构
        if (merged.apis && merged.apis.copywriting) {
          if (!merged.apis.copywriting.platforms) {
            // 如果 copywriting 存在但没有 platforms，创建默认结构
            merged.apis.copywriting = {
              platforms: {
                volcano: {
                  baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
                  apiKey: '',
                  model: '',
                  enabled: false,
                },
                deepseek: {
                  baseUrl: 'https://api.deepseek.com',
                  apiKey: '',
                  model: 'deepseek-chat',
                  enabled: false,
                },
                aliyun: {
                  baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
                  apiKey: '',
                  model: 'qwen-plus',
                  enabled: false,
                },
              },
              selectedPlatform: null,
            };
          }
        }
        
        return merged;
      },
    }
  )
);

export default useSettingsStore;
