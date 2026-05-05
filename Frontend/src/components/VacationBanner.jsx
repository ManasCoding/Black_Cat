import React from 'react';
import './VacationBanner.css';

export default function VacationBanner() {
  return (
    <section className="vacation-section">
      <div className="container">
        <h2 className="section-title">Explore designs picked for you</h2>
        
        <div className="vacation-banner">
          
          <div className="vacation-content">
            <h2>Enjoy up your vacations<br/>in the best outfit</h2>
            <p>Styles that keep you moving.</p>
            <div className="vacation-actions">
              <button className="btn-shop">Shop Now &rarr;</button>
              <button className="btn-contact">Contact Us &rarr;</button>
            </div>
          </div>
          
          <div className="vacation-images">
            <div className="vacation-pill">
              <img src="https://images.unsplash.com/photo-1520127877998-122c33e8eb38?w=500&h=800&auto=format&fit=crop&q=80" alt="European Vacation 1" />
            </div>
            <div className="vacation-pill">
              <img src="https://images.unsplash.com/photo-1519741497674-611481863552?w=500&h=800&auto=format&fit=crop&q=80" alt="European Vacation 2" />
            </div>
            <div className="vacation-pill">
              <img src="https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=500&h=800&auto=format&fit=crop&q=80" alt="European Vacation 3" />
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
