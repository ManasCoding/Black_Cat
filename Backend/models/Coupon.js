import mongoose from 'mongoose';

const couponSchema = new mongoose.Schema({
    code: {
        type: String,
        required: [true, 'Please provide a coupon code'],
        unique: true,
        uppercase: true,
        trim: true
    },
    discountType: {
        type: String,
        required: true,
        enum: ['Percentage', 'Fixed', 'Service'], // Service for Free Shipping etc.
        default: 'Percentage'
    },
    discountValue: {
        type: Number,
        required: [true, 'Please provide a discount value'],
        default: 0
    },
    minPurchase: {
        type: Number,
        default: 0
    },
    expiryDate: {
        type: Date,
        required: [true, 'Please provide an expiry date']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    description: {
        type: String,
        required: true
    },
    title: {
        type: String,
        required: true
    },
    color: {
        type: String,
        default: '#7c3aed'
    }
}, {
    timestamps: true
});

const Coupon = mongoose.model('Coupon', couponSchema);
export default Coupon;
