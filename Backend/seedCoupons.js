import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Coupon from './models/Coupon.js';

dotenv.config();

const coupons = [
    {
        code: 'WELCOME25',
        discountType: 'Percentage',
        discountValue: 25,
        title: 'Welcome Reward',
        description: 'Applicable on your first purchase above ₹1,999.',
        minPurchase: 1999,
        expiryDate: new Date('2026-12-31'),
        color: '#7c3aed'
    },
    {
        code: 'STYLE500',
        discountType: 'Fixed',
        discountValue: 500,
        title: 'Fashion Week Special',
        description: 'Flat ₹500 discount on all premium graphic tees.',
        minPurchase: 2000,
        expiryDate: new Date('2026-05-10'),
        color: '#ec4899'
    },
    {
        code: 'BLACKCAT10',
        discountType: 'Percentage',
        discountValue: 10,
        title: 'Loyalty Bonus',
        description: '10% OFF on your next order. No minimum purchase.',
        minPurchase: 0,
        expiryDate: new Date('2026-06-15'),
        color: '#3b82f6'
    }
];

const seedCoupons = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding coupons...');
        
        await Coupon.deleteMany({});
        console.log('Cleared existing coupons');

        await Coupon.insertMany(coupons);
        console.log(`Successfully seeded ${coupons.length} coupons!`);
        
        process.exit();
    } catch (error) {
        console.error('Error seeding coupons:', error);
        process.exit(1);
    }
};

seedCoupons();
