import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Ticket, Plus, Search, Scissors, Clock, CheckCircle2, XCircle } from 'lucide-react';

const AdminCoupons = () => {
    const { token } = useAuth();
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchCoupons = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/coupons');
            const data = await res.json();
            if (res.ok) {
                setCoupons(data);
            }
        } catch (error) {
            console.error('Error fetching coupons:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const deleteCoupon = async (id) => {
        if (!window.confirm('Are you sure you want to delete this coupon?')) return;
        try {
            const res = await fetch(`http://localhost:7000/api/coupons/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            if (res.ok) {
                setCoupons(coupons.filter(c => c._id !== id));
            }
        } catch (error) {
            console.error('Error deleting coupon:', error);
        }
    };

    return (
        <div className="admin-coupons">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '2rem', fontWeight: 800 }}>{coupons.length}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase', lineHeight: 1.2 }}>Total<br/>Coupons</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>{coupons.filter(c => c.isActive).length}</span>
                        <span style={{ fontSize: '0.8rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase', lineHeight: 1.2 }}>Active<br/>Right Now</span>
                    </div>
                    
                    <div style={{ marginLeft: '10px', position: 'relative', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '8px', padding: '6px 12px', width: '250px' }}>
                        <Search size={16} color="#848da0" />
                        <input 
                            type="text" 
                            placeholder="Search by code or type..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', marginLeft: '8px', outline: 'none', width: '100%' }}
                        />
                    </div>
                </div>
                <button style={{ background: 'var(--admin-accent)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                    <Plus size={18} /> Create Coupon
                </button>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--admin-text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '15px 25px' }}>Coupon Code</th>
                            <th style={{ padding: '15px' }}>Type</th>
                            <th style={{ padding: '15px' }}>Value</th>
                            <th style={{ padding: '15px' }}>Usage</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Expiry</th>
                            <th style={{ padding: '15px 25px', textAlign: 'right' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {coupons
                            .filter(c => 
                                c.code.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                c.discountType.toLowerCase().includes(searchTerm.toLowerCase())
                            )
                            .map(c => (
                            <tr key={c._id} style={{ borderBottom: '1px solid var(--admin-border-light)' }}>
                                <td style={{ padding: '15px 25px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ padding: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', color: 'var(--admin-accent)' }}>
                                            <Ticket size={16} />
                                        </div>
                                        <span style={{ fontWeight: 700, letterSpacing: '1px' }}>{c.code}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '15px', fontSize: '0.85rem' }}>{c.discountType}</td>
                                <td style={{ padding: '15px', fontWeight: 700 }}>
                                    {c.discountType === 'Percentage' ? `${c.discountValue}%` : `₹${c.discountValue}`}
                                </td>
                                <td style={{ padding: '15px', fontSize: '0.85rem' }}>-</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ 
                                        background: c.isActive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                                        color: c.isActive ? '#10b981' : '#ef4444', 
                                        padding: '4px 10px', 
                                        borderRadius: '100px', 
                                        fontSize: '0.75rem', 
                                        fontWeight: 600 
                                    }}>{c.isActive ? 'Active' : 'Inactive'}</span>
                                </td>
                                <td style={{ padding: '15px', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>
                                    {new Date(c.expiryDate).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '15px 25px', textAlign: 'right' }}>
                                    <button onClick={() => deleteCoupon(c._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                                        <Scissors size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminCoupons;
