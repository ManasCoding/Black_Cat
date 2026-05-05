import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import CheckoutModal from '../components/CheckoutModal';
import './CommonPages.css';

const STATIC_PRODUCTS = [
    { _id: 's1', name: 'Noir Oversized Hoodie', price: 3299, category: 'Apparel', image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80' },
    { _id: 's2', name: 'Stealth Cargo Joggers', price: 3899, category: 'Bottoms', image: 'https://images.unsplash.com/photo-1624371414361-e6e0edccbf1d?auto=format&fit=crop&w=800&q=80' },
    { _id: 's3', name: 'Shadow Essential Tee', price: 1499, category: 'Apparel', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80' },
    { _id: 's4', name: 'Onyx Canvas Tote', price: 899, category: 'Accessories', image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80' },
    { _id: 's5', name: 'Noir Tech Sneakers', price: 6499, category: 'Footwear', image: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80' },
    { _id: 's6', name: 'Obsidian Denim Jacket', price: 5499, category: 'Apparel', image: 'https://images.unsplash.com/photo-1551537482-f20300fc4ea1?auto=format&fit=crop&w=800&q=80' },
    { _id: 's7', name: 'Midnight Knit Beanie', price: 999, category: 'Accessories', image: 'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80' },
    { _id: 's8', name: 'Ink Black Windbreaker', price: 4299, category: 'Outerwear', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80' }
];

const CATEGORIES = ['All Products', 'Apparel', 'Bottoms', 'Outerwear', 'Footwear', 'Accessories', 'Limited Releases'];

const Shop = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedBrands, setSelectedBrands] = useState([]);
    const [selectedColors, setSelectedColors] = useState([]);
    const [priceRange, setPriceRange] = useState(10000); // Max price
    const [toast, setToast] = useState({ show: false, message: '' });
    const [loadingMap, setLoadingMap] = useState({});
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [pendingProduct, setPendingProduct] = useState(null);
    const [checkoutLoading, setCheckoutLoading] = useState(false);
    
    const { addToCart } = useCart();
    const { token, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const searchQuery = searchParams.get('search') || '';

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/products');
            if (!res.ok) throw new Error('API unavailable');
            const data = await res.json();
            // If DB is empty or not connected, fallback to static
            setProducts(data.length > 0 ? data : STATIC_PRODUCTS);
        } catch {
            setProducts(STATIC_PRODUCTS);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = (product) => {
        addToCart(product);
        setToast({ show: true, message: `${product.name} added to cart!` });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    const handleBuyNow = (product) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        setPendingProduct(product);
        setIsModalOpen(true);
    };

    const confirmBuyNow = async (shippingInfo) => {
        const product = pendingProduct;
        setCheckoutLoading(true);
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
                totalPrice: product.price,
                ...shippingInfo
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
                setIsModalOpen(false);
                navigate('/orders');
            } else {
                const data = await res.json();
                alert(data.message || 'Order failed');
            }
        } catch (error) {
            console.error('Buy Now error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setCheckoutLoading(false);
        }
    };

    const filtered = products.filter(p => {
        const catOk = selectedCategories.length === 0 || selectedCategories.includes(p.category);
        const brandOk = selectedBrands.length === 0 || selectedBrands.includes(p.brand);
        const colorOk = selectedColors.length === 0 || selectedColors.includes(p.color);
        const priceOk = p.price <= priceRange;
        const searchOk = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase());
        
        return catOk && brandOk && colorOk && priceOk && searchOk;
    });

    const uniqueCategories = [...new Set(products.map(p => p.category))].filter(Boolean);
    const uniqueBrands = [...new Set(products.map(p => p.brand))].filter(Boolean);
    const uniqueColors = [...new Set(products.map(p => p.color))].filter(Boolean);

    const toggleCategory = (category) => {
        setSelectedCategories(prev => 
            prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
        );
    };

    const toggleBrand = (brand) => {
        setSelectedBrands(prev => 
            prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
        );
    };

    const toggleColor = (color) => {
        setSelectedColors(prev => 
            prev.includes(color) ? prev.filter(c => c !== color) : [...prev, color]
        );
    };

    return (
        <div className="shop-page">
            {toast.show && (
                <div className="cart-toast">
                    {toast.message}
                </div>
            )}
            
            {pendingProduct && (
                <CheckoutModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onConfirm={confirmBuyNow}
                    orderSummary={{
                        itemsPrice: pendingProduct.price,
                        totalPrice: pendingProduct.price
                    }}
                    loading={checkoutLoading}
                />
            )}

            <div className="page-header">
                <h1>Shop All</h1>
                <p>Browse our entire catalog of high-quality essentials. Filter by category to find exactly what you need.</p>
            </div>

            <div className="section-container">
                <div className="shop-layout">
                    <aside className="shop-sidebar">
                        <div className="sidebar-header">
                            <h2>FILTERS</h2>
                        </div>

                        <div className="filter-group">
                            <h3>CATEGORIES</h3>
                            {uniqueCategories.map(category => {
                                const count = products.filter(p => p.category === category).length;
                                return (
                                    <label key={category} className="checkbox-label">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedCategories.includes(category)}
                                            onChange={() => toggleCategory(category)}
                                        />
                                        <span>{category} <span className="count">({count})</span></span>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="filter-group">
                            <div className="filter-header">
                                <h3>BRAND</h3>
                                <button className="search-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                </button>
                            </div>
                            {uniqueBrands.map(brand => {
                                const count = products.filter(p => p.brand === brand).length;
                                return (
                                    <label key={brand} className="checkbox-label">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedBrands.includes(brand)}
                                            onChange={() => toggleBrand(brand)}
                                        />
                                        <span>{brand} <span className="count">({count})</span></span>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="filter-group">
                            <h3>PRICE: Under ₹{priceRange}</h3>
                            <div className="price-slider-container">
                                <input 
                                    type="range" 
                                    min="0" 
                                    max="10000" 
                                    step="500"
                                    value={priceRange} 
                                    onChange={(e) => setPriceRange(Number(e.target.value))}
                                    style={{ width: '100%', cursor: 'pointer' }}
                                />
                                <p className="price-range-text">₹0 - ₹{priceRange}</p>
                            </div>
                        </div>

                        <div className="filter-group">
                            <div className="filter-header">
                                <h3>COLOR</h3>
                                <button className="search-icon">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                                </button>
                            </div>
                            {uniqueColors.map(color => {
                                const count = products.filter(p => p.color === color).length;
                                const colorHex = color === 'Black' ? '#2b2e35' : 
                                                 color === 'White' ? '#ffffff' :
                                                 color === 'Blue' ? '#0070f3' :
                                                 color === 'Navy Blue' ? '#2b3269' :
                                                 color === 'Green' ? '#4ade80' :
                                                 color === 'Grey' ? '#9ca3af' :
                                                 color === 'Red' ? '#ef4444' : '#ccc';
                                return (
                                    <label key={color} className="checkbox-label">
                                        <input 
                                            type="checkbox" 
                                            checked={selectedColors.includes(color)}
                                            onChange={() => toggleColor(color)}
                                        />
                                        <span className="color-circle" style={{backgroundColor: colorHex, border: color === 'White' ? '1px solid #ccc' : 'none'}}></span>
                                        <span>{color} <span className="count">({count})</span></span>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="filter-group">
                            <h3>DISCOUNT RANGE</h3>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>10% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>20% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>30% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>40% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>50% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>60% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>70% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>80% and above</span>
                            </label>
                            <label className="radio-label">
                                <input type="radio" name="discount" />
                                <span>90% and above</span>
                            </label>
                        </div>
                    </aside>

                    <div className="shop-products">
                        {loading ? (
                            <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '3rem' }}>
                                Loading products...
                            </p>
                        ) : filtered.length === 0 ? (
                            <p style={{ color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '3rem' }}>
                                No products match this filter.
                            </p>
                        ) : (
                            <div className="collection-grid">
                                {filtered.map(product => (
                                    <div key={product._id} className="product-card">
                                        <Link to={`/product/${product._id}`} className="product-img-container">
                                            <img
                                                src={product.image && product.image !== 'no-image.jpg'
                                                    ? product.image
                                                    : 'https://via.placeholder.com/400x400?text=No+Image'}
                                                alt={product.name}
                                                onError={(e) => { e.target.src = 'https://via.placeholder.com/400x400?text=No+Image'; }}
                                            />
                                        </Link>
                                        <div className="product-info">
                                            <span className="product-category">{product.category}</span>
                                            <Link to={`/product/${product._id}`} style={{ textDecoration: 'none' }}>
                                                <h2 className="product-name">{product.name}</h2>
                                            </Link>
                                            <p className="product-price">
                                                ₹{product.price.toLocaleString()}
                                            </p>
                                            <div className="product-actions">
                                                <button 
                                                    className="product-btn product-btn-cart" 
                                                    onClick={() => handleAddToCart(product)}
                                                >
                                                    Add to Cart
                                                </button>
                                                <button 
                                                    className="product-btn product-btn-buy"
                                                    onClick={() => handleBuyNow(product)}
                                                    disabled={loadingMap[product._id]}
                                                >
                                                    {loadingMap[product._id] ? 'Processing...' : 'Buy Now'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Shop;
