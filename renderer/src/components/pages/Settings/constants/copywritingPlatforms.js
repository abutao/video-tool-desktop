import { Flame, Brain, Cloud } from 'lucide-react';

/**
 * 文案生成API平台配置
 */
export const copywritingPlatforms = [
  {
    id: 'volcano',
    name: '火山方舟',
    icon: Flame,
    description: '火山引擎方舟推理平台，支持语言模型和多模态模型',
    fields: [
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        placeholder: 'https://ark.cn-beijing.volces.com/api/v3',
        defaultValue: 'https://ark.cn-beijing.volces.com/api/v3',
        required: true,
        helpText: 'API服务地址，可根据业务所在地域进行配置',
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: '请输入您的API密钥',
        required: true,
        helpText: '从火山引擎控制台获取的API密钥',
      },
      {
        key: 'model',
        label: '推理接入点ID',
        type: 'text',
        placeholder: 'ep-20251212220312-qrllk',
        required: true,
        helpText: '您创建的方舟推理接入点ID，格式如：ep-xxxxxxxxxx-xxxxx',
      },
    ],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    icon: Brain,
    description: 'DeepSeek AI语言模型，与OpenAI兼容的API格式',
    fields: [
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        placeholder: 'https://api.deepseek.com',
        defaultValue: 'https://api.deepseek.com',
        required: true,
        helpText: 'API服务地址，也可使用 https://api.deepseek.com/v1',
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: '请输入您的API密钥',
        required: true,
        helpText: '从DeepSeek官网申请的API密钥',
      },
      {
        key: 'model',
        label: '模型',
        type: 'select',
        defaultValue: 'deepseek-chat',
        required: true,
        options: [
          { value: 'deepseek-chat', label: 'DeepSeek Chat (非思考模式)' },
          { value: 'deepseek-reasoner', label: 'DeepSeek Reasoner (思考模式)' },
        ],
        helpText: 'deepseek-chat对应DeepSeek-V3.2的非思考模式，deepseek-reasoner对应思考模式',
      },
    ],
  },
  {
    id: 'aliyun',
    name: '阿里云百炼',
    icon: Cloud,
    description: '阿里云通义千问大模型，支持文本和图文接口',
    fields: [
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        placeholder: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        defaultValue: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
        required: true,
        helpText: '阿里云百炼API服务地址',
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: '请输入您的API密钥',
        required: true,
        helpText: '从阿里云百炼控制台获取的API密钥（DASHSCOPE_API_KEY）',
      },
      {
        key: 'model',
        label: '模型',
        type: 'select',
        defaultValue: 'qwen-plus',
        required: true,
        options: [
          { value: 'qwen-plus', label: 'Qwen Plus (文本模型)' },
          { value: 'qwen-max', label: 'Qwen Max (文本模型)' },
          { value: 'qwen-turbo', label: 'Qwen Turbo (文本模型)' },
          { value: 'qwen-vl-plus', label: 'Qwen VL Plus (图文模型)' },
          { value: 'qwen-vl-max', label: 'Qwen VL Max (图文模型)' },
        ],
        helpText: '选择通义千问模型，文本模型用于纯文本，图文模型支持图片输入',
      },
    ],
  },
];
