import React, { useState, useEffect } from 'react';
import './SpecialOffer.css';

export default function SpecialOffer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0
  });

  // Mock a countdown for visual purposes
  useEffect(() => {
    setTimeLeft({ days: 12, hours: 14, minutes: 20, seconds: 45 });
  }, []);

  return (
    <section className="offer-section">
      <div className="container offer-container">
        
        <div className="offer-card">
          <h4 className="offer-subtitle">SPECIAL OFFER</h4>
          <h2 className="offer-title">Extra Sale 30% off</h2>
          <p className="offer-desc">
            Bucket toy with a contrast colored handle.<br/>
            Perfect for playing on the beach.
          </p>
          
          <div className="countdown">
            <div className="time-block">
              <span className="number">00</span>
            </div>
            <span className="colon">:</span>
            <div className="time-block">
              <span className="number">00</span>
            </div>
            <span className="colon">:</span>
            <div className="time-block">
              <span className="number">00</span>
            </div>
            <span className="colon">:</span>
            <div className="time-block">
              <span className="number">00</span>
            </div>
          </div>
          
          <button className="offer-btn">
            Get only ₹2,499 <span className="arrow">&rarr;</span>
          </button>
        </div>

        <div className="offer-images">
          <div className="img-wrapper back-img">
            <img src="https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&auto=format&fit=crop&q=80" alt="European Mens Fashion" />
          </div>
          <div className="img-wrapper front-img">
            <img src="https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&auto=format&fit=crop&q=80" alt="European Formal Suit" />
          </div>
          <div className="badge-save">
            <span>Save</span>
            <strong>30%</strong>
          </div>
        </div>

      </div>
    </section>
  );
}
