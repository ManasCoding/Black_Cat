import React from 'react';
import './ProductGrid.css';

const products = [
  { id: 1, image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=600&h=800&auto=format&fit=crop&q=80', label: null },
  { id: 2, image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=800&auto=format&fit=crop&q=80', label: null },
  { id: 3, image: 'https://images.unsplash.com/photo-1491336477066-31156b5e4f35?w=600&h=800&auto=format&fit=crop&q=80', label: { text: 'Hot', type: 'hot' } },
  { id: 4, image: 'https://images.unsplash.com/photo-1543132220-4bf3de6e10ae?w=600&h=800&auto=format&fit=crop&q=80', label: { text: '-10%', type: 'discount' }, label2: { text: 'Hot', type: 'hot' } },
];

export default function ProductGrid() {
  return (
    <section className="product-section">
      <div className="container">
        <h2 className="section-title">T-shirt Printing for Everyone</h2>
        <div className="product-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <div className="image-container">
                <img src={product.image} alt={`Product ${product.id}`} />
                <div className="labels">
                  {product.label && (
                    <span className={`label ${product.label.type}`}>{product.label.text}</span>
                  )}
                  {product.label2 && (
                    <span className={`label ${product.label2.type}`}>{product.label2.text}</span>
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
