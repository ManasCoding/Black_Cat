import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Footer.css';

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="container footer-grid">

          <div className="footer-brand">
            <p className="footer-email">hello@blackcat.in</p>
            <p className="footer-phone">+91 98765 43210</p>
            <p className="footer-address">42, MG Road, Suite 101<br/>Mumbai, India</p>
          </div>

          <div className="footer-col">
            <h4>Information</h4>
            <ul>
              <li><a href="#">About us</a></li>
              <li><a href="#">Our Blog</a></li>
              <li><a href="#">Start a Return</a></li>
              <li><a href="#">Contact Us</a></li>
              <li><a href="#">Shipping FAQ</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Services</h4>
            <ul>
              <li><a href="#">Printing Services</a></li>
              <li><a href="#">Digital Scanning</a></li>
              <li><a href="#">Design Services</a></li>
              <li><a href="#">Copying Services</a></li>
              <li><a href="#">Print on Demand</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Useful links</h4>
            <ul>
              {user?.isAdmin && (
                <li><Link to="/admin" style={{ color: 'var(--accent-gold)', fontWeight: 'bold' }}>Admin Panel</Link></li>
              )}
              <li><Link to="/profile">My Account</Link></li>
              <li><a href="#">Print Provider</a></li>
              <li><a href="#">Become a Partner</a></li>
              <li><a href="#">Custom Products</a></li>
              <li><a href="#">Make your own shirt</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Newsletter</h4>
            <p className="newsletter-desc">Subscribe to our newsletter.</p>
            <form className="footer-newsletter">
              <input type="email" placeholder="Your email address" />
              <button type="submit">Subscribe</button>
            </form>
          </div>

        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; 2025 Black Cat. All rights reserved.</p>
          <div className="payment-icons">
            <span className="pay-icon">AMEX</span>
            <span className="pay-icon">Apple Pay</span>
            <span className="pay-icon">G Pay</span>
            <span className="pay-icon">Mastercard</span>
            <span className="pay-icon">UPI</span>
            <span className="pay-icon">VISA</span>
          </div>
          <div className="social-icons">
            <a href="#" aria-label="Twitter">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
            </a>
            <a href="#" aria-label="Facebook">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="#" aria-label="Instagram">
              <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="#" aria-label="YouTube">
              <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.95-1.96C18.88 4 12 4 12 4s-6.88 0-8.59.46a2.78 2.78 0 0 0-1.95 1.96A29 29 0 0 0 1 12a29 29 0 0 0 .46 5.58A2.78 2.78 0 0 0 3.41 19.54C5.12 20 12 20 12 20s6.88 0 8.59-.46a2.78 2.78 0 0 0 1.95-1.96A29 29 0 0 0 23 12a29 29 0 0 0-.46-5.58z"/><polygon points="9.75 15.02 15.5 12 9.75 8.98 9.75 15.02" fill="white"/></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
