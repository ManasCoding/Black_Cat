import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, Search, Plus, Trash2, Edit } from 'lucide-react';

const API = 'http://localhost:7000/api/products';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await fetch(API);
            const data = await res.json();
            setProducts(data);
        } catch (error) {
            console.error('Failed to load products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"?`)) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`${API}/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchProducts();
        } catch (err) {
            console.error('Delete error:', err);
        }
    };

    const filteredProducts = products.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="admin-products">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div className="topbar-search" style={{ margin: 0 }}>
                    <Search size={18} color="#848da0" />
                    <input 
                        type="text" 
                        placeholder="Filter by name or category..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <button 
                    onClick={() => navigate('/admin/add-product')}
                    style={{ 
                        background: 'var(--admin-accent)', 
                        color: '#fff', 
                        border: 'none', 
                        padding: '10px 20px', 
                        borderRadius: '10px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        cursor: 'pointer',
                        fontWeight: 600
                    }}
                >
                    <Plus size={18} /> Add Product
                </button>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--admin-text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '15px 25px' }}>Product</th>
                            <th style={{ padding: '15px' }}>Category</th>
                            <th style={{ padding: '15px' }}>Price</th>
                            <th style={{ padding: '15px' }}>Collection</th>
                            <th style={{ padding: '15px 25px', textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>Loading inventory...</td></tr>
                        ) : filteredProducts.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>No products found matching your search.</td></tr>
                        ) : filteredProducts.map(p => (
                            <tr key={p._id} style={{ borderBottom: '1px solid var(--admin-border-light)' }}>
                                <td style={{ padding: '15px 25px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                        <img 
                                            src={p.image && p.image !== 'no-image.jpg' ? p.image : 'https://via.placeholder.com/40x40'} 
                                            alt={p.name} 
                                            style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }}
                                        />
                                        <div>
                                            <span style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem' }}>{p.name}</span>
                                            <small style={{ color: 'var(--admin-text-dim)', fontSize: '0.75rem' }}>ID: {p._id.slice(-6).toUpperCase()}</small>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{ 
                                        background: 'rgba(124, 58, 237, 0.1)', 
                                        color: 'var(--admin-accent)', 
                                        padding: '4px 10px', 
                                        borderRadius: '6px', 
                                        fontSize: '0.75rem',
                                        fontWeight: 600 
                                    }}>{p.category}</span>
                                </td>
                                <td style={{ padding: '15px', fontWeight: 700 }}>₹{p.price.toLocaleString()}</td>
                                <td style={{ padding: '15px', color: 'var(--admin-text-dim)' }}>{p.collectionName || '-'}</td>
                                <td style={{ padding: '15px 25px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                        <button style={{ background: 'transparent', border: 'none', color: 'var(--admin-text-dim)', cursor: 'pointer' }}>
                                            <Edit size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(p._id, p.name)}
                                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminProducts;
