import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import './Wishlist.css';

const Wishlist = () => {
    const { items, toggleWishlist } = useWishlist();
    const { addToCart } = useCart();
    const navigate = useNavigate();

    const handleMoveToCart = (product) => {
        addToCart(product);
        toggleWishlist(product);
    };

    return (
        <React.Fragment>
                <div className="wishlist-header">
                    <h1>My Wishlist</h1>
                    <p>{items.length} {items.length === 1 ? 'item' : 'items'} saved</p>
                </div>

                {items.length === 0 ? (
                    <div className="wishlist-empty">
                        <div className="wishlist-empty-icon">♡</div>
                        <h2>Your wishlist is empty</h2>
                        <p>Save items you love and come back to them anytime.</p>
                        <Link to="/shop" className="wishlist-shop-btn">Browse Shop</Link>
                    </div>
                ) : (
                    <div className="wishlist-grid">
                        {items.map(product => (
                            <div key={product._id} className="wishlist-card">
                                {/* Remove button */}
                                <button
                                    className="wishlist-remove-btn"
                                    onClick={() => toggleWishlist(product)}
                                    aria-label="Remove from wishlist"
                                >
                                    ×
                                </button>

                                {/* Image */}
                                <Link to={`/product/${product._id}`} className="wishlist-img-wrap">
                                    <img
                                        src={product.image && product.image !== 'no-image.jpg'
                                            ? product.image
                                            : 'https://via.placeholder.com/400x400?text=No+Image'}
                                        alt={product.name}
                                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x400?text=No+Image'; }}
                                    />
                                </Link>

                                {/* Info */}
                                <div className="wishlist-card-info">
                                    <span className="wishlist-category">{product.category}</span>
                                    <Link to={`/product/${product._id}`} className="wishlist-name-link">
                                        <h3 className="wishlist-name">{product.name}</h3>
                                    </Link>
                                    <p className="wishlist-price">₹{product.price.toLocaleString()}</p>

                                    <div className="wishlist-card-actions">
                                        <button
                                            className="wishlist-cart-btn"
                                            onClick={() => handleMoveToCart(product)}
                                        >
                                            Move to Cart
                                        </button>
                                        <button
                                            className="wishlist-buy-btn"
                                            onClick={() => navigate(`/product/${product._id}`)}
                                        >
                                            View Item
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
        </React.Fragment>
    );
};

export default Wishlist;
