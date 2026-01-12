import React from 'react';
import { Video, Sparkles, ArrowRight } from 'lucide-react';

const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-container">
        <div className="hero-content">
          <div className="hero-badge">
            <Sparkles size={16} />
            <span>AI 驱动的视频生成平台</span>
          </div>
          
          <h1 className="hero-title">
            轻松创作
            <span className="text-gradient">专业视频</span>
            <br />
            从文案到成片，全流程自动化
          </h1>
          
          <p className="hero-description">
            集成 AI 文案生成、图片创作、视频制作于一体，让内容创作变得简单高效。
            无需专业技能，只需几分钟，即可生成专业级营销视频。
          </p>
          
          <div className="hero-actions">
            <button className="hero-cta primary">
              免费开始
              <ArrowRight size={20} />
            </button>
            <button className="hero-cta secondary">
              观看演示
              <Video size={20} />
            </button>
          </div>
          
          <div className="hero-stats">
            <div className="stat-item">
              <div className="stat-value">10K+</div>
              <div className="stat-label">用户信赖</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">100K+</div>
              <div className="stat-label">视频已生成</div>
            </div>
            <div className="stat-divider" />
            <div className="stat-item">
              <div className="stat-value">5分钟</div>
              <div className="stat-label">平均生成时间</div>
            </div>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="hero-card showcase-card">
            <div className="card-header">
              <div className="card-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
            <div className="card-content">
              <div className="video-preview-placeholder">
                <Video size={48} />
                <p>视频预览</p>
              </div>
            </div>
          </div>
          <div className="floating-badge badge-1">
            <Sparkles size={16} />
            <span>AI 智能生成</span>
          </div>
          <div className="floating-badge badge-2">
            <Video size={16} />
            <span>高清输出</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
