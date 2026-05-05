import React from 'react';
import { Save, Shield, Bell, CreditCard, Layout, Zap, Globe, Mail } from 'lucide-react';

const AdminSettings = () => {
    const settingsGroups = [
        { 
            title: 'General Settings', 
            icon: <Globe size={20} />, 
            fields: [
                { label: 'Store Name', value: 'Black Cat', type: 'text' },
                { label: 'Store Email', value: 'support@blackcat.com', type: 'email' },
                { label: 'Phone Number', value: '+91 98765 43210', type: 'text' },
                { label: 'Currency', value: 'INR (₹)', type: 'select', options: ['INR (₹)', 'USD ($)', 'EUR (€)'] }
            ] 
        },
        { 
            title: 'Security & Access', 
            icon: <Shield size={20} />, 
            fields: [
                { label: 'Two-Factor Auth', value: 'Enabled', type: 'toggle' },
                { label: 'Admin Login Alert', value: 'Enabled', type: 'toggle' },
                { label: 'Session Timeout', value: '30 mins', type: 'select', options: ['15 mins', '30 mins', '1 hr'] }
            ] 
        }
    ];

    return (
        <div className="admin-settings">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '30px' }}>
                <div className="settings-sidebar">
                    <div className="glass-card" style={{ padding: '10px' }}>
                        {[
                            { label: 'General', icon: <Globe size={18} />, active: true },
                            { label: 'Shipping', icon: <Layout size={18} /> },
                            { label: 'Payments', icon: <CreditCard size={18} /> },
                            { label: 'Email', icon: <Mail size={18} /> },
                            { label: 'Notifications', icon: <Bell size={18} /> },
                            { label: 'Integrations', icon: <Zap size={18} /> },
                            { label: 'Security', icon: <Shield size={18} /> },
                        ].map((item, i) => (
                            <button key={i} style={{ 
                                width: '100%', 
                                display: 'flex', 
                                alignItems: 'center', 
                                gap: '12px', 
                                padding: '12px 15px', 
                                background: item.active ? 'rgba(124, 58, 237, 0.1)' : 'transparent',
                                border: 'none',
                                color: item.active ? 'var(--admin-accent)' : 'var(--admin-text-dim)',
                                borderRadius: '10px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: '0.9rem',
                                textAlign: 'left',
                                marginBottom: '5px'
                            }}>
                                {item.icon} {item.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="settings-content">
                    {settingsGroups.map((group, i) => (
                        <div key={i} className="glass-card" style={{ marginBottom: '25px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', paddingBottom: '15px', borderBottom: '1px solid var(--admin-border-light)' }}>
                                <div style={{ color: 'var(--admin-accent)' }}>{group.icon}</div>
                                <h3 style={{ margin: 0 }}>{group.title}</h3>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {group.fields.map((field, j) => (
                                    <div key={j} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', alignItems: 'center' }}>
                                        <label style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)', fontWeight: 600 }}>{field.label}</label>
                                        
                                        {field.type === 'toggle' ? (
                                            <div style={{ width: '40px', height: '20px', background: 'var(--admin-accent)', borderRadius: '10px', position: 'relative', cursor: 'pointer' }}>
                                                <div style={{ width: '16px', height: '16px', background: '#fff', borderRadius: '50%', position: 'absolute', top: '2px', right: '2px' }}></div>
                                            </div>
                                        ) : field.type === 'select' ? (
                                            <select style={{ background: '#0a0a0f', border: '1px solid var(--admin-border-light)', borderRadius: '8px', padding: '10px', color: '#fff', outline: 'none' }}>
                                                {field.options.map(opt => <option key={opt}>{opt}</option>)}
                                            </select>
                                        ) : (
                                            <input 
                                                type={field.type} 
                                                defaultValue={field.value}
                                                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '8px', padding: '10px', color: '#fff', outline: 'none' }} 
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                        <button style={{ background: 'transparent', border: '1px solid var(--admin-border-light)', color: '#fff', padding: '10px 25px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
                        <button style={{ background: 'var(--admin-accent)', border: 'none', color: '#fff', padding: '10px 25px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Save size={18} /> Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminSettings;
