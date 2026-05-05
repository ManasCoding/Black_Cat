import React from 'react';
import './Hero.css';
import hero1 from '../assets/hero1.png';
import hero2 from '../assets/hero2.png';

export default function Hero() {
  return (
    <section className="hero-section">
      <div className="container hero-container">
        <div className="hero-content">
          <h1>New collections for summer</h1>

          <div className="badge-row">
            <div className="icon-circle">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
            </div>
            <h2>Formal wear</h2>
          </div>

          <form className="email-form">
            <input type="email" placeholder="Your email address" required />
            <button type="submit" aria-label="Submit">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
            </button>
          </form>

          <div className="stats-row">
            <div className="stat">
              <h3>12k+</h3>
              <p>Collections</p>
            </div>
            <div className="stat">
              <h3>26k+</h3>
              <p>Items trusted to deliver</p>
            </div>
          </div>
        </div>

        <div className="hero-images">
          <div className="image-wrapper img-back">
            <img src={hero1} alt="European Formal Wear 1" />
          </div>
          <div className="image-wrapper img-front">
            <img src={hero2} alt="European Formal Wear 2" />
          </div>
          <div className="circle-badge">
            <span className="badge-text-small">Products</span>
            <span className="badge-text-large">3000+</span>
          </div>
        </div>
      </div>
    </section>
  );
}
