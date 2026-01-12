import { Server, Image as ImageIcon } from 'lucide-react';

/**
 * 图片生成API平台配置
 */
export const imageGenPlatforms = [
  {
    id: 'comfyui',
    name: 'ComfyUI',
    icon: Server,
    description: '本地ComfyUI服务，支持自定义工作流',
    fields: [
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        placeholder: 'http://127.0.0.1:8188',
        defaultValue: 'http://127.0.0.1:8188',
        required: true,
        helpText: 'ComfyUI服务地址，默认本地服务',
      },
    ],
  },
  {
    id: 'runninghub',
    name: 'RunningHub',
    icon: ImageIcon,
    description: 'RunningHub全能图片生成服务，支持文生图',
    fields: [
      {
        key: 'baseUrl',
        label: 'Base URL',
        type: 'text',
        placeholder: 'https://www.runninghub.cn',
        defaultValue: 'https://www.runninghub.cn',
        required: true,
        helpText: 'RunningHub API服务地址',
      },
      {
        key: 'apiKey',
        label: 'API Key',
        type: 'password',
        placeholder: '请输入您的API密钥',
        required: true,
        helpText: '从RunningHub获取的API密钥，用于Authorization Bearer token',
      },
      {
        key: 'model',
        label: '模型类型',
        type: 'select',
        defaultValue: 'rhart-image-n-pro-official',
        required: true,
        options: [
          { value: 'rhart-image-n-pro-official', label: '全能图片PRO-官方' },
          { value: 'rhart-image-g-1.5', label: '全能图片G-1.5' },
        ],
        helpText: '选择图片生成模型类型',
      },
    ],
  },
];
