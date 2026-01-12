import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

const CTA = () => {
  return (
    <section className="cta-section">
      <div className="cta-container">
        <div className="cta-content">
          <div className="cta-badge">
            <Sparkles size={16} />
            <span>立即开始免费试用</span>
          </div>
          
          <h2 className="cta-title">
            准备好开始创作了吗？
          </h2>
          
          <p className="cta-description">
            无需信用卡，14 天免费试用。几分钟即可生成您的第一个专业视频。
          </p>
          
          <div className="cta-actions">
            <button className="cta-button primary">
              免费开始试用
              <ArrowRight size={20} />
            </button>
            <button className="cta-button secondary">
              联系销售团队
            </button>
          </div>
          
          <div className="cta-features">
            <div className="cta-feature">
              <CheckIcon />
              <span>14 天免费试用</span>
            </div>
            <div className="cta-feature">
              <CheckIcon />
              <span>无需信用卡</span>
            </div>
            <div className="cta-feature">
              <CheckIcon />
              <span>随时可取消</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <path
      d="M16.667 5L7.5 14.167 3.333 10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default CTA;
