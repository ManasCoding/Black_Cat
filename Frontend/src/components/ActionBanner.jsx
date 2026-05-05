import React from 'react';
import './ActionBanner.css';

export default function ActionBanner() {
  return (
    <section className="banner-section">
      <div className="container">
        <div className="banner-wrapper">
          <img 
            className="banner-bg" 
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&auto=format&fit=crop&q=80" 
            alt="Design Studio" 
          />
          <div className="banner-overlay"></div>
          
          <div className="banner-content">
            <h2>Bring your ideas to<br/>life in minute!</h2>
            <p>Vivamus sed sem scelerisque arcu tristique rhoncus</p>
            <button className="banner-btn">Get Started Today</button>
          </div>
        </div>
      </div>
    </section>
  );
}
