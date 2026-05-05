import React from 'react';
import './Testimonials.css';

const reviews = [
  {
    id: 1,
    name: 'Julian Schmidt',
    role: 'Web Designer',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&auto=format&fit=crop&q=80',
    text: 'Ratione quo ducimus minus corporis dolor sunt omnis. Aspernatur ipsam provident sed quis dolores ut veniam vitae. Rem sed eius non.'
  },
  {
    id: 2,
    name: 'Elena Rossi',
    role: 'Developer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&auto=format&fit=crop&q=80',
    text: 'Ullam reprehenderit qui repudiandae ex. Debitis similique voluptatum nisi libero odio consectetur eaque et. Molestiae esse eius sed error.'
  },
  {
    id: 3,
    name: 'Marcus Weber',
    role: 'Director',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&auto=format&fit=crop&q=80',
    text: 'Ullam reprehenderit qui repudiandae ex. Debitis similique voluptatum nisi libero odio consectetur eaque et. Molestiae esse eius sed error.'
  },
  {
    id: 4,
    name: 'Sophie Laurent',
    role: 'Copy Writer',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&auto=format&fit=crop&q=80',
    text: 'Ullam reprehenderit qui repudiandae ex. Debitis similique voluptatum nisi libero odio consectetur eaque et. Molestiae esse eius sed error.'
  }
];

const StarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="#facc15" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
  </svg>
);

export default function Testimonials() {
  return (
    <section className="testimonials-section">
      <div className="container">
        <h2 className="section-title">What people say</h2>
        <div className="testimonials-grid">
          {reviews.map((review) => (
            <div key={review.id} className="testimonial-card">
              <div className="stars">
                <StarIcon /><StarIcon /><StarIcon /><StarIcon /><StarIcon />
              </div>
              <p className="review-text">{review.text}</p>
              <div className="reviewer">
                <img src={review.avatar} alt={review.name} className="reviewer-avatar" />
                <div className="reviewer-info">
                  <h4>{review.name}</h4>
                  <span>{review.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
