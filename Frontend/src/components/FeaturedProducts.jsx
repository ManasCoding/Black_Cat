import React from 'react';
import './ProductGrid.css'; // reusing base grid css

const products = [
  { id: 1, image: 'https://images.unsplash.com/photo-1507679799987-c7377f386b03?w=600&h=800&auto=format&fit=crop&q=80', label: { text: 'New', type: 'new' } },
  { id: 2, image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&h=800&auto=format&fit=crop&q=80', label: { text: 'Sale!', type: 'discount' } },
  { id: 3, image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&auto=format&fit=crop&q=80', label: { text: 'New', type: 'new' } },
  { id: 4, image: 'https://images.unsplash.com/photo-1543132220-4bf3de6e10ae?w=600&h=800&auto=format&fit=crop&q=80', label: { text: 'Hot', type: 'hot' } },
];

export default function FeaturedProducts() {
  return (
    <section className="product-section" style={{ backgroundColor: '#fff', paddingTop: '4rem' }}>
      <div className="container">
        <h2 className="section-title">Featured products</h2>
        <div className="product-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <div className="image-container">
                <img src={product.image} alt={`Featured product ${product.id}`} />
                <div className="labels">
                  {product.label && (
                    <span className={`label ${product.label.type}`}>{product.label.text}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
