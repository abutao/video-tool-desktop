import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * 素材库状态管理
 * 管理提示词模板、角色库、场景库、工作流模板
 */
const useMaterialStore = create(
  persist(
    (set, get) => ({
      // ===== 提示词模板 =====
      promptTemplates: [],
      selectedPromptTemplate: null,

      // ===== 角色库 =====
      roles: [],
      selectedRole: null,

      // ===== 场景库 =====
      scenes: [],
      selectedScene: null,

      // ===== 工作流模板 =====
      workflows: [],
      selectedWorkflow: null,

      // ===== 提示词模板操作 =====
      addPromptTemplate: (template) => set((state) => ({
        promptTemplates: [...state.promptTemplates, {
          ...template,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        }],
      })),

      updatePromptTemplate: (id, updates) => set((state) => ({
        promptTemplates: state.promptTemplates.map(t =>
          t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
        ),
      })),

      deletePromptTemplate: (id) => set((state) => ({
        promptTemplates: state.promptTemplates.filter(t => t.id !== id),
        selectedPromptTemplate: state.selectedPromptTemplate?.id === id ? null : state.selectedPromptTemplate,
      })),

      selectPromptTemplate: (id) => set((state) => ({
        selectedPromptTemplate: state.promptTemplates.find(t => t.id === id) || null,
      })),

      importPromptTemplates: (templates) => set((state) => ({
        promptTemplates: [...state.promptTemplates, ...templates],
      })),

      exportPromptTemplates: () => {
        const templates = get().promptTemplates;
        const dataStr = JSON.stringify(templates, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `prompt-templates-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
      },

      // ===== 角色库操作 =====
      addRole: (role) => set((state) => ({
        roles: [...state.roles, {
          ...role,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        }],
      })),

      updateRole: (id, updates) => set((state) => ({
        roles: state.roles.map(r =>
          r.id === id ? { ...r, ...updates, updatedAt: new Date().toISOString() } : r
        ),
      })),

      deleteRole: (id) => set((state) => ({
        roles: state.roles.filter(r => r.id !== id),
        selectedRole: state.selectedRole?.id === id ? null : state.selectedRole,
      })),

      selectRole: (id) => set((state) => ({
        selectedRole: state.roles.find(r => r.id === id) || null,
      })),

      searchRoles: (keyword) => {
        const roles = get().roles;
        if (!keyword) return roles;
        return roles.filter(r =>
          r.name?.toLowerCase().includes(keyword.toLowerCase()) ||
          r.tags?.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
        );
      },

      // ===== 场景库操作 =====
      addScene: (scene) => set((state) => ({
        scenes: [...state.scenes, {
          ...scene,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        }],
      })),

      updateScene: (id, updates) => set((state) => ({
        scenes: state.scenes.map(s =>
          s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
        ),
      })),

      deleteScene: (id) => set((state) => ({
        scenes: state.scenes.filter(s => s.id !== id),
        selectedScene: state.selectedScene?.id === id ? null : state.selectedScene,
      })),

      selectScene: (id) => set((state) => ({
        selectedScene: state.scenes.find(s => s.id === id) || null,
      })),

      searchScenes: (keyword) => {
        const scenes = get().scenes;
        if (!keyword) return scenes;
        return scenes.filter(s =>
          s.name?.toLowerCase().includes(keyword.toLowerCase()) ||
          s.tags?.some(tag => tag.toLowerCase().includes(keyword.toLowerCase()))
        );
      },

      // ===== 工作流模板操作 =====
      addWorkflow: (workflow) => set((state) => ({
        workflows: [...state.workflows, {
          ...workflow,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        }],
      })),

      updateWorkflow: (id, updates) => set((state) => ({
        workflows: state.workflows.map(w =>
          w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w
        ),
      })),

      deleteWorkflow: (id) => set((state) => ({
        workflows: state.workflows.filter(w => w.id !== id),
        selectedWorkflow: state.selectedWorkflow?.id === id ? null : state.selectedWorkflow,
      })),

      selectWorkflow: (id) => set((state) => ({
        selectedWorkflow: state.workflows.find(w => w.id === id) || null,
      })),

      importWorkflow: (workflowData) => set((state) => ({
        workflows: [...state.workflows, {
          ...workflowData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
        }],
      })),

      // ===== 清空所有数据 =====
      clearAllMaterials: () => set({
        promptTemplates: [],
        selectedPromptTemplate: null,
        roles: [],
        selectedRole: null,
        scenes: [],
        selectedScene: null,
        workflows: [],
        selectedWorkflow: null,
      }),
    }),
    {
      name: 'material-storage',
      partialize: (state) => ({
        promptTemplates: state.promptTemplates,
        roles: state.roles,
        scenes: state.scenes,
        workflows: state.workflows,
      }),
    }
  )
);

export default useMaterialStore;
