import React from 'react';
import { 
    ChevronLeft, Edit, Share2, Eye, 
    Star, ShoppingBag, Package, TrendingUp,
    ShieldCheck, Truck, RefreshCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AdminProductDetails = () => {
    const navigate = useNavigate();

    return (
        <div className="admin-product-details">
            <button 
                onClick={() => navigate('/admin/products')}
                style={{ 
                    background: 'transparent', border: 'none', color: 'var(--admin-text-dim)', 
                    display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '20px' 
                }}
            >
                <ChevronLeft size={18} /> Back to Products
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '40px' }}>
                {/* Product Images */}
                <div style={{ display: 'flex', gap: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} style={{ width: '60px', height: '60px', borderRadius: '8px', border: '1px solid var(--admin-border-light)', overflow: 'hidden', background: '#0a0a0f' }}>
                                <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200" alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: i === 1 ? 1 : 0.5 }} />
                            </div>
                        ))}
                    </div>
                    <div style={{ flex: 1, height: '500px', borderRadius: '16px', border: '1px solid var(--admin-border-light)', overflow: 'hidden', background: '#0a0a0f' }}>
                        <img src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800" alt="product" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                </div>

                {/* Product Info */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 12px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600 }}>In Stock</span>
                        <div style={{ display: 'flex', gap: '10px' }}>
                            <button className="icon-btn"><Edit size={18} /></button>
                            <button className="icon-btn"><Share2 size={18} /></button>
                        </div>
                    </div>

                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: '0 0 10px 0' }}>Modern Wireless Headphones</h1>
                    <p style={{ color: 'var(--admin-text-dim)', fontSize: '1.1rem', marginBottom: '20px' }}>Premium noise-cancelling over-ear headphones with 40-hour battery life and spatial audio support.</p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px' }}>
                        <div style={{ display: 'flex', gap: '4px' }}>
                            {[1, 2, 3, 4, 5].map(i => <Star key={i} size={18} fill={i <= 4 ? '#f59e0b' : 'none'} color="#f59e0b" />)}
                        </div>
                        <span style={{ color: 'var(--admin-text-dim)', fontSize: '0.9rem' }}>(124 customer reviews)</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '20px', marginBottom: '40px' }}>
                        <span style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--admin-accent)' }}>₹8,999.00</span>
                        <span style={{ fontSize: '1.2rem', color: 'var(--admin-text-dim)', textDecoration: 'line-through' }}>₹12,499.00</span>
                        <span style={{ color: '#ef4444', fontWeight: 600 }}>28% OFF</span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
                        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                            <div style={{ color: 'var(--admin-accent)', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}><ShoppingBag size={24} /></div>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)' }}>Total Sales</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>452 Units</span>
                        </div>
                        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                            <div style={{ color: '#3b82f6', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}><Eye size={24} /></div>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)' }}>Views (30d)</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>12.5k</span>
                        </div>
                        <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                            <div style={{ color: '#10b981', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}><TrendingUp size={24} /></div>
                            <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)' }}>Growth</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 700 }}>+4.2%</span>
                        </div>
                    </div>

                    <div className="glass-card">
                        <h3>Inventory Details</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--admin-text-dim)' }}>Category</span>
                                <span style={{ fontWeight: 600 }}>Electronics</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--admin-text-dim)' }}>SKU</span>
                                <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>WH-1000XM5</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--admin-text-dim)' }}>Stock Level</span>
                                <div style={{ textAlign: 'right' }}>
                                    <span style={{ fontWeight: 600, color: '#10b981' }}>84 units left</span>
                                    <div style={{ width: '150px', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '10px', marginTop: '8px', overflow: 'hidden' }}>
                                        <div style={{ width: '84%', height: '100%', background: '#10b981' }}></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminProductDetails;
