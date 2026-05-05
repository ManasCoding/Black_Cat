import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
    User, ShoppingBag, Heart, MapPin, 
    MessageSquare, Tag, Bell, Settings, 
    LogOut, ShieldCheck 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ProfileSidebar = () => {
    const { logout, token } = useAuth();
    const location = useLocation();
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        if (token) {
            fetch('http://localhost:7000/api/users/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            })
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) {
                    setUnreadCount(data.filter(n => !n.isRead).length);
                }
            })
            .catch(err => console.error('Sidebar notification fetch error:', err));
        }
    }, [token, location.pathname]);

    const isActive = (path) => {
        // Handle index route separately
        if (path === '/profile' && location.pathname === '/profile') return true;
        // Handle sub-routes
        return location.pathname === path || (path !== '/profile' && location.pathname.startsWith(path));
    };

    const navItems = [
        { path: '/profile', label: 'My Profile', icon: <User size={18} /> },
        { path: '/profile/orders', label: 'Order History', icon: <ShoppingBag size={18} /> },
        { path: '/profile/wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
        { path: '/profile/settings#address', label: 'Addresses', icon: <MapPin size={18} /> },
        { path: '/profile/reviews', label: 'Reviews', icon: <MessageSquare size={18} /> },
        { path: '/profile/coupons', label: 'Coupons', icon: <Tag size={18} /> },
        { path: '/profile/notifications', label: 'Notifications', icon: <Bell size={18} />, badge: unreadCount > 0 },
        { path: '/profile/settings', label: 'Account Settings', icon: <Settings size={18} /> },
    ];

    return (
        <aside className="profile-sidebar">
            <div className="profile-nav-card shadow-lg">
                <ul className="profile-nav-list">
                    {navItems.map((item, index) => (
                        <Link 
                            key={index} 
                            to={item.path} 
                            className={`profile-nav-item ${isActive(item.path.split('#')[0]) ? 'active' : ''}`}
                            style={{ position: 'relative' }}
                        >
                            {item.icon} <span>{item.label}</span>
                            {item.badge && (
                                <span style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', width: '8px', height: '8px', background: '#ef4444', borderRadius: '50%', boxShadow: '0 0 8px #ef4444' }}></span>
                            )}
                        </Link>
                    ))}
                    <li className="profile-nav-item" onClick={logout} style={{ marginTop: '10px', color: '#ef4444', cursor: 'pointer' }}>
                        <LogOut size={18} /> <span>Logout</span>
                    </li>
                </ul>
            </div>

            <div className="promo-card">
                <div style={{ position: 'relative', zIndex: 1 }}>
                    <div style={{ background: 'rgba(255,255,255,0.1)', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '15px' }}>
                        <ShieldCheck size={24} color="#a855f7" />
                    </div>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '1.1rem' }}>Exclusive Member</h4>
                    <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5, marginBottom: '20px' }}>
                        You are a valued member. Enjoy exclusive offers and discounts on all products.
                    </p>
                    <button className="explore-btn" style={{ background: 'transparent', border: '1px solid #7c3aed', color: '#fff', padding: '8px 20px', borderRadius: '8px', fontSize: '0.8rem', cursor: 'pointer' }}>
                        Explore Collection
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default ProfileSidebar;
