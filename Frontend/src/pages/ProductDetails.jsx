import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import CheckoutModal from '../components/CheckoutModal';
import './ProductDetails.css';

const ANGLE_LABELS = ['Main View', 'Back Side', 'Left Profile', 'Right Profile', 'Detail View', 'Zoom View'];

const getTransformStyle = (index) => {
    switch(index) {
        case 1: return { transform: 'scaleX(-1)', filter: 'brightness(0.9)' }; // Back Side (Flipped)
        case 2: return { transform: 'scale(1.2)', objectPosition: 'left center' }; // Left Profile
        case 3: return { transform: 'scale(1.2)', objectPosition: 'right center' }; // Right Profile
        case 4: return { transform: 'scale(1.8)', objectPosition: 'center' }; // Detail View
        case 5: return { transform: 'scale(2.5)', objectPosition: 'top' }; // Zoom View
        default: return { transform: 'scale(1)' };
    }
};

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

// Generate a deterministic rating from product name
const getMockRating = (name = '') => {
    const sum = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const rating = (3.8 + (sum % 15) / 10).toFixed(1);
    const reviews = 80 + (sum % 200);
    return { rating, reviews };
};

// Calculate MRP (original price before discount)
const getMRP = (price) => Math.round(price * 1.35);

const ProductDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { isAuthenticated, token } = useAuth();
    const { toggleWishlist, isWishlisted } = useWishlist();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [buyLoading, setBuyLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '' });
    const [selectedAngle, setSelectedAngle] = useState(0);
    const [isZoomed, setIsZoomed] = useState(false);
    const [angles, setAngles] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSize, setSelectedSize] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchProduct();
    }, [id]);

    useEffect(() => {
        if (product) {
            const gallery = product.images && product.images.length > 0 
                ? product.images 
                : [product.image || 'https://via.placeholder.com/600x600?text=No+Image'];
            setAngles(gallery);
            setSelectedAngle(0);
        }
    }, [product]);

    const fetchProduct = async () => {
        try {
            const res = await fetch(`http://localhost:7000/api/products/${id}`);
            if (!res.ok) throw new Error('Product not found');
            const data = await res.json();
            setProduct(data);
        } catch (error) {
            console.error('Fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = () => {
        if (!product) return;
        addToCart({ ...product, selectedSize });
        setToast({ show: true, message: `${product.name} added to cart!` });
        setTimeout(() => setToast({ show: false, message: '' }), 3000);
    };

    const handleBuyNow = () => {
        if (!isAuthenticated) { navigate('/login'); return; }
        setIsModalOpen(true);
    };

    const confirmBuyNow = async (shippingInfo) => {
        setBuyLoading(true);
        try {
            const orderData = {
                orderItems: [{
                    name: product.name,
                    quantity: 1,
                    image: product.image,
                    price: product.price,
                    product: product._id,
                    size: selectedSize
                }],
                itemsPrice: product.price,
                taxPrice: 0,
                shippingPrice: 0,
                totalPrice: product.price,
                ...shippingInfo
            };
            const res = await fetch('http://localhost:7000/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(orderData)
            });
            if (res.ok) { setIsModalOpen(false); navigate('/orders'); }
            else { const data = await res.json(); alert(data.message || 'Order failed'); }
        } catch (error) {
            console.error('Buy Now error:', error);
            alert('An error occurred. Please try again.');
        } finally {
            setBuyLoading(false);
        }
    };

    if (loading) return (
        <div className="product-loading">
            <div className="loader"></div>
            <p>Loading product details...</p>
        </div>
    );

    if (!product) return (
        <div className="product-not-found">
            <h2>Oops! Product not found.</h2>
            <p>The item you're looking for might have been moved or is no longer available.</p>
            <Link to="/shop" className="talk-btn">Back to Shop</Link>
        </div>
    );

    const { rating, reviews } = getMockRating(product.name);
    const mrp = getMRP(product.price);
    const discount = mrp - product.price;

    return (
        <div className="product-details-page">
            {toast.show && <div className="cart-toast">{toast.message}</div>}

            {product && (
                <CheckoutModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onConfirm={confirmBuyNow}
                    orderSummary={{ itemsPrice: product.price, totalPrice: product.price }}
                    loading={buyLoading}
                />
            )}

            <div className="container">
                <nav className="breadcrumb">
                    <Link to="/">Home</Link> / <Link to="/shop">Shop</Link> / <span>{product.name}</span>
                </nav>

                <div className="product-detail-grid">

                    {/* ── GALLERY ── */}
                    <div className="product-gallery">
                        <div
                            className={`main-image-wrapper ${isZoomed ? 'zoomed' : ''}`}
                            onMouseEnter={() => setIsZoomed(true)}
                            onMouseLeave={() => setIsZoomed(false)}
                            style={{ overflow: 'hidden' }}
                        >
                            <img
                                key={selectedAngle}
                                src={angles[selectedAngle] || (product.image && product.image !== 'no-image.jpg' ? product.image : 'https://via.placeholder.com/600x600?text=No+Image')}
                                alt={`${product.name} – ${ANGLE_LABELS[selectedAngle]}`}
                                className="main-product-img"
                                style={{ 
                                    objectFit: 'cover',
                                    ...getTransformStyle(selectedAngle)
                                }}
                                onError={(e) => { e.target.src = 'https://via.placeholder.com/600x600?text=No+Image'; }}
                            />
                            <div className="angle-badge">{ANGLE_LABELS[selectedAngle]}</div>
                            <div className="zoom-hint">🔍 Hover to zoom</div>
                        </div>

                        <div className="gallery-thumbnails">
                            {angles.map((src, i) => (
                                <button
                                    key={i}
                                    className={`thumb-btn ${selectedAngle === i ? 'active' : ''}`}
                                    onClick={() => setSelectedAngle(i)}
                                    aria-label={`View ${ANGLE_LABELS[i]}`}
                                    style={{ overflow: 'hidden' }}
                                >
                                    <img 
                                        src={src} 
                                        alt={ANGLE_LABELS[i]} 
                                        style={{ 
                                            objectFit: 'cover',
                                            ...getTransformStyle(i)
                                        }}
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/200x200?text=View'; }} 
                                    />
                                    <span className="thumb-label">{ANGLE_LABELS[i]}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* ── INFO PANEL ── */}
                    <div className="product-info-panel">
                        <span className="product-category-tag">{product.category}</span>
                        <h1 className="product-title">{product.name}</h1>

                        {/* Rating */}
                        <div className="product-rating-row">
                            <div className="rating-badge">
                                <span className="rating-number">{rating}</span>
                                <span className="rating-star">★</span>
                            </div>
                            <span className="rating-count">{reviews} Ratings</span>
                        </div>

                        <div className="panel-divider"></div>

                        {/* Price */}
                        <div className="price-block">
                            <span className="price-current">₹{product.price.toLocaleString()}</span>
                            <span className="price-mrp">MRP ₹{mrp.toLocaleString()}</span>
                            <span className="price-discount">(₹{discount.toLocaleString()} OFF)</span>
                        </div>
                        <p className="price-note">Inclusive of all taxes</p>

                        <div className="panel-divider"></div>

                        {/* Size Selector */}
                        <div className="size-section">
                            <div className="size-header">
                                <span className="size-label">SELECT SIZE</span>
                                <button className="size-chart-link">SIZE CHART ›</button>
                            </div>
                            <div className="size-options">
                                {SIZES.map(size => (
                                    <button
                                        key={size}
                                        className={`size-btn ${selectedSize === size ? 'selected' : ''}`}
                                        onClick={() => setSelectedSize(size)}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="panel-divider"></div>

                        {/* Action Buttons */}
                        <div className="product-actions">
                            <button className="add-to-cart-btn" onClick={handleAddToCart}>
                                🛍 Add to Cart
                            </button>
                            <button className="details-buy-btn" onClick={handleBuyNow} disabled={buyLoading}>
                                {buyLoading ? 'Processing...' : '⚡ Buy It Now'}
                            </button>
                            <button
                                className={`wishlist-btn ${product && isWishlisted(product._id) ? 'wishlisted' : ''}`}
                                onClick={() => product && toggleWishlist(product)}
                            >
                                {product && isWishlisted(product._id) ? '♥ Wishlisted' : '♡ Wishlist'}
                            </button>
                        </div>

                        <div className="panel-divider"></div>

                        {/* Product Details */}
                        <div className="pd-section">
                            <h3 className="pd-heading">
                                <span>PRODUCT DETAILS</span>
                                <span className="pd-icon">☰</span>
                            </h3>
                            <ul className="pd-list">
                                <li>{product.description || `Premium ${product.category} item crafted for modern lifestyles`}</li>
                                <li>Solid color, regular fit</li>
                                <li>Round neck, short sleeves</li>
                                <li>Rapid dry &amp; anti-odour technology</li>
                                <li>Soft premium fabric blend</li>
                            </ul>

                            <div className="pd-sub-section">
                                <h4>Size &amp; Fit</h4>
                                <p>Regular fit — the model (height 6') is wearing size M</p>
                            </div>

                            <div className="pd-sub-section">
                                <h4>Material &amp; Care</h4>
                                <p>Premium fabric blend · Machine wash cold</p>
                            </div>

                            <div className="pd-specs-grid">
                                <div className="pd-spec-col">
                                    <span className="pd-spec-label">Care</span>
                                    <p>Follow garment wash care label. Can be tumble dried on cool setting.</p>
                                </div>
                                <div className="pd-spec-col">
                                    <span className="pd-spec-label">Fabric</span>
                                    <p>{product.collectionName ? `${product.collectionName} blend` : 'Premium Blend'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="secure-checkout-badge">
                            <svg width="12" height="12" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm0 2.18l6 2.25v4.66c0 4.14-2.73 8.01-6 8.91-3.27-.9-6-4.77-6-8.91V6.43l6-2.25zm0 2.82c-1.38 0-2.5 1.12-2.5 2.5 0 1.04.64 1.93 1.54 2.31l-.54 3.19h3l-.54-3.19c.9-.38 1.54-1.27 1.54-2.31 0-1.38-1.12-2.5-2.5-2.5z"/>
                            </svg>
                            Secure &amp; Encrypted Checkout
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetails;
