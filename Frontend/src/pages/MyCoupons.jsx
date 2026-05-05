import React, { useState, useEffect } from 'react';
import { Tag, Copy, Check, Ticket, Clock, Info, ShieldCheck } from 'lucide-react';

const MyCoupons = () => {
    const [copiedId, setCopiedId] = useState(null);
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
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
        fetchCoupons();
    }, []);

    const handleCopy = (code, id) => {
        navigator.clipboard.writeText(code);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <div className="coupons-dashboard-fragment" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div className="profile-dashboard-header" style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--profile-card)', borderRadius: '20px', border: '1px solid var(--profile-border)' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem' }}>My Rewards</h2>
                    <p style={{ color: 'var(--profile-text-dim)', margin: '5px 0 0 0' }}>Exclusive offers and discount vouchers curated for you.</p>
                </div>
                <div style={{ background: 'rgba(124, 58, 237, 0.1)', padding: '15px 25px', borderRadius: '15px', border: '1px dashed var(--profile-accent)', textAlign: 'center' }}>
                    <div style={{ color: 'var(--profile-accent)', fontWeight: 800, fontSize: '1.2rem' }}>{coupons.length}</div>
                    <small style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--profile-text-dim)' }}>Active Vouchers</small>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
                {coupons.map((coupon) => (
                    <div key={coupon._id} className="coupon-card" style={{ 
                        background: 'var(--profile-card)', 
                        border: '1px solid var(--profile-border)', 
                        borderRadius: '20px', 
                        overflow: 'hidden',
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column'
                    }}>
                        {/* Decorative Ticket Cutouts */}
                        <div style={{ position: 'absolute', top: '50%', left: '-10px', width: '20px', height: '20px', background: 'var(--profile-bg)', borderRadius: '50%', transform: 'translateY(-50%)', border: '1px solid var(--profile-border)', zIndex: 1 }}></div>
                        <div style={{ position: 'absolute', top: '50%', right: '-10px', width: '20px', height: '20px', background: 'var(--profile-bg)', borderRadius: '50%', transform: 'translateY(-50%)', border: '1px solid var(--profile-border)', zIndex: 1 }}></div>

                        <div style={{ background: `linear-gradient(135deg, ${coupon.color}20, ${coupon.color}05)`, padding: '25px', borderBottom: '1px dashed var(--profile-border)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                                <div style={{ background: coupon.color, color: '#fff', padding: '4px 12px', borderRadius: '8px', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                    {coupon.discountType}
                                </div>
                                <div style={{ color: 'var(--profile-text-dim)', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.75rem' }}>
                                    <Clock size={14} /> Exp: {new Date(coupon.expiryDate).toLocaleDateString()}
                                </div>
                            </div>
                            <h3 style={{ margin: '0 0 5px 0', fontSize: '1.8rem', color: coupon.color }}>
                                {coupon.discountType === 'Percentage' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} OFF`}
                            </h3>
                            <div style={{ fontWeight: 700, fontSize: '1rem' }}>{coupon.title}</div>
                        </div>

                        <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                            <p style={{ margin: '0 0 20px 0', fontSize: '0.85rem', color: 'var(--profile-text-dim)', lineHeight: 1.5 }}>
                                {coupon.description}
                            </p>
                            
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <div style={{ 
                                    flex: 1, 
                                    background: 'rgba(255,255,255,0.03)', 
                                    border: '1px solid var(--profile-border)', 
                                    borderRadius: '10px', 
                                    padding: '10px 15px', 
                                    fontFamily: 'monospace', 
                                    fontSize: '1rem', 
                                    fontWeight: 700, 
                                    display: 'flex', 
                                    justifyContent: 'space-between', 
                                    alignItems: 'center' 
                                }}>
                                    <span style={{ color: coupon.color }}>{coupon.code}</span>
                                    <button 
                                        onClick={() => handleCopy(coupon.code, coupon._id)}
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: copiedId === coupon._id ? '#10b981' : 'var(--profile-text-dim)', transition: 'all 0.2s' }}
                                    >
                                        {copiedId === coupon._id ? <Check size={18} /> : <Copy size={18} />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Loyalty Status Section */}
            <div style={{ background: 'var(--profile-card)', border: '1px solid var(--profile-border)', borderRadius: '20px', padding: '30px', display: 'flex', gap: '30px', alignItems: 'center', marginTop: '10px' }}>
                <div style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)', width: '80px', height: '80px', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 10px 30px rgba(124, 58, 237, 0.4)' }}>
                    <ShieldCheck size={40} color="#fff" />
                </div>
                <div style={{ flex: 1 }}>
                    <h3 style={{ margin: '0 0 8px 0' }}>Unlock More Rewards</h3>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--profile-text-dim)', lineHeight: 1.6 }}>
                        You're only <span style={{ color: '#fff', fontWeight: 700 }}>₹1,499</span> away from becoming a <span style={{ color: 'var(--profile-accent)', fontWeight: 700 }}>VIP Member</span>. 
                        VIPs get early access to drops and flat 15% discount on all orders.
                    </p>
                </div>
                <button style={{ background: 'transparent', border: '1px solid var(--profile-border)', color: '#fff', padding: '12px 25px', borderRadius: '12px', fontWeight: 600, cursor: 'pointer' }}>
                    View Loyalty Tiers
                </button>
            </div>
        </div>
    );
};

export default MyCoupons;
