import React, { useState, useEffect } from 'react';
import './ProductGrid.css';

export default function ProductGrid() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:7000/api/products');
        if (res.ok) {
          const data = await res.json();
          setProducts(data.slice(0, 4)); // Show first 4 products
        }
      } catch (error) {
        console.error('Error fetching products for grid:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return <div className="container" style={{padding: '4rem', textAlign: 'center', color: 'rgba(255,255,255,0.4)'}}>Loading...</div>;

  return (
    <section className="product-section">
      <div className="container">
        <h2 className="section-title">T-shirt Printing for Everyone</h2>
        <div className="product-grid">
          {products.map(product => (
            <div key={product._id} className="product-card">
              <div className="image-container">
                <img 
                  src={product.image && product.image !== 'no-image.jpg' ? product.image : 'https://via.placeholder.com/600x800?text=No+Image'} 
                  alt={product.name} 
                />
                <div className="labels">
                  {product.category && (
                    <span className="label hot">{product.category}</span>
                  )}
                </div>
              </div>
              <div className="product-info-minimal" style={{ marginTop: '1rem', textAlign: 'center' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: 'white' }}>{product.name}</h3>
                <p style={{ color: 'var(--accent-violet)', fontWeight: 'bold' }}>₹{product.price.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
