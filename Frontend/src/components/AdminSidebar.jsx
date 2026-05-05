import { Link, NavLink } from 'react-router-dom';
import { 
    LayoutDashboard, PieChart, ShoppingBag, Box, Users, 
    UserCircle, Package, PlusCircle, Star, MessageSquare, 
    Ticket, FileBarChart, Settings, UsersRound, Bell, 
    Target, History, Activity, Palette, CreditCard,
    Cat
} from 'lucide-react';

const AdminSidebar = () => {
    const navItems = [
        { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={18} />, section: 'Main' },
        { label: 'Analytics', path: '/admin/analytics', icon: <PieChart size={18} />, section: 'Main' },
        { label: 'Orders', path: '/admin/orders', icon: <ShoppingBag size={18} />, section: 'Commerce' },
        { label: 'Products', path: '/admin/products', icon: <Package size={18} />, section: 'Commerce' },
        { label: 'Add Product', path: '/admin/add-product', icon: <PlusCircle size={18} />, section: 'Commerce' },
        { label: 'Customers', path: '/admin/customers', icon: <Users size={18} />, section: 'CRM' },
        { label: 'Customer Details', path: '/admin/customer-details', icon: <UserCircle size={18} />, section: 'CRM' },
        { label: 'Reviews', path: '/admin/reviews', icon: <Star size={18} />, section: 'CRM' },
        { label: 'Messages', path: '/admin/messages', icon: <MessageSquare size={18} />, section: 'Communication' },
        { label: 'Notifications', path: '/admin/notifications', icon: <Bell size={18} />, section: 'Communication' },
        { label: 'Coupons', path: '/admin/coupons', icon: <Ticket size={18} />, section: 'Marketing' },
        { label: 'Marketing', path: '/admin/marketing', icon: <Target size={18} />, section: 'Marketing' },
        { label: 'Reports', path: '/admin/reports', icon: <FileBarChart size={18} />, section: 'Reporting' },
        { label: 'Activity Logs', path: '/admin/activity-logs', icon: <History size={18} />, section: 'System' },
        { label: 'System Status', path: '/admin/system-status', icon: <Activity size={18} />, section: 'System' },
        { label: 'Store Customization', path: '/admin/customization', icon: <Palette size={18} />, section: 'Settings' },
        { label: 'Settings', path: '/admin/settings', icon: <Settings size={18} />, section: 'Settings' },
        { label: 'Team', path: '/admin/team', icon: <UsersRound size={18} />, section: 'Settings' },
        { label: 'Subscription', path: '/admin/subscription', icon: <CreditCard size={18} />, section: 'Account' },
    ];

    const groupedItems = navItems.reduce((acc, item) => {
        if (!acc[item.section]) acc[item.section] = [];
        acc[item.section].push(item);
        return acc;
    }, {});

    return (
        <aside className="admin-sidebar">
            <Link to="/" className="admin-sidebar-header" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="admin-logo-box" style={{ background: 'transparent', boxShadow: 'none' }}>
                    <span style={{ fontSize: '1.6rem', lineHeight: 1 }}>🐱</span>
                </div>
                <h2 className="admin-logo-text" style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0, color: '#fff', display: 'flex', gap: '4px' }}>
                    <span>Black</span>
                    <span style={{ color: '#a855f7' }}>Cat</span>
                </h2>
            </Link>
            
            <nav className="admin-sidebar-nav">
                {Object.entries(groupedItems).map(([section, items]) => (
                    <div key={section} className="nav-section">
                        <span className="nav-section-label">{section}</span>
                        {items.map((item) => (
                            <NavLink 
                                key={item.path} 
                                to={item.path} 
                                end={item.path === '/admin'}
                                className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
                            >
                                <i>{item.icon}</i>
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </div>
                ))}

                <div className="sidebar-footer-card">
                    <h4>Upgrade to Pro</h4>
                    <p>Unlock advanced analytics and multi-store management.</p>
                    <div className="upgrade-progress-container">
                        <div className="upgrade-progress-fill"></div>
                    </div>
                    <button className="vibrant-btn">Upgrade Now</button>
                </div>
            </nav>
        </aside>
    );
};

export default AdminSidebar;
