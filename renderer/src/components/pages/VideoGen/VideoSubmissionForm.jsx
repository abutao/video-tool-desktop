// renderer/src/components/pages/VideoGen/VideoSubmissionForm.jsx
import React, { useState, useEffect } from 'react';
import { Upload, Music, Settings, Zap, ChevronDown } from 'lucide-react';
import ClayButton from '../../ClayButton';

const VideoSubmissionForm = ({ onSubmit, selectedMaterial, apiConfig }) => {
  const [formData, setFormData] = useState({
    productName: '',
    platform: 'yunwu',
    duration: 15,
    resolution: '1920x1080',
    fps: 30,
    useBGM: true,
    bgmType: 'upbeat',
    watermark: true,
    outputFormat: 'mp4'
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedText, setSelectedText] = useState(null);
  const [showApiParams, setShowApiParams] = useState(false);
  const [calculatedApiParams, setCalculatedApiParams] = useState({});

  // 根据配置计算API参数
  const calculateApiParams = () => {
    if (!apiConfig) return {};
    
    const params = {};
    const mapping = apiConfig.createMapping || {};
    const defaults = apiConfig.defaults || {};
    const transformers = apiConfig.transformers || {};
    
    // 处理每个映射规则
    Object.entries(mapping).forEach(([apiField, mappingRule]) => {
      if (mappingRule.startsWith('fixed:')) {
        // 固定值
        params[apiField] = mappingRule.replace('fixed:', '');
      } else if (mappingRule.startsWith('dynamic:')) {
        // 动态计算
        const dynamicType = mappingRule.replace('dynamic:', '');
        params[apiField] = calculateDynamicValue(dynamicType);
      } else if (mappingRule.includes('[*]')) {
        // 数组映射
        params[apiField] = extractArrayValues(mappingRule);
      } else if (mappingRule.startsWith('form.')) {
        // 表单字段映射
        const field = mappingRule.replace('form.', '');
        params[apiField] = applyTransformer(field, formData[field]);
      } else {
        // 其他映射规则
        params[apiField] = mappingRule;
      }
    });
    
    // 填充默认值
    Object.entries(defaults).forEach(([field, value]) => {
      if (!params[field]) {
        params[field] = value;
      }
    });
    
    return params;
  };

  // 应用转换器
  const applyTransformer = (field, value) => {
    const transformers = apiConfig.transformers || {};
    
    switch (field) {
      case 'resolutionToSize':
        return transformers.resolutionToSize?.[formData.resolution] || 'large';
      case 'duration':
        return transformers.durationMapping?.[value] || value;
      default:
        return value;
    }
  };

  // 计算动态值
  const calculateDynamicValue = (type) => {
    switch (type) {
      case 'resolution':
        // 根据分辨率判断横竖屏
        const [width, height] = formData.resolution.split('x').map(Number);
        return width < height ? 'portrait' : 'landscape';
      default:
        return type;
    }
  };

  // 提取数组值
  const extractArrayValues = (mappingRule) => {
    if (mappingRule === 'materials.images[*].url') {
      return selectedImages.map(img => img.url || img.thumbnail);
    }
    return [];
  };

  // 更新计算的API参数
  useEffect(() => {
    const params = calculateApiParams();
    setCalculatedApiParams(params);
  }, [formData, selectedImages, apiConfig]);

  // 提交表单时包含API参数
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const taskData = {
      ...formData,
      apiParams: calculatedApiParams, // 包含计算好的API参数
      materials: {
        images: selectedImages,
        text: selectedText,
        timestamp: new Date().toISOString()
      },
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    onSubmit(taskData);
    
    // 重置表单
    setFormData({
      productName: '',
      platform: 'yunwu',
      duration: 15,
      resolution: '1920x1080',
      fps: 30,
      useBGM: true,
      bgmType: 'upbeat',
      watermark: true,
      outputFormat: 'mp4'
    });
    setSelectedImages([]);
    setSelectedText(null);
  };

  return (
    <form onSubmit={handleSubmit} className="video-submission-form clay-card p-6">
      {/* ... 原有的表单内容 ... */}
      
      {/* API参数预览区域 */}
      <div className="api-params-preview mt-6">
        <button
          type="button"
          onClick={() => setShowApiParams(!showApiParams)}
          className="preview-toggle"
        >
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            {showApiParams ? '隐藏' : '显示'}API参数
            <ChevronDown className={`w-4 h-4 transition-transform ${showApiParams ? 'rotate-180' : ''}`} />
          </span>
        </button>
        
        {showApiParams && (
          <div className="params-preview-content">
            <div className="params-grid">
              {Object.entries(calculatedApiParams).map(([key, value]) => (
                <div key={key} className="param-item">
                  <span className="param-key">{key}:</span>
                  <span className="param-value">
                    {Array.isArray(value) 
                      ? `[${value.length}个元素]`
                      : JSON.stringify(value)}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="params-raw mt-4">
              <h4 className="font-medium mb-2">原始API请求:</h4>
              <pre className="text-sm bg-card rounded p-3 overflow-auto">
                {JSON.stringify({
                  url: `${apiConfig?.baseUrl || 'https://yunwu.ai'}/v1/video/create`,
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiConfig?.apiKey ? '***' : '未设置'}`
                  },
                  body: calculatedApiParams
                }, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
      
      {/* ... 表单其他部分 ... */}
    </form>
  );
};

export default VideoSubmissionForm;