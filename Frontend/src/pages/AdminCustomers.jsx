import React, { useState, useEffect } from 'react';
import { Search, UserPlus, MoreHorizontal, Mail, Phone, Calendar, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AdminCustomers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [activeTab, setActiveTab] = useState('Order History');
    const [searchTerm, setSearchTerm] = useState('');
    const { token } = useAuth();

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/orders', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = await res.json();
            
            if (res.ok) {
                const userMap = {};
                data.forEach(order => {
                    if (!order.user) return;
                    const userId = order.user._id;
                    if (!userMap[userId]) {
                        userMap[userId] = {
                            id: userId,
                            name: order.user.fullName || order.user.username || 'User',
                            email: order.user.email || 'No email provided',
                            avatar: order.user.profileImage || '',
                            ordersCount: 0,
                            spent: 0,
                            status: 'Active',
                            joins: new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                            orders: [],
                            phone: order.phoneNumber || 'N/A',
                            address: order.shippingAddress || 'N/A'
                        };
                    }
                    userMap[userId].ordersCount += 1;
                    userMap[userId].spent += order.totalPrice;
                    userMap[userId].orders.push(order);
                    if (order.user.profileImage) userMap[userId].avatar = order.user.profileImage;
                    if (userMap[userId].phone === 'N/A' && order.phoneNumber) userMap[userId].phone = order.phoneNumber;
                    if (userMap[userId].address === 'N/A' && order.shippingAddress) userMap[userId].address = order.shippingAddress;
                });
                
                // Sort by most spent
                const sortedCustomers = Object.values(userMap).sort((a, b) => b.spent - a.spent);
                setCustomers(sortedCustomers);
            }
        } catch (error) {
            console.error('Failed to fetch customers', error);
        } finally {
            setLoading(false);
        }
    };

    if (selectedCustomer) {
        return (
            <div className="admin-customers">
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                    <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--admin-accent)' }}>7.</span> 
                        <button onClick={() => setSelectedCustomer(null)} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                            <ArrowLeft size={16} />
                        </button>
                        Customer Details
                    </h2>
                </div>

                <div className="glass-card" style={{ padding: '30px' }}>
                    <div style={{ display: 'flex', gap: '40px', marginBottom: '40px', flexWrap: 'wrap' }}>
                        {/* Customer Info */}
                        <div style={{ display: 'flex', gap: '20px', flex: '1', minWidth: '300px' }}>
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--admin-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', fontWeight: 'bold', overflow: 'hidden' }}>
                                {selectedCustomer.avatar ? (
                                    <img src={selectedCustomer.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    (selectedCustomer.name || 'U').charAt(0).toUpperCase()
                                )}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>{selectedCustomer.name}</h3>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--admin-text-dim)', fontSize: '0.9rem' }}>
                                    <Mail size={14} /> {selectedCustomer.email}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--admin-text-dim)', fontSize: '0.9rem' }}>
                                    <Phone size={14} /> {selectedCustomer.phone}
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--admin-text-dim)', fontSize: '0.9rem' }}>
                                    <span style={{ fontSize: '12px' }}>📍</span> {selectedCustomer.address}
                                </div>
                            </div>
                        </div>

                        {/* Customer Stats */}
                        <div style={{ flex: '1', display: 'flex', gap: '20px', background: 'rgba(255,255,255,0.02)', padding: '20px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                            <div style={{ flex: '1' }}>
                                <p style={{ margin: '0 0 10px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Total Orders</p>
                                <h4 style={{ margin: 0, fontSize: '1.2rem' }}>{selectedCustomer.ordersCount}</h4>
                            </div>
                            <div style={{ flex: '1' }}>
                                <p style={{ margin: '0 0 10px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Total Spent</p>
                                <h4 style={{ margin: 0, fontSize: '1.2rem' }}>₹{selectedCustomer.spent.toLocaleString()}</h4>
                            </div>
                            <div style={{ flex: '1' }}>
                                <p style={{ margin: '0 0 10px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Customer Since</p>
                                <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{selectedCustomer.joins}</h4>
                            </div>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', gap: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '30px', paddingBottom: '10px' }}>
                        {['Order History', 'Profile', 'Addresses', 'Activity'].map(tab => (
                            <div 
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                style={{ 
                                    color: activeTab === tab ? 'var(--admin-accent)' : 'var(--admin-text-dim)', 
                                    borderBottom: activeTab === tab ? '2px solid var(--admin-accent)' : '2px solid transparent', 
                                    paddingBottom: '10px', 
                                    marginBottom: '-11px', 
                                    fontWeight: activeTab === tab ? 600 : 400, 
                                    fontSize: '0.95rem', 
                                    cursor: 'pointer',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {tab}
                            </div>
                        ))}
                    </div>

                    {/* Tab Content */}
                    {activeTab === 'Order History' && (
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>
                                    <th style={{ padding: '15px 0' }}>Order ID</th>
                                    <th style={{ padding: '15px 0' }}>Status</th>
                                    <th style={{ padding: '15px 0' }}>Amount</th>
                                    <th style={{ padding: '15px 0' }}>Date</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {selectedCustomer.orders.map(order => (
                                    <tr key={order._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '15px 0', fontSize: '0.9rem' }}>#{order._id.substring(0, 8).toUpperCase()}</td>
                                        <td style={{ padding: '15px 0' }}>
                                            <span style={{ 
                                                background: order.isDelivered ? 'rgba(16, 185, 129, 0.1)' : order.isCancelled ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)', 
                                                color: order.isDelivered ? '#10b981' : order.isCancelled ? '#ef4444' : '#f59e0b', 
                                                padding: '4px 10px', 
                                                borderRadius: '6px', 
                                                fontSize: '0.75rem', 
                                                fontWeight: 600 
                                            }}>
                                                {order.isDelivered ? 'Delivered' : order.isCancelled ? 'Cancelled' : 'Processing'}
                                            </span>
                                        </td>
                                        <td style={{ padding: '15px 0', fontSize: '0.9rem' }}>₹{order.totalPrice.toLocaleString()}</td>
                                        <td style={{ padding: '15px 0', fontSize: '0.9rem', color: 'var(--admin-text-dim)' }}>
                                            {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </td>
                                        <td style={{ padding: '15px 0', textAlign: 'right' }}>
                                            <span style={{ color: 'var(--admin-accent)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}>View</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {activeTab === 'Profile' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '25px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <h4 style={{ margin: '0 0 20px 0', fontSize: '1.1rem', color: '#fff' }}>Personal Information</h4>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={{ margin: '0 0 5px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Full Name</p>
                                        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, overflowWrap: 'anywhere' }}>{selectedCustomer.name}</p>
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={{ margin: '0 0 5px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Email Address</p>
                                        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, overflowWrap: 'anywhere' }}>{selectedCustomer.email}</p>
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={{ margin: '0 0 5px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Phone Number</p>
                                        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, overflowWrap: 'anywhere' }}>{selectedCustomer.phone}</p>
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <p style={{ margin: '0 0 5px 0', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>Account Status</p>
                                        <p style={{ margin: 0, fontSize: '1rem', fontWeight: 500, color: '#10b981' }}>Active</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Addresses' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                            <div style={{ background: 'rgba(255,255,255,0.02)', padding: '25px', borderRadius: '15px', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                <div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                                        <h4 style={{ margin: 0, fontSize: '1.1rem', color: '#fff' }}>Default Shipping Address</h4>
                                        <span style={{ background: 'rgba(124, 58, 237, 0.1)', color: 'var(--admin-accent)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600 }}>Primary</span>
                                    </div>
                                    <p style={{ margin: '0 0 5px 0', color: 'var(--admin-text-dim)', lineHeight: '1.6' }}>
                                        {selectedCustomer.name}<br/>
                                        {selectedCustomer.address}
                                    </p>
                                </div>
                                <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 15px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>Edit</button>
                            </div>
                        </div>
                    )}

                    {activeTab === 'Activity' && (
                        <div style={{ padding: '10px 0' }}>
                            <div style={{ position: 'relative', paddingLeft: '30px', borderLeft: '2px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '30px' }}>
                                {selectedCustomer.orders.map((order, index) => (
                                    <div key={order._id} style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '-37px', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: index === 0 ? 'var(--admin-accent)' : 'rgba(255,255,255,0.2)', border: '2px solid #0f172a' }}></div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--admin-accent)', fontWeight: 600 }}>
                                            {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                        <h4 style={{ margin: '0 0 5px 0', fontSize: '1.05rem', color: '#fff' }}>Placed Order #{order._id.substring(0, 8).toUpperCase()}</h4>
                                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--admin-text-dim)' }}>Order amount: ₹{order.totalPrice.toLocaleString()} - {order.isDelivered ? 'Delivered' : order.isCancelled ? 'Cancelled' : 'Processing'}</p>
                                    </div>
                                ))}
                                <div style={{ position: 'relative' }}>
                                    <div style={{ position: 'absolute', left: '-37px', top: '0', width: '12px', height: '12px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', border: '2px solid #0f172a' }}></div>
                                    <p style={{ margin: '0 0 5px 0', fontSize: '0.85rem', color: 'var(--admin-text-dim)', fontWeight: 600 }}>{selectedCustomer.joins}</p>
                                    <h4 style={{ margin: '0 0 5px 0', fontSize: '1.05rem', color: '#fff' }}>Account Created</h4>
                                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--admin-text-dim)' }}>Customer registered on the platform.</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="admin-customers">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <div className="topbar-search" style={{ margin: 0 }}>
                    <Search size={18} color="#848da0" />
                    <input 
                        type="text" 
                        placeholder="Search customers by name or email..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button style={{ background: 'var(--admin-accent)', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '10px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
                    <UserPlus size={18} /> Add Customer
                </button>
            </div>

            <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '30px', textAlign: 'center', color: 'var(--admin-text-dim)' }}>Loading customers...</div>
                ) : customers.length === 0 ? (
                    <div style={{ padding: '30px', textAlign: 'center', color: 'var(--admin-text-dim)' }}>No customers found.</div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--admin-text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                                <th style={{ padding: '15px 25px' }}>Customer</th>
                                <th style={{ padding: '15px' }}>Orders</th>
                                <th style={{ padding: '15px' }}>Total Spent</th>
                                <th style={{ padding: '15px' }}>Status</th>
                                <th style={{ padding: '15px' }}>Joined Date</th>
                                <th style={{ padding: '15px 25px', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers
                                .filter(c => 
                                    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                    c.email.toLowerCase().includes(searchTerm.toLowerCase())
                                )
                                .map(c => (
                                <tr key={c.id} style={{ borderBottom: '1px solid var(--admin-border-light)', cursor: 'pointer' }} onClick={() => setSelectedCustomer(c)}>
                                    <td style={{ padding: '15px 25px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '36px', height: '36px', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--admin-accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden' }}>
                                                {c.avatar ? (
                                                    <img src={c.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                ) : (
                                                    (c.name || 'U').charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <div>
                                                <span style={{ display: 'block', fontWeight: 600, fontSize: '0.9rem' }}>{c.name}</span>
                                                <small style={{ color: 'var(--admin-text-dim)', fontSize: '0.75rem' }}>{c.email}</small>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', fontWeight: 500 }}>{c.ordersCount}</td>
                                    <td style={{ padding: '15px', fontWeight: 700 }}>₹{c.spent.toLocaleString()}</td>
                                    <td style={{ padding: '15px' }}>
                                        <span style={{ 
                                            background: c.status === 'Active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
                                            color: c.status === 'Active' ? '#10b981' : '#ef4444', 
                                            padding: '4px 10px', 
                                            borderRadius: '100px', 
                                            fontSize: '0.75rem', 
                                            fontWeight: 600 
                                        }}>{c.status}</span>
                                    </td>
                                    <td style={{ padding: '15px', color: 'var(--admin-text-dim)', fontSize: '0.85rem' }}>{c.joins}</td>
                                    <td style={{ padding: '15px 25px', textAlign: 'right' }}>
                                        <button style={{ background: 'transparent', border: 'none', color: 'var(--admin-text-dim)', cursor: 'pointer' }}>
                                            <MoreHorizontal size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminCustomers;
