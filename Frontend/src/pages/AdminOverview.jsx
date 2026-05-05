import React, { useState, useEffect, useMemo } from 'react';
import { 
    Wallet, ShoppingBag, Truck, Clock, 
    ArrowUpRight, ArrowDownRight, Box,
    ChevronDown, Home, Layers, Zap,
    MessageSquare, Settings, HelpCircle,
    Calendar, MoreHorizontal, Filter, 
    Download, CheckCircle, Ban, FileText,
    TrendingUp, Users
} from 'lucide-react';
import { 
    ResponsiveContainer, LineChart, Line, AreaChart, 
    Area, XAxis, YAxis, CartesianGrid, Tooltip,
    PieChart, Pie, Cell, Legend
} from 'recharts';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#7c3aed'];

const AdminOverview = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Active Orders');
    const [dateFilter, setDateFilter] = useState('Today');
    const [customDate, setCustomDate] = useState('');
    const [chartTimeframe, setChartTimeframe] = useState('This Week');
    const { token, user } = useAuth();
    
    // Mock data for Channel Contribution - in a real app this would come from the backend
    const channelData = [
        { name: 'Direct', value: 40, color: '#7c3aed' },
        { name: 'Social', value: 30, color: '#3b82f6' },
        { name: 'Search', value: 20, color: '#10b981' },
        { name: 'Referral', value: 10, color: '#f59e0b' }
    ];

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

    const filteredOrders = useMemo(() => {
        if (!orders.length) return [];
        let filtered = [...orders];

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        if (dateFilter === 'Custom' && customDate) {
            filtered = filtered.filter(o => {
                const od = new Date(o.createdAt);
                const odDateStr = `${od.getFullYear()}-${String(od.getMonth() + 1).padStart(2, '0')}-${String(od.getDate()).padStart(2, '0')}`;
                return odDateStr === customDate;
            });
        } else if (dateFilter === 'Today') {
            filtered = filtered.filter(o => new Date(o.createdAt) >= today);
        } else if (dateFilter === 'This Week') {
            const firstDayOfWeek = new Date(today);
            firstDayOfWeek.setDate(today.getDate() - today.getDay());
            filtered = filtered.filter(o => new Date(o.createdAt) >= firstDayOfWeek);
        } else if (dateFilter === 'This Month') {
            const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
            filtered = filtered.filter(o => new Date(o.createdAt) >= firstDayOfMonth);
        } else if (dateFilter === 'This Year') {
            const firstDayOfYear = new Date(today.getFullYear(), 0, 1);
            filtered = filtered.filter(o => new Date(o.createdAt) >= firstDayOfYear);
        }
        return filtered;
    }, [orders, dateFilter, customDate]);

    // --- QUANTITATIVE LOGIC ---
    const stats = useMemo(() => {
        const validOrders = filteredOrders.filter(o => !o.isCancelled);
        const filteredRevenue = validOrders.reduce((acc, o) => acc + o.totalPrice, 0);
        
        const allValidOrders = orders.filter(o => !o.isCancelled);
        const totalRevenue = allValidOrders.reduce((acc, o) => acc + o.totalPrice, 0);
        
        const awaitingDelivery = filteredOrders.filter(o => !o.isCancelled && !o.isDelivered).length;
        const awaitingPickup = awaitingDelivery; 
        const totalOrdersCount = allValidOrders.length;

        const dateLabel = dateFilter === 'Custom' ? 'Selected Date' : dateFilter;

        return [
            { label: `${dateLabel} Revenue`, value: `₹${filteredRevenue.toLocaleString()}`, icon: <Wallet size={20} />, color: "#7c3aed" },
            { label: `${dateLabel} Orders`, value: validOrders.length.toString(), icon: <ShoppingBag size={20} />, color: "#3b82f6" },
            { label: "Awaiting Delivery", value: awaitingDelivery.toString(), icon: <Truck size={20} />, color: "#10b981" },
            { label: "Awaiting Pickup", value: awaitingPickup.toString(), icon: <Clock size={20} />, color: "#f59e0b" },
            { label: "Total Revenue", value: `₹${totalRevenue.toLocaleString()}`, icon: <TrendingUp size={20} />, color: "#8b5cf6" },
            { label: "Total Orders", value: totalOrdersCount.toString(), icon: <Box size={20} />, color: "#ec4899" },
            { avgValue: totalOrdersCount ? Math.round(totalRevenue / totalOrdersCount) : 0 }
        ];
    }, [orders, filteredOrders, dateFilter]);

    const activeOrdersList = useMemo(() => {
        if (activeTab === 'Delivered Orders') return filteredOrders.filter(o => o.isDelivered && !o.isCancelled).slice(0, 5);
        if (activeTab === 'Cancelled Orders') return filteredOrders.filter(o => o.isCancelled).slice(0, 5);
        if (activeTab === 'Active Orders') return filteredOrders.filter(o => !o.isDelivered && !o.isCancelled).slice(0, 5);
        return filteredOrders.slice(0, 5); // All
    }, [filteredOrders, activeTab]);

    const chartData = useMemo(() => {
        const data = [];
        const now = new Date();
        
        if (chartTimeframe === 'This Week') {
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = d.toLocaleDateString('en-IN', { weekday: 'short' });
                const dayOrders = orders.filter(o => {
                    const od = new Date(o.createdAt);
                    return od.getDate() === d.getDate() && od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear() && !o.isCancelled;
                });
                data.push({
                    name: dateStr,
                    rev: dayOrders.reduce((acc, o) => acc + o.totalPrice, 0),
                    orders: dayOrders.length
                });
            }
        } else if (chartTimeframe === 'This Month') {
            for (let i = 29; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const dateStr = `${d.getDate()} ${d.toLocaleDateString('en-IN', { month: 'short' })}`;
                const dayOrders = orders.filter(o => {
                    const od = new Date(o.createdAt);
                    return od.getDate() === d.getDate() && od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear() && !o.isCancelled;
                });
                data.push({
                    name: i % 5 === 0 ? dateStr : '', // Only show label every 5 days for clarity
                    fullDate: dateStr,
                    rev: dayOrders.reduce((acc, o) => acc + o.totalPrice, 0),
                    orders: dayOrders.length
                });
            }
        } else if (chartTimeframe === 'This Year') {
            for (let i = 11; i >= 0; i--) {
                const d = new Date();
                d.setMonth(d.getMonth() - i);
                const dateStr = d.toLocaleDateString('en-IN', { month: 'short' });
                const monthOrders = orders.filter(o => {
                    const od = new Date(o.createdAt);
                    return od.getMonth() === d.getMonth() && od.getFullYear() === d.getFullYear() && !o.isCancelled;
                });
                data.push({
                    name: dateStr,
                    rev: monthOrders.reduce((acc, o) => acc + o.totalPrice, 0),
                    orders: monthOrders.length
                });
            }
        }
        return data;
    }, [orders, chartTimeframe]);

    const pieData = [
        { name: 'Cancelled', value: filteredOrders.filter(o => o.isCancelled).length },
        { name: 'Pending', value: filteredOrders.filter(o => !o.isDelivered && !o.isCancelled).length },
        { name: 'Delivered', value: filteredOrders.filter(o => o.isDelivered && !o.isCancelled).length },
    ].filter(d => d.value > 0);

    const handleExportReport = () => {
        if (filteredOrders.length === 0) return alert("No data to export!");
        
        const headers = ["Order ID", "Customer Name", "Customer Email", "Revenue (INR)", "Date Ordered", "Status"];
        const rows = filteredOrders.map(order => [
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
        link.setAttribute("download", `report_${dateFilter}_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-overview">
            {/* Header Content Topbar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
                <div style={{ display: 'flex', gap: '10px' }}>
                    {['Today', 'This Week', 'This Month', 'This Year'].map(filter => (
                        <button 
                            key={filter}
                            className={`tab-pill ${dateFilter === filter ? 'active' : ''}`}
                            onClick={() => { setDateFilter(filter); setCustomDate(''); }}
                        >
                            {filter}
                        </button>
                    ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--admin-border-light)' }}>
                        <Calendar size={14} color="#fff" />
                        <input 
                            type="date" 
                            value={customDate}
                            onChange={(e) => { 
                                setCustomDate(e.target.value); 
                                if(e.target.value) setDateFilter('Custom'); 
                            }}
                            style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '0.85rem', marginLeft: '8px', outline: 'none' }}
                        />
                    </div>
                    <button 
                        onClick={handleExportReport}
                        style={{ background: 'var(--admin-accent)', border: 'none', color: '#fff', padding: '8px 16px', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                    >
                        <Download size={16} /> Export Report
                    </button>
                </div>
            </div>

            {/* Top 6 Stats Row */}
            <div className="dashboard-stat-row">
                {stats.slice(0, 6).map((stat, i) => (
                    <div key={i} className="glass-card stat-item-refined">
                        <div className="stat-icon-wrapper" style={{ background: `${stat.color}15`, color: stat.color }}>
                            {stat.icon}
                        </div>
                        <div className="stat-info">
                            <span className="label-refined">{stat.label}</span>
                            <span className="value-refined">{stat.value}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="dashboard-main-row">
                
                {/* LEFT COLUMN: Tables */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    
                    {/* Active Orders Card */}
                    <div className="glass-card">
                        <div className="tab-group" style={{ marginBottom: '15px' }}>
                            {['Active Orders', 'Delivered Orders', 'Cancelled Orders', 'All Orders'].map(tab => (
                                <button 
                                    key={tab} 
                                    onClick={() => setActiveTab(tab)}
                                    className={`tab-pill ${activeTab === tab ? 'active' : ''}`}
                                >
                                    {tab} ({
                                        tab === 'Active Orders' ? filteredOrders.filter(o => !o.isDelivered && !o.isCancelled).length :
                                        tab === 'Delivered Orders' ? filteredOrders.filter(o => o.isDelivered && !o.isCancelled).length :
                                        tab === 'Cancelled Orders' ? filteredOrders.filter(o => o.isCancelled).length : filteredOrders.length
                                    })
                                </button>
                            ))}
                        </div>

                        <table className="compact-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer Name</th>
                                    <th>Revenue</th>
                                    <th>Date Ordered</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px', opacity: 0.5 }}>Loading orders...</td></tr>
                                ) : activeOrdersList.length === 0 ? (
                                    <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px', opacity: 0.5 }}>No orders matching filter.</td></tr>
                                ) : activeOrdersList.map((order, i) => (
                                    <tr key={i}>
                                        <td style={{ fontWeight: 600 }}>#{order._id.slice(-8).toUpperCase()}</td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <div style={{ width: '24px', height: '24px', borderRadius: '50%', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--admin-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 'bold', overflow: 'hidden' }}>
                                                    {order.user?.profileImage ? (
                                                        <img src={order.user.profileImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                    ) : (
                                                        (order.user?.fullName || order.user?.username || 'U').charAt(0).toUpperCase()
                                                    )}
                                                </div>
                                                <span>{order.user?.fullName || order.user?.username || 'User'}</span>
                                            </div>
                                        </td>
                                        <td style={{ fontWeight: 700 }}>₹{order.totalPrice.toLocaleString()}</td>
                                        <td style={{ color: 'var(--admin-text-dim)' }}>{new Date(order.createdAt).toLocaleDateString('en-IN', {month: 'short', day: 'numeric'})}</td>
                                        <td>
                                            <span className="badge-status badge-outline" style={{ color: order.isCancelled ? '#ef4444' : order.isDelivered ? '#10b981' : '#3b82f6', borderColor: 'currentColor' }}>
                                                {order.isCancelled ? 'Cancelled' : order.isDelivered ? 'Delivered' : 'Processing'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '15px 0 0', marginTop: '15px', borderTop: '1px solid var(--admin-border-light)' }}>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <span style={{ color: 'var(--admin-text-dim)', fontSize: '0.75rem' }}>Showing latest entries</span>
                            </div>
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <button onClick={fetchOrders} style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer' }}>Refresh</button>
                            </div>
                        </div>
                    </div>

                    {/* Secondary List - Cancelled / Exceptional List */}
                    <div className="glass-card">
                        <div className="card-header-refined">
                            <h3>Exception Monitoring</h3>
                            <span style={{ fontSize: '0.7rem', color: '#ef4444' }}>{filteredOrders.filter(o => o.isCancelled).length} Cancellations {dateFilter === 'Custom' ? '' : dateFilter}</span>
                        </div>
                        <table className="compact-table">
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Potential Loss</th>
                                    <th>Action Taken</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredOrders.filter(o => o.isCancelled).slice(0, 3).map((item, i) => (
                                    <tr key={i}>
                                        <td style={{ color: 'var(--admin-text-dim)' }}>#{item._id.slice(-6)}</td>
                                        <td style={{ fontWeight: 600 }}>{item.user?.fullName || item.user?.username || 'User'}</td>
                                        <td style={{ fontWeight: 700, color: '#ef4444' }}>₹{item.totalPrice.toLocaleString()}</td>
                                        <td><span style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '2px 8px', borderRadius: '4px', fontSize: '0.65rem', fontWeight: 700 }}>REFUNDED</span></td>
                                    </tr>
                                ))}
                                {filteredOrders.filter(o => o.isCancelled).length === 0 && (
                                    <tr><td colSpan="4" style={{ textAlign: 'center', opacity: 0.5, padding: '10px' }}>No cancellations to monitor.</td></tr>
                                ) }
                            </tbody>
                        </table>
                    </div>

                </div>

                {/* RIGHT COLUMN: Charts & Mini Stats */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    
                    {/* Top Charts Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                        <div className="glass-card" style={{ padding: '15px' }}>
                            <h4 style={{ fontSize: '0.8rem', marginBottom: '15px' }}>Revenue Trend</h4>
                            <div style={{ width: '100%', height: '120px' }}>
                                <ResponsiveContainer>
                                    <AreaChart data={chartData}>
                                        <defs>
                                            <linearGradient id="colRev" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3}/>
                                                <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <Area type="monotone" dataKey="rev" stroke="#7c3aed" fill="url(#colRev)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                        <div className="glass-card" style={{ padding: '15px' }}>
                            <h4 style={{ fontSize: '0.8rem', marginBottom: '15px' }}>Transaction Volume</h4>
                            <div style={{ width: '100%', height: '120px' }}>
                                <ResponsiveContainer>
                                    <LineChart data={chartData}>
                                        <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} dot={false} />
                                    </LineChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Mini Stats Row */}
                    <div className="glass-card" style={{ padding: '15px', display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase' }}>Daily Growth</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>+4.2%</span>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: '#10b981' }}>Positive Trend</span>
                        </div>
                        <div style={{ borderLeft: '1px solid var(--admin-border-light)', paddingLeft: '15px' }}>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase' }}>Avg Task Load</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>{Math.round(filteredOrders.length / 7) || 0} <small style={{fontSize: '0.7rem', opacity: 0.5}}>pd</small></span>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--admin-text-dim)' }}>Optimal</span>
                        </div>
                        <div style={{ borderLeft: '1px solid var(--admin-border-light)', paddingLeft: '15px' }}>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase' }}>Ticket Value</span>
                            <span style={{ fontSize: '1.2rem', fontWeight: 800 }}>₹{stats[6].avgValue.toLocaleString()}</span>
                            <span style={{ display: 'block', fontSize: '0.65rem', color: '#3b82f6' }}>Quality KPI</span>
                        </div>
                    </div>

                    {/* Pie Chart & Activity */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                        {/* Channel Contribution Donut Chart */}
                        <div className="glass-card" style={{ padding: '15px' }}>
                            <h4 style={{ fontSize: '0.8rem', marginBottom: '15px', fontWeight: 600 }}>Channel Contribution</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                                <div style={{ width: '160px', height: '160px', position: 'relative' }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={channelData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={70}
                                                paddingAngle={5}
                                                dataKey="value"
                                                stroke="none"
                                            >
                                                {channelData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '0.7rem' }}
                                                itemStyle={{ color: '#fff' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    
                                    {/* Total Value in Center */}
                                    <div style={{ 
                                        position: 'absolute', 
                                        top: '50%', 
                                        left: '50%', 
                                        transform: 'translate(-50%, -50%)', 
                                        textAlign: 'center',
                                        width: '100%'
                                    }}>
                                        <div style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.5px', lineHeight: 1 }}>₹{stats[4].value.replace('₹', '')}</div>
                                        <div style={{ fontSize: '0.6rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase', letterSpacing: '1.5px', marginTop: '3px', fontWeight: 600 }}>Total</div>
                                    </div>
                                </div>
                                
                                {/* Custom Legend at Bottom */}
                                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '5px' }}>
                                    {channelData.map((item, i) => (
                                        <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }}></div>
                                                <span style={{ fontSize: '0.75rem', color: '#cbd5e1', fontWeight: 500 }}>{item.name}</span>
                                            </div>
                                            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#fff' }}>{item.value}%</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            {/* Bottom Large Section: Revenue Overview & Recent Activity */}
            <div className="dashboard-bottom-row">
                <div className="glass-card" style={{ padding: '25px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Revenue Overview</h3>
                        <select 
                            value={chartTimeframe}
                            onChange={(e) => setChartTimeframe(e.target.value)}
                            style={{ 
                                background: 'rgba(255,255,255,0.05)', 
                                padding: '6px 12px', 
                                borderRadius: '8px', 
                                fontSize: '0.8rem', 
                                color: '#fff',
                                border: '1px solid var(--admin-border-light)',
                                cursor: 'pointer',
                                outline: 'none'
                            }}
                        >
                            <option value="This Week" style={{ background: '#1e293b' }}>This Week</option>
                            <option value="This Month" style={{ background: '#1e293b' }}>This Month</option>
                            <option value="This Year" style={{ background: '#1e293b' }}>This Year</option>
                        </select>
                    </div>
                    <div style={{ width: '100%', height: '350px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenueMain" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: 'var(--admin-text-dim)', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{ fill: 'var(--admin-text-dim)', fontSize: 12 }}
                                    tickFormatter={(val) => `₹${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
                                />
                                <Tooltip 
                                    contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', color: '#fff' }}
                                    itemStyle={{ color: '#fff' }}
                                    cursor={{ stroke: '#7c3aed', strokeWidth: 2 }}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="rev" 
                                    stroke="#7c3aed" 
                                    strokeWidth={4}
                                    fillOpacity={1} 
                                    fill="url(#colorRevenueMain)" 
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '25px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '30px' }}>Recent Activity</h3>
                    <div className="timeline-container">
                        {filteredOrders.slice(0, 6).map((order, i) => (
                            <div key={i} className="timeline-item">
                                <div className="timeline-icon-box" style={{ background: order.isCancelled ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)', color: order.isCancelled ? '#ef4444' : '#3b82f6' }}>
                                    {order.isCancelled ? <Ban size={14} /> : <CheckCircle size={14} />}
                                </div>
                                <div className="timeline-content">
                                    <h4 style={{ fontSize: '0.9rem', fontWeight: 600 }}>{order.isCancelled ? 'Order Cancelled' : 'Order Processed'}</h4>
                                    <p style={{ fontSize: '0.8rem', opacity: 0.7 }}>#{order._id.slice(-6)} • {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                </div>
                            </div>
                        ))}
                        {filteredOrders.length === 0 && <p style={{ fontSize: '0.7rem', opacity: 0.5 }}>No recent activity.</p>}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
