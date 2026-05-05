import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './MyOrders.css';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active'); // 'active', 'delivered', or 'cancelled'
    const { token, isAuthenticated } = useAuth();
    
    // Filter orders based on lifecycle status
    const filteredOrders = activeTab === 'active' 
        ? orders.filter(order => !order.isDelivered && !order.isCancelled)
        : activeTab === 'delivered'
            ? orders.filter(order => order.isDelivered && !order.isCancelled)
            : orders.filter(order => order.isCancelled);

    useEffect(() => {
        if (isAuthenticated) {
            fetchOrders();
        }
    }, [isAuthenticated]);

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/orders/myorders', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = await res.json();
            if (res.ok) {
                setOrders(data);
            }
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (window.confirm('Are you sure you want to cancel this order?')) {
            console.log(`🚀 Sending cancellation request for Order: ${orderId}...`);
            try {
                const res = await fetch(`http://localhost:7000/api/orders/${orderId}/cancel`, {
                    method: 'PUT',
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                console.log(`📡 Response Status: ${res.status}`);
                
                if (res.ok) {
                    console.log('✅ Cancellation confirmed by server.');
                    fetchOrders();
                } else {
                    const error = await res.json();
                    console.error('✖ Server error:', error);
                    alert(`Failed to cancel: ${error.message || 'Unknown error'}`);
                }
            } catch (error) {
                console.error('❌ Network or Fetch error:', error);
                alert(`Network error: ${error.message}. Please check if the backend server is running.`);
            }
        }
    };

    const trackingSteps = ['Placed', 'Processing', 'Shipped', 'Delivered'];

    const getStatusIndex = (order) => {
        if (order.isCancelled) return -1;
        if (order.isDelivered) return 3;
        if (order.isShipped) return 2; 
        if (order.isProcessed) return 1;
        return 0; // Default: Placed
    };

    if (loading) return (
        <div className="orders-page loading">
            <div className="container">
                <p>Retrieving your order history...</p>
            </div>
        </div>
    );

    return (
        <React.Fragment>
                <header className="orders-header">
                    <h1>My Orders</h1>
                    <p>Track your style journey with Black Cat.</p>
                </header>

                <div className="orders-tabs">
                    <button 
                        className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
                        onClick={() => setActiveTab('active')}
                    >
                        Active Orders <span>({orders.filter(o => !o.isDelivered && !o.isCancelled).length})</span>
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'delivered' ? 'active' : ''}`}
                        onClick={() => setActiveTab('delivered')}
                    >
                        Delivered <span>({orders.filter(o => o.isDelivered && !o.isCancelled).length})</span>
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === 'cancelled' ? 'active' : ''}`}
                        onClick={() => setActiveTab('cancelled')}
                    >
                        Cancelled <span>({orders.filter(o => o.isCancelled).length})</span>
                    </button>
                </div>

                {filteredOrders.length === 0 ? (
                    <div className="empty-orders">
                        <span className="empty-icon">
                            {activeTab === 'active' ? '📦' : activeTab === 'delivered' ? '✅' : '🗑️'}
                        </span>
                        <h2>
                            {activeTab === 'active' 
                                ? 'No active orders' 
                                : activeTab === 'delivered' 
                                    ? 'No delivered orders' 
                                    : 'No cancelled orders'}
                        </h2>
                        <p>
                            {activeTab === 'active' 
                                ? 'Your style story starts here. Browse our shop to place your first order.'
                                : activeTab === 'delivered'
                                    ? 'Items you’ve received will show up here for your style journey records.'
                                    : 'Cleared orders will appear here for your records.'}
                        </p>
                    </div>
                ) : (
                    <div className="orders-list">
                        {filteredOrders.map((order) => (
                            <div key={order._id} className="order-card">
                                <div className="order-card-header">
                                    <div className="order-info">
                                        <span className="order-label">Order ID</span>
                                        <span className="order-value">#{order._id.substring(0, 10).toUpperCase()}</span>
                                    </div>
                                    <div className="order-info">
                                        <span className="order-label">Date</span>
                                        <span className="order-value">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="order-info">
                                        <span className="order-label">Total</span>
                                        <span className="order-value total">₹{order.totalPrice.toLocaleString()}</span>
                                    </div>
                                    <div className="order-status">
                                        <span className={`status-badge ${order.isCancelled ? 'cancelled' : order.isDelivered ? 'delivered' : 'placed'}`}>
                                            {order.isCancelled ? 'Cancelled' : order.isDelivered ? 'Delivered' : 'Order Placed'}
                                        </span>
                                    </div>
                                </div>

                                {/* Order Tracking Animation */}
                                <div className="order-tracking">
                                    <div className="tracking-line-container">
                                        <div 
                                            className="tracking-line-fill" 
                                            style={{ 
                                                width: order.isCancelled ? '0%' : `${(getStatusIndex(order) / (trackingSteps.length - 1)) * 100}%` 
                                            }}
                                        ></div>
                                        <div className="tracking-steps">
                                            {trackingSteps.map((step, index) => {
                                                const currentStatusIdx = getStatusIndex(order);
                                                let stepClass = "";
                                                if (order.isCancelled) {
                                                    stepClass = "pending";
                                                } else if (index < currentStatusIdx) {
                                                    stepClass = "completed";
                                                } else if (index === currentStatusIdx) {
                                                    stepClass = "active";
                                                } else {
                                                    stepClass = "pending";
                                                }

                                                return (
                                                    <div key={step} className={`tracking-step ${stepClass}`}>
                                                        <div className="step-dot">
                                                            {index < currentStatusIdx && !order.isCancelled ? '✓' : ''}
                                                        </div>
                                                        <span className="step-label">{step}</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="order-shipping">
                                    <div className="shipping-info">
                                        <span className="order-label">Shipping Address</span>
                                        <span className="order-value">{order.shippingAddress}</span>
                                    </div>
                                    <div className="shipping-info">
                                        <span className="order-label">Phone Number</span>
                                        <span className="order-value">{order.phoneNumber}</span>
                                    </div>
                                </div>

                                <div className="order-items">
                                    {order.orderItems.map((item, idx) => (
                                        <div key={idx} className="order-item">
                                            <div className="item-img">
                                                <img 
                                                    src={item.image && item.image !== 'no-image.jpg' ? item.image : 'https://via.placeholder.com/60x60?text=No+Img'} 
                                                    alt={item.name} 
                                                />
                                            </div>
                                            <div className="item-details">
                                                <h3>{item.name}</h3>
                                                <p>Qty: {item.quantity}</p>
                                            </div>
                                            <div className="item-price">
                                                ₹{item.price.toLocaleString()}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="order-card-footer">
                                    {!order.isDelivered && !order.isCancelled && (
                                        <button 
                                            className="cancel-order-btn"
                                            onClick={() => handleCancelOrder(order._id)}
                                        >
                                            Cancel Order
                                        </button>
                                    )}
                                    {order.isCancelled && (
                                        <p className="cancel-notice">This order was cancelled.</p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
        </React.Fragment>
    );
};

export default MyOrders;
