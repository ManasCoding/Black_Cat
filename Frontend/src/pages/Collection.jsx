import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import './CommonPages.css';

const Collection = () => {
    const [collections, setCollections] = useState([]);
    const [selectedCollection, setSelectedCollection] = useState(null);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [loadingMap, setLoadingMap] = useState({});
    const [toast, setToast] = useState({ show: false, message: '' });

    const { addToCart } = useCart();
    const { token, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const res = await fetch('http://localhost:7000/api/products');
                if (res.ok) {
                    const data = await res.json();
                    // Derive unique collection names
                    const uniqueNames = [...new Set(data.map(p => p.collectionName))].filter(Boolean);
                    const collectionData = uniqueNames.map((name, index) => ({
                        id: index + 1,
                        name: name,
                        items: data.filter(p => p.collectionName === name).length,
                        image: data.find(p => p.collectionName === name)?.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80'
                    }));
                    setCollections(collectionData);
                }
            } catch (error) {
                console.error('Error fetching initial collection data:', error);
            } finally {
                setInitialLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    const fetchCollectionProducts = async (collectionName) => {
        setLoading(true);
        setSelectedCollection(collectionName);
        try {
            const res = await fetch(`http://localhost:7000/api/products?collectionName=${encodeURIComponent(collectionName)}`);
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error('Error fetching collection products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        addToCart(product);
        setToast({ show: true, message: `${product.name} added to cart!` });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    const handleBuyNow = async (product) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }

        setLoadingMap(prev => ({ ...prev, [product._id]: true }));
        try {
            const orderData = {
                orderItems: [{
                    name: product.name,
                    quantity: 1,
                    image: product.image,
                    price: product.price,
                    product: product._id
                }],
                itemsPrice: product.price,
                taxPrice: 0,
                shippingPrice: 0,
                totalPrice: product.price
            };

            const res = await fetch('http://localhost:7000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            if (res.ok) {
                navigate('/orders');
            } else {
                const data = await res.json();
                alert(data.message || 'Order failed');
            }
        } catch (error) {
            console.error('Buy Now error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setLoadingMap(prev => ({ ...prev, [product._id]: false }));
        }
    };

    return (
        <div className="collection-page">
            {toast.show && <div className="cart-toast">{toast.message}</div>}

            <div className="page-header">
                <h1>{selectedCollection ? selectedCollection : 'Our Collections'}</h1>
                <p>
                    {selectedCollection 
                        ? `Explore the exclusive pieces in our ${selectedCollection} collection.` 
                        : 'Explore our curated selections of premium apparel and accessories designed for the modern lifestyle.'}
                </p>
                {selectedCollection && (
                    <button 
                        className="clear-cart-btn" 
                        style={{ marginTop: '2rem' }}
                        onClick={() => setSelectedCollection(null)}
                    >
                        ← Back to Collections
                    </button>
                )}
            </div>

            <div className="section-container">
                {initialLoading ? (
                    <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '4rem' }}>Loading collections...</p>
                ) : !selectedCollection ? (
                    <div className="collection-grid">
                        {collections.length === 0 ? (
                            <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '4rem', gridColumn: '1/-1' }}>No collections found in database.</p>
                        ) : (
                            collections.map(item => (
                                <div 
                                    key={item.id} 
                                    className="collection-card"
                                    onClick={() => fetchCollectionProducts(item.name)}
                                >
                                    <img src={item.image} alt={item.name} />
                                    <div className="collection-overlay">
                                        <span>{item.items} ITEMS</span>
                                        <h2>{item.name}</h2>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                ) : (
                    <div className="collection-products">
                        {loading ? (
                            <p style={{ color: 'var(--text-light)', textAlign: 'center', padding: '4rem' }}>Loading collection...</p>
                        ) : products.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '4rem' }}>
                                <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>No products found in this collection yet.</p>
                                <button className="talk-btn" onClick={() => setSelectedCollection(null)}>View All Collections</button>
                            </div>
                        ) : (
                            <div className="blog-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                                {products.map(product => (
                                    <div key={product._id} className="blog-post">
                                        <Link to={`/product/${product._id}`} className="blog-img" style={{ height: '350px' }}>
                                            <img
                                                src={product.image && product.image !== 'no-image.jpg'
                                                    ? product.image
                                                    : 'https://via.placeholder.com/400x500?text=No+Image'}
                                                alt={product.name}
                                            />
                                        </Link>
                                        <div className="blog-content" style={{ textAlign: 'center' }}>
                                            <span className="blog-meta">{product.category}</span>
                                            <Link to={`/product/${product._id}`} style={{ textDecoration: 'none' }}>
                                                <h2>{product.name}</h2>
                                            </Link>
                                            <p style={{ fontWeight: '800', color: 'var(--accent-violet)', fontSize: '1.25rem' }}>
                                                ₹{product.price.toLocaleString()}
                                            </p>
                                            <button 
                                                className="talk-btn" 
                                                style={{ width: '100%', marginTop: '1rem' }}
                                                onClick={() => handleAddToCart(product)}
                                            >
                                                Add to Cart
                                            </button>
                                            <button 
                                                className="buy-now-btn"
                                                onClick={() => handleBuyNow(product)}
                                                disabled={loadingMap[product._id]}
                                            >
                                                {loadingMap[product._id] ? 'Processing...' : 'Buy Now'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Collection;
