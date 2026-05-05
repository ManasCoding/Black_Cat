import React, { useState, useEffect } from 'react';
import { Bell, Info, Tag, CheckCircle2, AlertTriangle, Clock, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MyNotifications = () => {
    const { token } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) fetchNotifications();
    }, [token]);

    const fetchNotifications = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/users/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (id) => {
        try {
            const res = await fetch(`http://localhost:7000/api/users/notifications/${id}/read`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) {
                setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
            }
        } catch (error) {
            console.error('Error marking read:', error);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'promo': return <Tag size={18} color="#f59e0b" />;
            case 'success': return <CheckCircle2 size={18} color="#10b981" />;
            case 'warning': return <AlertTriangle size={18} color="#ef4444" />;
            default: return <Info size={18} color="#3b82f6" />;
        }
    };

    if (loading) return (
        <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--profile-text-dim)' }}>
            <div className="animate-pulse" style={{ fontSize: '1.2rem' }}>Fetching updates...</div>
        </div>
    );

    return (
        <div className="notifications-dashboard-fragment" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div className="profile-dashboard-header" style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--profile-card)', borderRadius: '20px', border: '1px solid var(--profile-border)' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem' }}>Notifications</h2>
                    <p style={{ color: 'var(--profile-text-dim)', margin: '5px 0 0 0' }}>Stay updated with your latest account activity and style alerts.</p>
                </div>
                <div className="stat-box" style={{ padding: '10px 20px', minHeight: 'auto' }}>
                    <span style={{ fontSize: '1.4rem' }}>{notifications.filter(n => !n.isRead).length}</span>
                    <small>Unread</small>
                </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {notifications.length > 0 ? (
                    notifications.map((n) => (
                        <div 
                            key={n._id} 
                            style={{ 
                                background: 'var(--profile-card)', 
                                border: '1px solid var(--profile-border)', 
                                borderRadius: '16px', 
                                padding: '20px',
                                display: 'flex',
                                gap: '20px',
                                position: 'relative',
                                opacity: n.isRead ? 0.7 : 1,
                                transition: 'all 0.3s ease',
                                borderLeft: n.isRead ? '1px solid var(--profile-border)' : '4px solid var(--profile-accent)'
                            }}
                        >
                            <div style={{ width: '45px', height: '45px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                {getIcon(n.type)}
                            </div>
                            
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                    <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700 }}>{n.title}</h4>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--profile-text-dim)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Clock size={12} /> {new Date(n.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--profile-text-dim)', lineHeight: 1.6 }}>
                                    {n.message}
                                </p>
                            </div>

                            {!n.isRead && (
                                <button 
                                    onClick={() => markAsRead(n._id)}
                                    style={{ 
                                        background: 'rgba(124, 58, 237, 0.1)', 
                                        border: '1px solid rgba(124, 58, 237, 0.3)', 
                                        color: 'var(--profile-accent)', 
                                        width: '32px', 
                                        height: '32px', 
                                        borderRadius: '50%', 
                                        display: 'flex', 
                                        alignItems: 'center', 
                                        justifyContent: 'center', 
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease'
                                    }}
                                    title="Mark as read"
                                >
                                    <Check size={16} />
                                </button>
                            )}
                        </div>
                    ))
                ) : (
                    <div style={{ textAlign: 'center', padding: '100px 30px', background: 'var(--profile-card)', borderRadius: '20px', border: '1px solid var(--profile-border)' }}>
                        <Bell size={40} color="var(--profile-text-dim)" style={{ marginBottom: '20px' }} />
                        <h3>All caught up!</h3>
                        <p style={{ color: 'var(--profile-text-dim)' }}>No new notifications found in your inbox.</p>
                    </div>
                )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--profile-text-dim)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Info size={14} /> Need help? <span style={{ color: 'var(--profile-accent)', cursor: 'pointer', fontWeight: 600 }}>Contact Support</span>
                </p>
            </div>
        </div>
    );
};

export default MyNotifications;
