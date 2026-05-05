import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, Edit3, Trash2, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const MyReviews = () => {
    const { token } = useAuth();
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) fetchReviews();
    }, [token]);

    const fetchReviews = async () => {
        try {
            const res = await fetch('http://localhost:7000/api/products/myreviews', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok) setReviews(data);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderStars = (num) => {
        return Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} size={14} fill={i < num ? "#f59e0b" : "none"} color={i < num ? "#f59e0b" : "rgba(255,255,255,0.2)"} />
        ));
    };

    if (loading) return (
        <div style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--profile-text-dim)' }}>
            <div className="animate-pulse">Loading feedback history...</div>
        </div>
    );

    return (
        <div className="reviews-dashboard-fragment" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div className="profile-dashboard-header" style={{ padding: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--profile-card)', borderRadius: '20px', border: '1px solid var(--profile-border)' }}>
                <div>
                    <h2 style={{ margin: 0, fontSize: '1.8rem' }}>My Reviews</h2>
                    <p style={{ color: 'var(--profile-text-dim)', margin: '5px 0 0 0' }}>Share your feedback and help others discover great style.</p>
                </div>
                <div className="stat-box" style={{ padding: '10px 20px', minHeight: 'auto' }}>
                    <span style={{ fontSize: '1.4rem' }}>{reviews.length}</span>
                    <small>Total Reviews</small>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                {reviews.length > 0 ? (
                    reviews.map((review) => (
                        <div key={review._id} className="review-card" style={{ background: 'var(--profile-card)', border: '1px solid var(--profile-border)', borderRadius: '16px', padding: '20px', display: 'flex', gap: '20px' }}>
                            <div className="product-thumb" style={{ width: '80px', height: '80px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                                <img 
                                    src={review.productImage && review.productImage !== 'no-image.jpg' ? review.productImage : 'https://via.placeholder.com/200x200?text=No+Image'} 
                                    alt={review.productName} 
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            </div>
                            
                            <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div>
                                        <h4 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', fontWeight: 700 }}>{review.productName}</h4>
                                        <div style={{ display: 'flex', gap: '4px', marginBottom: '10px' }}>
                                            {renderStars(review.rating)}
                                        </div>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--profile-text-dim)' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p style={{ margin: 0, fontSize: '0.95rem', color: 'rgba(255,255,255,0.8)', lineHeight: 1.6, fontStyle: 'italic' }}>
                                    "{review.comment}"
                                </p>
                                
                                <div style={{ display: 'flex', gap: '20px', marginTop: '15px' }}>
                                    <Link to={`/product/${review.productId}`} style={{ background: 'none', border: 'none', color: 'var(--profile-accent)', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', textDecoration: 'none' }}>
                                        View Product
                                    </Link>
                                    <button style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div style={{ textAlign: 'center', padding: '80px 20px', background: 'var(--profile-card)', borderRadius: '20px', border: '1px solid var(--profile-border)' }}>
                        <div style={{ background: 'rgba(255,255,255,0.05)', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <MessageSquare size={30} color="var(--profile-text-dim)" />
                        </div>
                        <h3 style={{ margin: '0 0 10px 0' }}>No reviews yet</h3>
                        <p style={{ color: 'var(--profile-text-dim)', marginBottom: '25px' }}>You haven't reviewed any products yet. Why not share your thoughts on your latest purchase?</p>
                        <Link to="/profile/orders" style={{ background: 'var(--profile-accent)', color: '#fff', padding: '10px 25px', borderRadius: '10px', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 600 }}>
                            View Recent Orders
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MyReviews;
