import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './ProductGrid.css';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch('http://localhost:7000/api/products');
        if (res.ok) {
          const data = await res.json();
          // Sort by newest first and take 4
          const sorted = data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 4);
          setProducts(sorted);
        }
      } catch (error) {
        console.error('Error fetching featured products:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  if (loading) return <div className="container" style={{padding: '4rem', textAlign: 'center', color: 'rgba(255,255,255,0.4)'}}>Loading...</div>;

  return (
    <section className="product-section" style={{ backgroundColor: '#fff', paddingTop: '4rem' }}>
      <div className="container">
        <h2 className="section-title">Featured products</h2>
        <div className="product-grid">
          {products.map(product => (
            <div key={product._id} className="product-card">
              <Link to={`/product/${product._id}`} className="image-container">
                <img 
                  src={product.image && product.image !== 'no-image.jpg' ? product.image : 'https://via.placeholder.com/600x800?text=No+Image'} 
                  alt={product.name} 
                />
                <div className="labels">
                  <span className="label new">New</span>
                </div>
              </Link>
              <div className="product-info-minimal" style={{ marginTop: '1rem', textAlign: 'center' }}>
                <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem', color: '#333' }}>{product.name}</h3>
                <p style={{ color: 'var(--accent-violet)', fontWeight: 'bold' }}>₹{product.price.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
