import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CheckoutModal from '../components/CheckoutModal';
import './Cart.css';

const CartPage = () => {
    const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
    const { token, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleCheckout = () => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        if (cart.length === 0) return;
        setIsModalOpen(true);
    };

    const confirmCheckout = async (checkoutData) => {
        setLoading(true);
        try {
            const orderData = {
                orderItems: cart.map(item => ({
                    name: item.name,
                    quantity: item.quantity,
                    image: item.image,
                    price: item.price,
                    product: item._id
                })),
                itemsPrice: getCartTotal(),
                taxPrice: 0,
                shippingPrice: 0,
                totalPrice: checkoutData.totalPrice || getCartTotal(),
                discountPrice: checkoutData.discountPrice || 0,
                couponCode: checkoutData.couponCode || '',
                shippingAddress: checkoutData.shippingAddress,
                phoneNumber: checkoutData.phoneNumber
            };

            const res = await fetch('http://localhost:7000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });

            const data = await res.json();

            if (res.ok) {
                setIsModalOpen(false);
                clearCart();
                navigate('/orders');
            } else {
                alert(data.message || 'Checkout failed');
            }
        } catch (error) {
            console.error('Checkout error:', error);
            alert('An error occurred during checkout');
        } finally {
            setLoading(false);
        }
    };

    if (cart.length === 0) {
        return (
            <div className="cart-page empty">
                <div className="container">
                    <div className="empty-cart-message">
                        <span className="empty-cat-icon">🐈‍⬛</span>
                        <h1>Your cart is empty</h1>
                        <p>Discover our latest collection and find something you'll love.</p>
                        <Link to="/shop" className="checkout-btn" style={{ padding: '1rem 3rem', width: 'auto' }}>Start Shopping</Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="cart-page">
            <CheckoutModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConfirm={confirmCheckout}
                orderSummary={{
                    itemsPrice: getCartTotal(),
                    totalPrice: getCartTotal()
                }}
                token={token}
                loading={loading}
            />
            <div className="container">
                <header className="cart-header">
                    <div>
                        <h1>Shopping Cart</h1>
                        <p style={{ color: 'var(--text-light)', marginTop: '0.5rem' }}>
                            You have {cart.reduce((acc, item) => acc + item.quantity, 0)} items in your cart
                        </p>
                    </div>
                    <button className="clear-cart-btn" onClick={clearCart}>Clear All</button>
                </header>

                <div className="cart-content">
                    <div className="cart-items-list">
                        {cart.map((item) => (
                            <div key={item._id} className="cart-item">
                                <div className="cart-item-img">
                                    <img 
                                        src={item.image && item.image !== 'no-image.jpg' ? item.image : 'https://via.placeholder.com/120x120?text=No+Image'} 
                                        alt={item.name} 
                                    />
                                </div>
                                <div className="cart-item-info">
                                    <span className="cart-item-category">{item.category}</span>
                                    <h3>{item.name}</h3>
                                    <p className="cart-item-price">₹{item.price.toLocaleString()}</p>
                                </div>
                                <div className="cart-item-quantity">
                                    <button onClick={() => updateQuantity(item._id, item.itemId, item.quantity - 1)}>-</button>
                                    <span>{item.quantity}</span>
                                    <button onClick={() => updateQuantity(item._id, item.itemId, item.quantity + 1)}>+</button>
                                </div>
                                <div className="cart-item-subtotal">
                                    ₹{(item.price * item.quantity).toLocaleString()}
                                </div>
                                <button className="remove-item-btn" onClick={() => removeFromCart(item._id, item.itemId)} aria-label="Remove item">
                                    &times;
                                </button>
                            </div>
                        ))}
                    </div>

                    <aside className="cart-summary">
                        <h2>Order Summary</h2>
                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>₹{getCartTotal().toLocaleString()}</span>
                        </div>
                        <div className="summary-row">
                            <span>Tax (Calculated at checkout)</span>
                            <span>₹0</span>
                        </div>
                        <div className="summary-row">
                            <span>Shipping</span>
                            <span className="free-shipping">FREE</span>
                        </div>
                        <div className="summary-row total">
                            <span>Total</span>
                            <span>₹{getCartTotal().toLocaleString()}</span>
                        </div>
                        
                        <div style={{ marginTop: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '1rem', border: '1px solid var(--border-subtle)' }}>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', textAlign: 'center' }}>
                                Secure Checkout with SSL Encryption 🔒
                            </p>
                        </div>

                        <button className="checkout-btn" onClick={handleCheckout} disabled={loading}>
                            {loading ? 'Processing...' : 'Buy Now'}
                        </button>
                        <Link to="/shop" className="continue-shopping">← Back to Shop</Link>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
