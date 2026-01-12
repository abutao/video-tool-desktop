import React from 'react';
import { Star, Quote } from 'lucide-react';

const Testimonials = () => {
  const testimonials = [
    {
      name: '张明',
      role: '电商运营总监',
      company: '某知名电商公司',
      content: '之前制作一个营销视频需要团队协作好几天，现在用这个工具，我一个人几分钟就能完成。效率提升了 10 倍不止！',
      rating: 5,
      avatar: 'ZM'
    },
    {
      name: '李华',
      role: '内容创作者',
      company: '自媒体工作室',
      content: 'AI 生成的文案质量很高，图片和视频的批量处理功能特别适合我们这种需要大量内容的场景。强烈推荐！',
      rating: 5,
      avatar: 'LH'
    },
    {
      name: '王芳',
      role: '市场经理',
      company: '科技公司',
      content: '从文案到视频的全流程自动化，让我们可以专注于内容策略，而不是执行细节。ROI 非常明显。',
      rating: 5,
      avatar: 'WF'
    }
  ];

  return (
    <section className="testimonials-section">
      <div className="testimonials-container">
        <div className="section-header">
          <h2 className="section-title">用户真实评价</h2>
          <p className="section-description">
            已有 10,000+ 用户选择我们
          </p>
        </div>
        
        <div className="testimonials-grid">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar">
                  {testimonial.avatar}
                </div>
                <div className="testimonial-info">
                  <h4 className="testimonial-name">{testimonial.name}</h4>
                  <p className="testimonial-role">{testimonial.role}</p>
                  <p className="testimonial-company">{testimonial.company}</p>
                </div>
                <Quote size={24} className="quote-icon" />
              </div>
              
              <div className="testimonial-rating">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star key={i} size={16} fill="currentColor" />
                ))}
              </div>
              
              <p className="testimonial-content">{testimonial.content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
