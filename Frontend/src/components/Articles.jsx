import React from 'react';
import './Articles.css';

const articles = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&auto=format&fit=crop&q=80',
    category: 'Design Services',
    date: 'August 20, 2022',
    title: 'Make yourself happy with our T-shirt customer designer',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&h=600&auto=format&fit=crop&q=80',
    category: 'Print Company',
    date: 'August 20, 2022',
    title: 'Are you ready to make it awesome with us',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=1200&h=600&auto=format&fit=crop&q=80',
    category: 'Print Company',
    date: 'August 20, 2022',
    title: 'The best custom T-shirt designer WordPress theme',
  },
];

export default function Articles() {
  return (
    <section className="articles-section">
      <div className="container articles-container">

        <div className="articles-intro">
          <h2>Articles daily updated</h2>
          <p>Get inspiration, updates, tips, &amp;other assorted awesomeness.</p>
          <a href="#" className="read-link">Read latest articles</a>
        </div>

        <div className="articles-grid">
          {articles.map(article => (
            <div key={article.id} className="article-card">
              <div className="article-img">
                <img src={article.image} alt={article.title} />
              </div>
              <div className="article-meta">
                <span className="article-cat">{article.category}</span>
                <span className="article-date">{article.date}</span>
              </div>
              <h3 className="article-title">{article.title}</h3>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
