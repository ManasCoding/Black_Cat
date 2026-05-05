import React from 'react';
import './FeaturesBar.css';

const features = [
  {
    id: 1,
    title: 'Worldwide Shipping',
    desc: 'Get free shipping over ₹5,000.',
    icon: (
      <svg width="40" height="40" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/>
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
      </svg>
    ),
  },
  {
    id: 2,
    title: 'Returns',
    desc: 'Within 30 days for an exchange.',
    icon: (
      <svg width="40" height="40" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" viewBox="0 0 24 24">
        <rect x="1" y="3" width="15" height="13" rx="2"/>
        <path d="M16 8h4l3 4v4h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>
      </svg>
    ),
  },
  {
    id: 3,
    title: 'Online Support',
    desc: 'Top notch customer service.',
    icon: (
      <svg width="40" height="40" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" viewBox="0 0 24 24">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.22h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.08 6.08l1.05-1.05a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
      </svg>
    ),
  },
  {
    id: 4,
    title: 'Flexible Payment',
    desc: 'Pay with Multiple Credit Cards.',
    icon: (
      <svg width="40" height="40" fill="none" stroke="var(--accent-green)" strokeWidth="1.5" viewBox="0 0 24 24">
        <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
        <line x1="1" y1="10" x2="23" y2="10"/>
      </svg>
    ),
  },
];

export default function FeaturesBar() {
  return (
    <section className="features-bar">
      <div className="container">
        <div className="features-grid">
          {features.map(f => (
            <div key={f.id} className="feature-item">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
