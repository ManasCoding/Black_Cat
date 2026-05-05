import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, ChevronRight, FileDown, Calendar, Ban, Clock, CheckCircle, Package, MapPin, Search } from 'lucide-react';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('active'); // active, delivered, cancelled, all
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedDateFilter, setSelectedDateFilter] = useState('');
    const [geoLocation, setGeoLocation] = useState(null);
    const [locationError, setLocationError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const itemsPerPage = 8;
    const { token } = useAuth();

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            setOrders(data);
        } catch (error) {
            console.error('Fetch orders error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeliver = async (orderId) => {
        try {
            const res = await fetch(`http://localhost:7000/api/orders/${orderId}/deliver`, {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) fetchOrders();
        } catch (error) {
            console.error('Update delivery error:', error);
        }
    };

    // Filtering
    let displayList = orders;
    if (activeTab === 'active') displayList = orders.filter(o => !o.isCancelled && !o.isDelivered);
    if (activeTab === 'delivered') displayList = orders.filter(o => !o.isCancelled && o.isDelivered);
    if (activeTab === 'cancelled') displayList = orders.filter(o => o.isCancelled);

    if (selectedDateFilter) {
        displayList = displayList.filter(o => {
            const dateObj = new Date(o.createdAt);
            const yyyy = dateObj.getFullYear();
            const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
            const dd = String(dateObj.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}` === selectedDateFilter;
        });
    }

    if (searchTerm) {
        displayList = displayList.filter(o => 
            o._id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (o.user?.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (o.user?.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (o.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }

    // Pagination
    const totalPages = Math.ceil(displayList.length / itemsPerPage) || 1;
    const paginatedOrders = displayList.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const handleExportCSV = () => {
        if (displayList.length === 0) return alert("No data to export!");
        const headers = ["Order ID", "Customer Name", "Customer Email", "Revenue (INR)", "Date Ordered", "Status"];
        const rows = displayList.map(order => [
            order._id.substring(order._id.length - 8).toUpperCase(),
            order.user?.fullName || order.user?.username || 'User',
            order.user?.email || 'N/A',
            order.totalPrice,
            new Date(order.createdAt).toLocaleDateString('en-IN', {month: 'short', day: 'numeric', year: 'numeric'}),
            order.isCancelled ? "Cancelled" : order.isDelivered ? "Delivered" : "Processing"
        ]);
        
        let csvContent = "data:text/csv;charset=utf-8," 
            + headers.join(",") + "\n"
            + rows.map(e => e.join(",")).join("\n");
            
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `orders_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-orders">
            <div className="glass-card" style={{ padding: '0px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 25px', borderBottom: '1px solid var(--admin-border-light)' }}>
                    <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
                        {['active', 'delivered', 'cancelled', 'all'].map(tab => {
                            let count = 0;
                            if (tab === 'active') count = orders.filter(o => !o.isCancelled && !o.isDelivered).length;
                            else if (tab === 'delivered') count = orders.filter(o => !o.isCancelled && o.isDelivered).length;
                            else if (tab === 'cancelled') count = orders.filter(o => o.isCancelled).length;
                            else if (tab === 'all') count = orders.length;

                            return (
                                <button 
                                    key={tab}
                                    onClick={() => { setActiveTab(tab); setCurrentPage(1); }}
                                    style={{ 
                                        background: activeTab === tab ? 'var(--admin-accent)' : 'transparent',
                                        border: 'none',
                                        color: activeTab === tab ? '#fff' : 'var(--admin-text-dim)',
                                        padding: '8px 16px',
                                        borderRadius: '8px',
                                        fontSize: '0.85rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        textTransform: 'capitalize'
                                    }}
                                >
                                    {tab} ({count})
                                </button>
                            );
                        })}
                        
                        <div style={{ marginLeft: '15px', position: 'relative', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '8px', padding: '6px 12px', width: '250px' }}>
                            <Search size={16} color="#848da0" />
                            <input 
                                type="text" 
                                placeholder="Search by ID or customer..." 
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                                style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', marginLeft: '8px', outline: 'none', width: '100%' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '8px', padding: '6px 12px' }}>
                            <Calendar size={16} color="#fff" />
                            <input 
                                type="date" 
                                value={selectedDateFilter}
                                onChange={(e) => { setSelectedDateFilter(e.target.value); setCurrentPage(1); }}
                                style={{ 
                                    background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', marginLeft: '8px', outline: 'none'
                                }}
                            />
                        </div>
                        <button 
                            onClick={handleExportCSV}
                            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '8px 15px', borderRadius: '8px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                        >
                            <FileDown size={16} /> Export
                        </button>
                        <button 
                             onClick={() => {
                                 if (!navigator.geolocation) {
                                     setLocationError('Geolocation not supported');
                                     return;
                                 }
                                 navigator.geolocation.getCurrentPosition(
                                     (pos) => {
                                         setGeoLocation({ lat: pos.coords.latitude.toFixed(4), lng: pos.coords.longitude.toFixed(4) });
                                         setLocationError('');
                                     },
                                     (err) => setLocationError(err.message)
                                 );
                             }}
                             style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '8px 12px', borderRadius: '8px', fontSize: '0.85rem', cursor: 'pointer' }}
                         >
                             Get Location
                         </button>
                         {geoLocation && (
                             <span style={{ color: '#fff', marginLeft: '10px', fontSize: '0.85rem' }}>
                                 Lat: {geoLocation.lat}, Lng: {geoLocation.lng}
                             </span>
                         )}
                         {locationError && (
                             <span style={{ color: '#ef4444', marginLeft: '10px', fontSize: '0.85rem' }}>
                                 {locationError}
                             </span>
                         )}
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.01)', color: 'var(--admin-text-dim)', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                            <th style={{ padding: '15px 25px' }}>Order ID</th>
                            <th style={{ padding: '15px' }}>Customer</th>
                            <th style={{ padding: '15px' }}>Amount</th>
                            <th style={{ padding: '15px' }}>Date</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px 25px', textAlign: 'right' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>Loading orders...</td></tr>
                        ) : paginatedOrders.length === 0 ? (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '40px', opacity: 0.5 }}>No orders found.</td></tr>
                        ) : paginatedOrders.map(order => (
                            <tr key={order._id} style={{ borderBottom: '1px solid var(--admin-border-light)' }}>
                                <td style={{ padding: '15px 25px', fontFamily: 'monospace', fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--admin-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 'bold', overflow: 'hidden' }}>
                                            {order.user?.profileImage ? (
                                                <img src={order.user.profileImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            ) : (
                                                (order.user?.fullName || order.user?.username || 'U').charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontWeight: 600 }}>{order.user?.fullName || order.user?.username || 'User'}</span>
                                            <small style={{ color: 'var(--admin-text-dim)', fontSize: '0.75rem' }}>{order.user?.email || 'No email'}</small>
                                        </div>
                                    </div>
                                </td>
                                <td style={{ padding: '15px', fontWeight: 700 }}>₹{order.totalPrice.toLocaleString()}</td>
                                <td style={{ padding: '15px', fontSize: '0.85rem' }}>{new Date(order.createdAt).toLocaleDateString('en-IN', {month: 'short', day: 'numeric', year: 'numeric'})}</td>
                                <td style={{ padding: '15px' }}>
                                    {order.isCancelled ? (
                                        <span style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '4px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600 }}>Cancelled</span>
                                    ) : order.isDelivered ? (
                                        <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '4px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600 }}>Delivered</span>
                                    ) : (
                                        <span style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '4px 10px', borderRadius: '100px', fontSize: '0.75rem', fontWeight: 600 }}>Processing</span>
                                    )}
                                </td>
                                <td style={{ padding: '15px 25px', textAlign: 'right' }}>
                                    {!order.isDelivered && !order.isCancelled ? (
                                        <button 
                                            onClick={() => handleDeliver(order._id)}
                                            style={{ background: 'var(--admin-accent)', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                                        >
                                            Deliver
                                        </button>
                                    ) : (
                                        <span style={{ fontSize: '0.8rem', opacity: 0.3 }}>Resolved</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 25px' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>Page {currentPage} of {totalPages}</span>
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '8px', borderRadius: '8px', cursor: 'pointer', opacity: currentPage === 1 ? 0.5 : 1 }}
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <button 
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => p + 1)}
                            style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '8px', borderRadius: '8px', cursor: 'pointer', opacity: currentPage === totalPages ? 0.5 : 1 }}
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOrders;
