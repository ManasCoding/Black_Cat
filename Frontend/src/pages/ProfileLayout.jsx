import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import ProfileSidebar from '../components/ProfileSidebar';
import './Profile.css';

const ProfileLayout = () => {
    const location = useLocation();

    // Navigation items for mobile nav
    const navItems = [
        { path: '/profile', label: 'Overview' },
        { path: '/profile/orders', label: 'Orders' },
        { path: '/profile/wishlist', label: 'Wishlist' },
        { path: '/profile/reviews', label: 'Reviews' },
        { path: '/profile/coupons', label: 'Coupons' },
        { path: '/profile/notifications', label: 'Alerts' },
        { path: '/profile/settings', label: 'Settings' },
    ];

    const isActive = (path) => {
        if (path === '/profile') return location.pathname === '/profile';
        return location.pathname.startsWith(path);
    };

    return (
        <div className="profile-page-wrapper">
            <div className="profile-grid-container">
                <ProfileSidebar />
                <main className="profile-content-main">
                    {/* Mobile Navigation - Only visible on screens < 1024px via CSS */}
                    <nav className="mobile-profile-nav">
                        {navItems.map((item, index) => (
                            <Link 
                                key={index} 
                                to={item.path} 
                                className={`mobile-nav-link ${isActive(item.path) ? 'active' : ''}`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                    <div className="profile-route-content">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ProfileLayout;
