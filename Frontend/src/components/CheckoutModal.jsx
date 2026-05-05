import React, { useState } from 'react';
import './CheckoutModal.css';

const CheckoutModal = ({ isOpen, onClose, onConfirm, orderSummary, loading, token }) => {
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [couponError, setCouponError] = useState('');
    const [isApplying, setIsApplying] = useState(false);
    const [formData, setFormData] = useState({
        shippingAddress: '',
        phoneNumber: ''
    });

    const { shippingAddress, phoneNumber } = formData;

    const onChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleApplyCoupon = async (e) => {
        e.preventDefault();
        if (!couponCodeInput) return;
        setIsApplying(true);
        setCouponError('');
        try {
            const res = await fetch('http://localhost:7000/api/coupons/validate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ code: couponCodeInput, cartTotal: orderSummary.itemsPrice })
            });
            const data = await res.json();
            if (res.ok) {
                setAppliedCoupon(data.coupon);
                setCouponError('');
            } else {
                setCouponError(data.message || 'Invalid coupon');
                setAppliedCoupon(null);
            }
        } catch (error) {
            setCouponError('Error applying coupon');
        } finally {
            setIsApplying(false);
        }
    };

    const removeCoupon = () => {
        setAppliedCoupon(null);
        setCouponCodeInput('');
        setCouponError('');
    };

    const finalTotal = appliedCoupon 
        ? Math.max(0, orderSummary.itemsPrice - appliedCoupon.discountAmount) 
        : orderSummary.totalPrice;

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm({ 
            ...formData, 
            discountPrice: appliedCoupon ? appliedCoupon.discountAmount : 0,
            couponCode: appliedCoupon ? appliedCoupon.code : '',
            totalPrice: finalTotal
        });
    };

    if (!isOpen) return null;

    return (
        <div className="checkout-modal-overlay">
            <div className="checkout-modal">
                <div className="checkout-modal-header">
                    <h2>Finalize Order</h2>
                    <p>Enter your details to complete the purchase</p>
                </div>

                <div className="order-summary-mini">
                    <div className="summary-item-row">
                        <span>Items Total</span>
                        <span>₹{orderSummary.itemsPrice.toLocaleString()}</span>
                    </div>
                    {appliedCoupon && (
                        <div className="summary-item-row" style={{ color: '#10b981' }}>
                            <span>Discount ({appliedCoupon.code})</span>
                            <span>-₹{appliedCoupon.discountAmount.toLocaleString()}</span>
                        </div>
                    )}
                    <div className="summary-item-row total">
                        <span>Amount to Pay</span>
                        <span>₹{finalTotal.toLocaleString()}</span>
                    </div>
                </div>

                <div className="coupon-section" style={{ margin: '1.5rem 2rem 0', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
                    {appliedCoupon ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(16, 185, 129, 0.05)', padding: '0.8rem', borderRadius: '0.8rem', border: '1px dashed #10b981' }}>
                            <div>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>Coupon Applied!</p>
                                <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 700 }}>{appliedCoupon.code}</p>
                            </div>
                            <button type="button" onClick={removeCoupon} style={{ background: 'none', border: 'none', color: 'var(--text-light)', cursor: 'pointer', fontSize: '1.2rem' }}>&times;</button>
                        </div>
                    ) : (
                        <div>
                            <div className="coupon-input-group" style={{ display: 'flex', gap: '10px' }}>
                                <input 
                                    type="text" 
                                    placeholder="Enter promo code" 
                                    value={couponCodeInput}
                                    onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                                    style={{ flex: 1, padding: '0.8rem', borderRadius: '0.8rem', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-subtle)', color: '#fff' }}
                                />
                                <button 
                                    type="button"
                                    onClick={handleApplyCoupon}
                                    disabled={isApplying || !couponCodeInput}
                                    style={{ padding: '0.8rem 1.2rem', borderRadius: '0.8rem', background: 'var(--accent)', color: '#fff', border: 'none', cursor: 'pointer', fontWeight: 600, opacity: (isApplying || !couponCodeInput) ? 0.5 : 1 }}
                                >
                                    {isApplying ? '...' : 'Apply'}
                                </button>
                            </div>
                            {couponError && <p style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: '0.5rem', marginLeft: '0.5rem' }}>{couponError}</p>}
                        </div>
                    )}
                </div>

                <form className="checkout-form" onSubmit={handleSubmit}>
                    <div className="checkout-form-group">
                        <label htmlFor="shippingAddress">
                            📍 Delivery Address
                        </label>
                        <textarea
                            id="shippingAddress"
                            name="shippingAddress"
                            placeholder="Complete street address, city, postcode"
                            value={shippingAddress}
                            onChange={onChange}
                            rows="3"
                            required
                        />
                    </div>

                    <div className="checkout-form-group">
                        <label htmlFor="phoneNumber">
                            📞 Contact Number
                        </label>
                        <input
                            type="tel"
                            id="phoneNumber"
                            name="phoneNumber"
                            placeholder="e.g., +91 98765 43210"
                            value={phoneNumber}
                            onChange={onChange}
                            required
                        />
                    </div>

                    <div className="checkout-modal-actions">
                        <button 
                            type="button" 
                            className="modal-btn btn-cancel" 
                            onClick={onClose}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            className="modal-btn btn-confirm"
                            disabled={loading || !shippingAddress || !phoneNumber}
                        >
                            {loading ? 'Processing...' : 'Confirm Order'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CheckoutModal;
