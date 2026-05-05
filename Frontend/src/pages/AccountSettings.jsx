import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, MapPin, Bell, Shield, CheckCircle, AlertCircle, ArrowLeft, Camera, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AccountSettings.css';

const AccountSettings = () => {
    const { user, token, updateProfile, uploadProfileImage } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    
    // Determine active tab from URL hash or default to 'profile'
    const [activeTab, setActiveTab] = useState(location.hash === '#address' ? 'address' : 'profile');
    
    const [formData, setFormData] = useState({
        username: user?.username || '',
        email: user?.email || '',
        fullName: user?.fullName || '',
        phoneNumber: user?.phoneNumber || '',
        address: {
            street: user?.address?.street || '',
            city: user?.address?.city || '',
            state: user?.address?.state || '',
            zipCode: user?.address?.zipCode || '',
        }
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [uploading, setUploading] = useState(false);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Basic validation
        if (!file.type.startsWith('image/')) {
            setMessage({ type: 'error', text: 'Please upload an image file.' });
            return;
        }

        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            setMessage({ type: 'error', text: 'Image size should be less than 5MB.' });
            return;
        }

        setUploading(true);
        setMessage({ type: '', text: '' });

        try {
            const result = await uploadProfileImage(file);
            if (result.success) {
                setMessage({ type: 'success', text: 'Profile picture updated!' });
            } else {
                setMessage({ type: 'error', text: result.message || 'Upload failed.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'An error occurred during upload.' });
        } finally {
            setUploading(false);
        }
    };


    useEffect(() => {
        if (!user) navigate('/login');
    }, [user, navigate]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleGetLocation = () => {
        if (!navigator.geolocation) {
            setMessage({ type: 'error', text: 'Geolocation is not supported by your browser.' });
            return;
        }

        setLoading(true);
        navigator.geolocation.getCurrentPosition(async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                // Reverse geocoding using Nominatim (OpenStreetMap)
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`);
                const data = await response.json();
                
                if (data.address) {
                    const addr = data.address;
                    setFormData(prev => ({
                        ...prev,
                        address: {
                            street: addr.road || addr.suburb || addr.neighbourhood || '',
                            city: addr.city || addr.town || addr.village || '',
                            state: addr.state || '',
                            zipCode: addr.postcode || ''
                        }
                    }));
                    setMessage({ type: 'success', text: 'Location detected successfully!' });
                }
            } catch (error) {
                setMessage({ type: 'error', text: 'Failed to fetch address details.' });
            } finally {
                setLoading(false);
            }
        }, (error) => {
            setMessage({ type: 'error', text: 'Location access denied or unavailable.' });
            setLoading(false);
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const success = await updateProfile(formData);
            if (success) {
                setMessage({ type: 'success', text: 'Settings updated successfully!' });
                setTimeout(() => setMessage({ type: '', text: '' }), 3000);
            } else {
                setMessage({ type: 'error', text: 'Failed to update settings.' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: error.message || 'An error occurred.' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <React.Fragment>
                <div className="settings-grid">
                    
                    {/* Navigation Tabs */}
                    <div className="settings-tabs">
                        <button 
                            className={`settings-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
                            onClick={() => setActiveTab('profile')}
                        >
                            <User size={18} /> Profile Info
                        </button>
                        <button 
                            className={`settings-tab-btn ${activeTab === 'address' ? 'active' : ''}`}
                            onClick={() => setActiveTab('address')}
                        >
                            <MapPin size={18} /> Shipping Address
                        </button>
                        <button className="settings-tab-btn">
                            <Bell size={18} /> Notifications
                        </button>
                        <button className="settings-tab-btn">
                            <Shield size={18} /> Security
                        </button>
                    </div>

                    {/* Form Area */}
                    <div className="settings-content">
                        {message.text && (
                            <div style={{ 
                                background: message.type === 'success' ? '#10b98120' : '#ef444420',
                                color: message.type === 'success' ? '#10b981' : '#ef4444',
                                padding: '15px 20px',
                                borderRadius: '12px',
                                marginBottom: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                border: `1px solid ${message.type === 'success' ? '#10b98140' : '#ef444440'}`
                            }}>
                                {message.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                {message.text}
                            </div>
                        )}

                        <div className="settings-card shadow-xl">
                            <form onSubmit={handleSubmit} className="settings-form">
                                
                                {activeTab === 'profile' && (
                                    <>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '25px', marginBottom: '35px', padding: '10px', background: 'var(--profile-card)', borderRadius: '15px', border: '1px solid var(--profile-border)' }}>
                                            <div style={{ position: 'relative' }}>
                                                <div className="settings-avatar-preview">
                                                    {user?.profileImage ? (
                                                        <img src={user.profileImage} alt="Profile" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '2rem', fontWeight: 700 }}>
                                                            {user?.username?.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    {uploading && (
                                                        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                                                            <Loader2 className="animate-spin" color="#fff" />
                                                        </div>
                                                    )}
                                                </div>
                                                <label htmlFor="avatar-upload" style={{ position: 'absolute', bottom: '5px', right: '5px', background: '#7c3aed', color: '#fff', width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)', border: '2px solid var(--profile-bg)' }}>
                                                    <Camera size={16} />
                                                    <input id="avatar-upload" type="file" hidden accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                                </label>
                                            </div>
                                            <div>
                                                <h4 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>Profile Picture</h4>
                                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--profile-text-dim)' }}>
                                                    PNG, JPG or WebP. Max 5MB.
                                                </p>
                                            </div>
                                        </div>

                                        <h3 style={{ margin: '0 0 20px 0' }}>Personal Information</h3>
                                        <div className="form-group-row">
                                            <div className="form-group">
                                                <label>Username</label>
                                                <input name="username" value={formData.username} onChange={handleInputChange} placeholder="Unique username" />
                                            </div>
                                            <div className="form-group">
                                                <label>Full Name</label>
                                                <input name="fullName" value={formData.fullName} onChange={handleInputChange} placeholder="Your display name" />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label>Email Address</label>
                                            <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="name@example.com" />
                                        </div>
                                        <div className="form-group">
                                            <label>Phone Number</label>
                                            <input name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} placeholder="+91 00000 00000" />
                                        </div>
                                    </>
                                )}

                                {activeTab === 'address' && (
                                    <>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                            <h3 style={{ margin: 0 }}>Shipping Address</h3>
                                            <button 
                                                type="button" 
                                                className="location-detect-btn"
                                                onClick={handleGetLocation}
                                                disabled={loading}
                                            >
                                                <MapPin size={16} /> Use Current Location
                                            </button>
                                        </div>
                                        <div className="form-group">
                                            <label>Street Address</label>
                                            <input name="address.street" value={formData.address.street} onChange={handleInputChange} placeholder="House no, Building, Street name" />
                                        </div>
                                        <div className="form-group-row">
                                            <div className="form-group">
                                                <label>City</label>
                                                <input name="address.city" value={formData.address.city} onChange={handleInputChange} placeholder="City" />
                                            </div>
                                            <div className="form-group">
                                                <label>State</label>
                                                <input name="address.state" value={formData.address.state} onChange={handleInputChange} placeholder="State" />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label>ZIP / Postal Code</label>
                                            <input name="address.zipCode" value={formData.address.zipCode} onChange={handleInputChange} placeholder="6-digit code" />
                                        </div>
                                    </>
                                )}

                                <button type="submit" className="save-btn" disabled={loading}>
                                    {loading ? 'Saving Changes...' : 'Save All Changes'}
                                </button>
                            </form>
                        </div>
                    </div>

                </div>
        </React.Fragment>
    );
};

export default AccountSettings;
