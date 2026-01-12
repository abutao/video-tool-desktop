import React from 'react';
import { Check, Zap, Crown, Building2 } from 'lucide-react';

const Pricing = () => {
  const plans = [
    {
      name: '基础版',
      icon: Zap,
      price: '¥99',
      period: '/月',
      description: '适合个人创作者和小团队',
      features: [
        '每月 100 个视频生成',
        '基础 AI 文案模板',
        '标准图片生成',
        '任务列表管理',
        '基础素材库',
        '社区支持'
      ],
      popular: false,
      color: 'coral'
    },
    {
      name: '专业版',
      icon: Crown,
      price: '¥299',
      period: '/月',
      description: '适合专业内容团队',
      features: [
        '每月 500 个视频生成',
        '高级 AI 文案模板',
        '高清图片生成',
        '批量任务处理',
        '完整素材库',
        '图床自动上传',
        '优先技术支持',
        'API 接入支持'
      ],
      popular: true,
      color: 'mint'
    },
    {
      name: '企业版',
      icon: Building2,
      price: '定制',
      period: '',
      description: '适合大型企业定制需求',
      features: [
        '无限视频生成',
        '定制化 AI 模型',
        '私有化部署',
        '专属客户经理',
        'SLA 服务保障',
        '数据安全保障',
        '定制化开发',
        '7x24 技术支持'
      ],
      popular: false,
      color: 'pink'
    }
  ];

  return (
    <section className="pricing-section">
      <div className="pricing-container">
        <div className="section-header">
          <h2 className="section-title">简单透明的定价</h2>
          <p className="section-description">
            选择适合您的计划，随时可升级或降级
          </p>
        </div>
        
        <div className="pricing-grid">
          {plans.map((plan, index) => {
            const Icon = plan.icon;
            return (
              <div 
                key={index} 
                className={`pricing-card ${plan.color} ${plan.popular ? 'popular' : ''}`}
              >
                {plan.popular && (
                  <div className="popular-badge">最受欢迎</div>
                )}
                
                <div className="pricing-header">
                  <div className="pricing-icon">
                    <Icon size={32} />
                  </div>
                  <h3 className="pricing-name">{plan.name}</h3>
                  <p className="pricing-description">{plan.description}</p>
                </div>
                
                <div className="pricing-price">
                  <span className="price-value">{plan.price}</span>
                  <span className="price-period">{plan.period}</span>
                </div>
                
                <ul className="pricing-features">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="feature-item">
                      <Check size={18} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <button className={`pricing-cta ${plan.color}`}>
                  {plan.name === '企业版' ? '联系销售' : '立即开始'}
                </button>
              </div>
            );
          })}
        </div>
        
        <div className="pricing-note">
          <p>所有计划均支持 14 天免费试用，无需信用卡</p>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
