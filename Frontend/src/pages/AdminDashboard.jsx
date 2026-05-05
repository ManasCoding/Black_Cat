import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import { Search, Bell, Mail, User, Home, HelpCircle, LayoutGrid, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AdminDashboard.css';

const AdminLayout = () => {
    const { user } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    // Map path to page titles
    const pageTitles = {
        '/admin': 'Dashboard Overview',
        '/admin/analytics': 'Analytics Insights',
        '/admin/orders': 'Order Management',
        '/admin/products': 'Product Inventory',
        '/admin/add-product': 'Add New Product',
        '/admin/customers': 'Customer Directory',
        '/admin/reviews': 'Customer Reviews'
    };

    const currentTitle = pageTitles[location.pathname] || 'Admin Panel';

    return (
        <div className="admin-dashboard-container">
            <AdminSidebar />
            
            <main className="admin-main-content">
                <header className="admin-topbar">
                    <div className="topbar-left" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1.5rem', lineHeight: 1 }}>🐱</span>
                        <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0 }}>{currentTitle}</h1>
                    </div>

                    <div className="topbar-search">
                        <Search size={16} color="#848da0" style={{ position: 'absolute', left: '15px' }} />
                        <input type="text" placeholder="Search anything..." style={{ paddingLeft: '45px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', height: '42px' }} />
                    </div>

                    <div className="topbar-actions">
                        <button className="icon-btn" title="Go to Store" onClick={() => window.open('/', '_blank')}>
                            <Home size={19} />
                        </button>
                        <button className="icon-btn" title="Notifications">
                            <Bell size={19} />
                            <span className="notification-dot" style={{ background: '#ef4444', width: '8px', height: '8px', top: '8px', right: '8px' }}></span>
                        </button>
                        
                        <div 
                            className="admin-user-profile" 
                            style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '5px 12px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', cursor: 'pointer' }}
                            onClick={() => navigate('/profile')}
                        >
                            <div className="admin-avatar" style={{ border: '2px solid rgba(168, 85, 247, 0.4)', borderRadius: '50%', overflow: 'hidden', width: '38px', height: '38px' }}>
                                <img 
                                    src={user?.profileImage || `https://ui-avatars.com/api/?name=${user?.username || 'Admin'}&background=a855f7&color=fff`} 
                                    alt="avatar" 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            </div>
                            <div className="admin-user-info" style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                                <span style={{ color: '#fff', fontSize: '0.85rem', fontWeight: 700, lineHeight: 1.2 }}>{user?.username || 'Oditech-Global'}</span>
                                <small style={{ color: 'var(--admin-text-dim)', fontSize: '0.7rem' }}>Administrator</small>
                            </div>
                            <ChevronDown size={14} color="var(--admin-text-dim)" />
                        </div>
                    </div>
                </header>

                <div className="admin-page-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
