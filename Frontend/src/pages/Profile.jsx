import React, { useState, useEffect, useMemo, Fragment, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
    User, ShoppingBag, Heart, MapPin, 
    MessageSquare, Tag, Bell, Settings, 
    CheckCircle2, ChevronRight, 
    Star, DollarSign, Camera, Loader2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import './Profile.css';

const Profile = () => {
    const { user, token, uploadProfileImage } = useAuth();
    const { getWishlistCount } = useWishlist();
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!user) {
            navigate('/login');
        } else {
            fetchOrders();
        }
    }, [user, navigate, token]);

    const handleImageClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setIsUploading(true);
            const result = await uploadProfileImage(file);
            if (result.success) {
                // Success toast or feedback can be added here
            } else {
                alert(result.message || 'Failed to upload image');
            }
        } catch (error) {
            console.error('Image upload error:', error);
            alert('An error occurred during upload');
        } finally {
            setIsUploading(false);
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/orders/myorders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setOrders(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error('Error fetching profile orders:', error);
            setOrders([]);
        }
    };

    const stats = useMemo(() => {
        const orderList = Array.isArray(orders) ? orders : [];
        const totalSpent = orderList.filter(o => o && !o.isCancelled).reduce((acc, o) => acc + (o.totalPrice || 0), 0);
        return {
            ordersCount: orderList.length,
            wishlistCount: getWishlistCount(),
            reviewsGiven: 0,
            totalSpent: totalSpent
        };
    }, [orders, getWishlistCount]);

    if (!user) return null;

    return (
        <Fragment>
            {/* Header Card */}
            <div className="profile-dashboard-header">
                <div className="user-meta-section">
                    <div className="large-avatar" onClick={handleImageClick} style={{ cursor: 'pointer', position: 'relative' }}>
                        {isUploading ? (
                            <div className="avatar-loading-overlay">
                                <Loader2 size={24} className="animate-spin" />
                            </div>
                        ) : (
                            <div className="avatar-edit-overlay">
                                <Camera size={20} />
                            </div>
                        )}
                        {user.profileImage ? (
                            <img src={user.profileImage} alt={user.username} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                            user.username.charAt(0).toUpperCase()
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            onChange={handleFileChange} 
                            style={{ display: 'none' }} 
                            accept="image/*"
                        />
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                            <h2 style={{ margin: 0, fontSize: '1.8rem' }}>{user.username}</h2>
                            <CheckCircle2 size={20} color="#a855f7" />
                        </div>
                        <span style={{ background: '#f59e0b20', color: '#f59e0b', padding: '4px 12px', borderRadius: '20px', fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase' }}>Fashion Icon</span>
                        
                        <div style={{ marginTop: '15px', color: 'var(--profile-text-dim)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Bell size={14} /> {user.email}</span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                Member Since {(() => {
                                    const date = new Date(user.createdAt);
                                    return isNaN(date.getTime()) 
                                        ? 'April 2024' 
                                        : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
                                })()}
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#10b981' }}>Account Status: Verified</span>
                        </div>
                    </div>
                </div>

                <div className="stat-grid-row">
                    {[
                        { count: stats.ordersCount, label: 'Orders', icon: <ShoppingBag size={18} />, color: '#7c3aed', path: '/profile/orders' },
                        { count: stats.wishlistCount, label: 'Wishlist Items', icon: <Heart size={18} />, color: '#ec4899', path: '/profile/wishlist' },
                        { count: stats.reviewsGiven, label: 'Reviews Given', icon: <Star size={18} />, color: '#3b82f6', path: '/profile' },
                        { count: `₹${stats.totalSpent.toLocaleString()}`, label: 'Total Spent', icon: <DollarSign size={18} />, color: '#10b981', path: '/profile/orders' }
                    ].map((s, i) => (
                        <Link to={s.path} key={i} className="stat-box" style={{ textDecoration: 'none' }}>
                            <div style={{ background: `${s.color}15`, color: s.color, width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '10px' }}>
                                {s.icon}
                            </div>
                            <span style={{ color: '#fff', fontSize: '1.25rem', fontWeight: 800 }}>{s.count}</span>
                            <small style={{ color: 'var(--profile-text-dim)', fontSize: '0.65rem' }}>{s.label}</small>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Middle Section: Recent Orders & Details */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '25px', marginTop: '25px' }}>
                <div className="order-list-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                        <h3 style={{ margin: 0 }}>Recent Orders</h3>
                        <Link to="/profile/orders" style={{ fontSize: '0.8rem', color: '#7c3aed', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            View All <ChevronRight size={14} />
                        </Link>
                    </div>

                    <div className="orders-container">
                        {orders.length > 0 ? (
                            orders.slice(0, 5).map((order) => (
                                <div key={order._id} className="order-item-row">
                                    <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
                                        <div className="order-thumb">
                                            <ShoppingBag size={20} color="#848da0" />
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Order #{order._id.slice(-6).toUpperCase()}</div>
                                            <small style={{ color: 'var(--profile-text-dim)', fontSize: '0.75rem' }}>{new Date(order.createdAt).toLocaleDateString()}</small>
                                        </div>
                                    </div>
                                    <div style={{ fontWeight: 700 }}>₹{order.totalPrice.toLocaleString()}</div>
                                    <span className={`status-badge ${order.isCancelled ? 'status-cancelled' : order.isDelivered ? 'status-delivered' : 'status-processing'}`}>
                                        {order.isCancelled ? 'Cancelled' : order.isDelivered ? 'Delivered' : 'In Transit'}
                                    </span>
                                    <Link to="/profile/orders" className="view-order-btn" style={{ background: 'rgba(124, 58, 237, 0.1)', border: '1px solid rgba(124, 58, 237, 0.3)', color: 'var(--profile-accent)', padding: '6px 15px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: 600, textDecoration: 'none' }}>View</Link>
                                </div>
                            ))
                        ) : (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--profile-text-dim)' }}>
                                No recent orders found.
                            </div>
                        )}
                    </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    <div className="glass-card" style={{ background: 'var(--profile-card)', border: '1px solid var(--profile-border)', borderRadius: '20px', padding: '25px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0 }}>Account Details</h3>
                            <Link to="/profile/settings" style={{ border: 'none', color: '#7c3aed', fontSize: '0.8rem', textDecoration: 'none' }}>Edit</Link>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <User size={16} color="var(--profile-text-dim)" />
                                <div style={{ display: 'flex', flex: 1, justifyContent: 'space-between' }}>
                                    <small style={{ color: 'var(--profile-text-dim)' }}>Full Name:</small>
                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.fullName || user.username}</span>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <Bell size={16} color="var(--profile-text-dim)" />
                                <div style={{ display: 'flex', flex: 1, justifyContent: 'space-between' }}>
                                    <small style={{ color: 'var(--profile-text-dim)' }}>Email:</small>
                                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.email}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="glass-card" style={{ background: 'var(--profile-card)', border: '1px solid var(--profile-border)', borderRadius: '20px', padding: '25px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h3 style={{ margin: 0 }}>Shipping Address</h3>
                            <Link to="/profile/settings#address" style={{ border: 'none', color: '#7c3aed', fontSize: '0.8rem', textDecoration: 'none' }}>Manage</Link>
                        </div>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <MapPin size={24} color="#7c3aed" />
                            <div>
                                <div style={{ fontWeight: 700, marginBottom: '4px', fontSize: '0.9rem' }}>Default Home</div>
                                <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--profile-text-dim)', lineHeight: 1.5 }}>
                                    {user.address?.street ? `${user.address.street}, ${user.address.city}, ${user.address.state}` : "No address saved."}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Fragment>
    );
};

export default Profile;
