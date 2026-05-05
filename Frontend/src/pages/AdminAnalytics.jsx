import React, { useState, useEffect, useMemo } from 'react';
import { 
    ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
    CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
    BarChart, Bar, LineChart, Line
} from 'recharts';
import { 
    TrendingUp, Users, DollarSign, Activity, 
    ShoppingBag, ArrowUpRight, ArrowDownRight, 
    Globe, MousePointer2, RefreshCcw, Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#7c3aed', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

const AdminAnalytics = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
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
            console.error('Fetch analytics data error:', error);
        } finally {
            setLoading(false);
        }
    };

    // --- CALCULATED METRICS ---
    const metrics = useMemo(() => {
        const validOrders = orders.filter(o => !o.isCancelled);
        const totalRevenue = validOrders.reduce((acc, o) => acc + o.totalPrice, 0);
        const totalOrdersCount = validOrders.length;
        const aov = totalOrdersCount ? Math.round(totalRevenue / totalOrdersCount) : 0;
        
        return {
            totalRevenue,
            totalOrdersCount,
            aov,
            conversionRate: 3.82, // Mocked
            bounceRate: 42.5,     // Mocked
            activeUsers: 1284      // Mocked
        };
    }, [orders]);

    const kpiCards = [
        { label: 'Average Order Value', value: `₹${metrics.aov.toLocaleString()}`, trend: '+12.5%', icon: <DollarSign size={20} />, color: '#7c3aed' },
        { label: 'Conversion Rate', value: `${metrics.conversionRate}%`, trend: '+2.1%', icon: <MousePointer2 size={20} />, color: '#3b82f6' },
        { label: 'Return Customer Rate', value: '24.8%', trend: '-0.5%', icon: <RefreshCcw size={20} />, color: '#10b981' },
        { label: 'Customer Satisfaction', value: '4.8/5', trend: '+0.2%', icon: <Star size={20} />, color: '#f59e0b' },
    ];

    const chartData = useMemo(() => {
        const data = [];
        for (let i = 11; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - (i * 3)); // Showing last 36 days in 3-day chunks
            const dateStr = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
            
            const periodOrders = orders.filter(o => {
                const od = new Date(o.createdAt);
                const diffTime = Math.abs(d - od);
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                return diffDays <= 3 && !o.isCancelled;
            });

            data.push({
                name: dateStr,
                revenue: periodOrders.reduce((acc, o) => acc + o.totalPrice, 0),
                orders: periodOrders.length
            });
        }
        return data;
    }, [orders]);

    const channelData = [
        { name: 'Direct', value: 400 },
        { name: 'Social', value: 300 },
        { name: 'Search', value: 200 },
        { name: 'Referral', value: 100 },
    ];

    const handleExportReport = () => {
        if (orders.length === 0) return alert("No data to export!");
        
        const headers = ["Order ID", "Customer Name", "Customer Email", "Revenue (INR)", "Date Ordered", "Status"];
        const rows = orders.map(order => [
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
        link.setAttribute("download", `analytics_report_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="admin-analytics">
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0 }}>Business Intelligence</h2>
                    <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>Detailed performance tracking and revenue velocity.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="tab-pill active">Real-time</button>
                    <button className="tab-pill" onClick={handleExportReport} style={{ cursor: 'pointer' }}>Export Report</button>
                </div>
            </div>

            {/* KPI Section */}
            <div className="dashboard-stat-row" style={{ marginBottom: '25px' }}>
                {kpiCards.map((card, i) => (
                    <div key={i} className="glass-card stat-item-refined">
                        <div className="stat-icon-wrapper" style={{ background: `${card.color}15`, color: card.color }}>
                            {card.icon}
                        </div>
                        <div className="stat-info">
                            <span className="label-refined">{card.label}</span>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                                <span className="value-refined" style={{ fontSize: '1.4rem' }}>{card.value}</span>
                                <span style={{ fontSize: '0.7rem', color: card.trend.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: 700 }}>
                                    {card.trend}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Charts Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '25px', marginBottom: '25px' }}>
                <div className="glass-card" style={{ padding: '20px' }}>
                    <div className="card-header-refined">
                        <h3>Revenue & Order Velocity</h3>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <span style={{ fontSize: '0.7rem', color: 'var(--admin-text-dim)' }}>30D Trend</span>
                            <TrendingUp size={14} color="#10b981" />
                        </div>
                    </div>
                    <div style={{ width: '100%', height: '350px' }}>
                        <ResponsiveContainer>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="name" stroke="#848da0" fontSize={11} tickLine={false} axisLine={false} />
                                <YAxis stroke="#848da0" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v >= 1000 ? v/1000 + 'k' : v}`} />
                                <Tooltip 
                                    contentStyle={{ background: '#0a0a0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                                <Area type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} fill="transparent" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '20px' }}>
                    <h3>Channel Contribution</h3>
                    <div style={{ width: '100%', height: '240px' }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={channelData}
                                    innerRadius={70}
                                    outerRadius={90}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {channelData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ marginTop: '20px' }}>
                        {channelData.map((c, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: COLORS[i] }}></div>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--admin-text-dim)' }}>{c.name}</span>
                                </div>
                                <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>{c.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Row: Table and Demographic */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '25px' }}>
                
                <div className="glass-card">
                    <div className="card-header-refined">
                        <h3>Product Performance</h3>
                        <button style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: '#fff', padding: '5px 12px', borderRadius: '6px', fontSize: '0.7rem' }}>View All</button>
                    </div>
                    <table className="compact-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Quantity Sold</th>
                                <th>Revenue</th>
                                <th>Growth</th>
                            </tr>
                        </thead>
                        <tbody>
                            {[
                                { name: 'Premium Cotton Tee', sold: 482, rev: '₹1,24,000', growth: '+12%' },
                                { name: 'Summer Breeze Shirt', sold: 312, rev: '₹88,200', growth: '+8%' },
                                { name: 'Classic Street Hoodie', sold: 254, rev: '₹2,54,000', growth: '+15%' },
                                { name: 'Relaxed Fit Chinos', sold: 198, rev: '₹79,200', growth: '-2%' },
                            ].map((p, i) => (
                                <tr key={i}>
                                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                                    <td>{p.sold} <small style={{opacity: 0.5}}>units</small></td>
                                    <td style={{ fontWeight: 700 }}>{p.rev}</td>
                                    <td>
                                        <span style={{ color: p.growth.startsWith('+') ? '#10b981' : '#ef4444', fontWeight: 700, fontSize: '0.75rem' }}>
                                            {p.growth}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="glass-card">
                    <h3>Session Demographics</h3>
                    <div style={{ width: '100%', height: '220px' }}>
                        <ResponsiveContainer>
                            <BarChart data={[
                                { name: 'Mumbai', val: 400 },
                                { name: 'Delhi', val: 300 },
                                { name: 'Bangalore', val: 200 },
                                { name: 'Chennai', val: 150 },
                                { name: 'Others', val: 50 },
                            ]}>
                                <XAxis dataKey="name" stroke="#848da0" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#0a0a0f', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                                <Bar dataKey="val" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
                        <div style={{ textAlign: 'center' }}>
                            <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 800 }}>82%</span>
                            <span style={{ fontSize: '0.65rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase' }}>Mobile Sessions</span>
                        </div>
                        <div style={{ borderLeft: '1px solid var(--admin-border-light)', paddingLeft: '20px', textAlign: 'center' }}>
                            <span style={{ display: 'block', fontSize: '1.2rem', fontWeight: 800 }}>18%</span>
                            <span style={{ fontSize: '0.65rem', color: 'var(--admin-text-dim)', textTransform: 'uppercase' }}>Desktop/Web</span>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminAnalytics;
