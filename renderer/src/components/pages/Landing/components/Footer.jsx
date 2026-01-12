import React from 'react';
import { Video, Mail, Github, Twitter } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer-section">
      <div className="footer-container">
        <div className="footer-main">
          <div className="footer-brand">
            <div className="footer-logo">
              <Video size={24} />
              <span>视频生成工具</span>
            </div>
            <p className="footer-tagline">
              AI 驱动的专业视频创作平台，让内容创作变得简单高效。
            </p>
          </div>
          
          <div className="footer-links">
            <div className="footer-column">
              <h4 className="footer-column-title">产品</h4>
              <ul className="footer-link-list">
                <li><a href="#features">功能特性</a></li>
                <li><a href="#pricing">定价</a></li>
                <li><a href="#testimonials">客户案例</a></li>
                <li><a href="#updates">更新日志</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4 className="footer-column-title">支持</h4>
              <ul className="footer-link-list">
                <li><a href="#docs">文档中心</a></li>
                <li><a href="#api">API 文档</a></li>
                <li><a href="#faq">常见问题</a></li>
                <li><a href="#contact">联系我们</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4 className="footer-column-title">公司</h4>
              <ul className="footer-link-list">
                <li><a href="#about">关于我们</a></li>
                <li><a href="#blog">博客</a></li>
                <li><a href="#careers">招聘</a></li>
                <li><a href="#privacy">隐私政策</a></li>
              </ul>
            </div>
            
            <div className="footer-column">
              <h4 className="footer-column-title">关注我们</h4>
              <div className="footer-social">
                <a href="#" className="social-link" aria-label="Email">
                  <Mail size={20} />
                </a>
                <a href="#" className="social-link" aria-label="GitHub">
                  <Github size={20} />
                </a>
                <a href="#" className="social-link" aria-label="Twitter">
                  <Twitter size={20} />
                </a>
              </div>
            </div>
          </div>
        </div>
        
        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2024 视频生成工具. 保留所有权利.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
