import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const { cartCount } = useCart();
  const { getWishlistCount } = useWishlist();

  // Close mobile menu when navigating
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [navigate]);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isSearchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className="header-wrapper">
      <div className="announcement-bar">
        <p>FREE SHIPPING ALL OVER INDIA ON ORDERS ₹1,999+</p>
        <button className="close-btn">&times;</button>
      </div>

      <div className="container">
        <nav className="navbar">
          {/* Hamburger Menu (Mobile Only) */}
          <button
            className={`hamburger ${isMobileMenuOpen ? 'active' : ''}`}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          {/* Navigation Links */}
          <ul className={`nav-links ${isSearchOpen ? 'hidden' : ''} ${isMobileMenuOpen ? 'mobile-open' : ''}`}>
            <li><Link to="/" className="active">Home <span className="arrow">&#9662;</span></Link></li>
            <li><Link to="/collection">Collection <span className="arrow">&#9662;</span></Link></li>
            <li><Link to="/shop">Shop <span className="arrow">&#9662;</span></Link></li>
            <li><Link to="/blog">Blog <span className="arrow">&#9662;</span></Link></li>
            <li className="nav-dropdown">
              <span className="dropdown-trigger">Pages <span className="arrow">&#9662;</span></span>
              <ul className="dropdown-menu">
                <li><Link to="/contact">Contact Us</Link></li>
                <li><a href="#">About Us</a></li>
                <li><a href="#">FAQ</a></li>
              </ul>
            </li>
          </ul>

          <div className={`logo ${isSearchOpen ? 'logo-side' : ''}`}>
            <span style={{ fontSize: '1.4rem', lineHeight: 1 }}>🐱</span>
            <h2>Black Cat</h2>
          </div>

          {/* Inline Search Bar */}
          <div className={`nav-search-container ${isSearchOpen ? 'active' : ''}`}>
            <form onSubmit={handleSearchSubmit} className="search-form">
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoComplete="off"
              />
              <button
                type="button"
                className="close-search-btn"
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery('');
                }}
              >
                &times;
              </button>
            </form>
          </div>

          <div className="nav-actions">
            {!isSearchOpen && (
              <button aria-label="Search" onClick={() => setIsSearchOpen(true)}>
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </button>
            )}

            {isAuthenticated ? (
              <div className="nav-dropdown user-dropdown">
                <span className="dropdown-trigger user-trigger">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.username} className="nav-avatar" />
                  ) : (
                    <img src={`https://ui-avatars.com/api/?name=${user.username}&background=7c3aed&color=fff`} alt={user.username} className="nav-avatar" />
                  )}
                  <span className="username-badge">{user.username}</span>
                </span>
                <ul className="dropdown-menu">
                  {user?.isAdmin && (
                    <>
                      <li><Link to="/admin" style={{ color: 'var(--accent-gold)', fontWeight: 'bold' }}>Admin Panel</Link></li>
                      <li><Link to="/admin/orders" style={{ color: 'var(--accent-gold)', fontWeight: 'bold' }}>Admin Orders</Link></li>
                    </>
                  )}
                  <li><Link to="/profile">My Profile</Link></li>
                  <li><Link to="/profile/orders">My Orders</Link></li>
                  <li><button onClick={logout} className="logout-btn">Log Out</button></li>
                </ul>
              </div>
            ) : (
              <div className="nav-dropdown user-dropdown">
                <span className="dropdown-trigger">
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                </span>
                <ul className="dropdown-menu">
                  <li><Link to="/login">Customer Login</Link></li>
                  <li><Link to="/admin-login" style={{ color: 'var(--accent-gold)', fontWeight: 'bold' }}>Admin Login</Link></li>
                  <li style={{ borderTop: '1px solid var(--border-subtle)', marginTop: '0.5rem' }}>
                    <Link to="/signup">Create Account</Link>
                  </li>
                </ul>
              </div>
            )}

            <Link to="/profile/wishlist" aria-label="Wishlist" className="icon-badge wishlist-icon-btn">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span className="badge">{getWishlistCount()}</span>
            </Link>
            <Link to="/cart" aria-label="Cart" className="icon-badge">
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
              <span className="badge">{cartCount}</span>
            </Link>
            <a href="#" className="talk-btn">Let's Talk</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
