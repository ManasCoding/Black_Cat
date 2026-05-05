import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './AdminLogin.css';
import { useAuth } from '../context/AuthContext';

const AdminLogin = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const { email, password } = formData;

    const onChange = e => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const onSubmit = async e => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        try {
            const response = await fetch('http://localhost:7000/api/users/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                // First perform regular login
                login(data.user, data.token);
                
                // Then check for admin status specifically for this portal
                if (data.user.isAdmin) {
                    navigate('/admin');
                } else {
                    setError('Unauthorized: Admin privileges required for this portal.');
                }
            } else {
                setError(data.message || 'Authentication failed');
            }
        } catch (err) {
            setError('System error. Please check server connection.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-container">
            <div className="admin-login-card">
                <div className="admin-security-header">
                    <div className="security-icon-wrapper">
                        <svg width="40" height="40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                        <div className="scan-line"></div>
                    </div>
                    <h2>Admin Portal</h2>
                    <div className="security-status">
                        <div className="status-dot"></div>
                        Secure System Access
                    </div>
                </div>
                
                {error && <div className="admin-login-error">{error}</div>}

                <form className="admin-login-form" onSubmit={onSubmit}>
                    <div className="admin-input-group">
                        <label htmlFor="email">Admin Interface ID</label>
                        <div className="admin-input-wrapper">
                            <input
                                type="email"
                                placeholder="Identification Email"
                                name="email"
                                value={email}
                                onChange={onChange}
                                required
                            />
                        </div>
                    </div>
                    <div className="admin-input-group">
                        <label htmlFor="password">Security Protocol</label>
                        <div className="admin-input-wrapper">
                            <input
                                type="password"
                                placeholder="Access Password"
                                name="password"
                                value={password}
                                onChange={onChange}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="admin-submit-btn" disabled={loading}>
                        {loading ? 'Authenticating...' : 'Authorize Access'}
                    </button>
                </form>

                <div className="admin-login-footer">
                    <Link to="/">Return to Public Site</Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
