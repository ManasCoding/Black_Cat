import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

dotenv.config({ path: '../.env' });

const seedNotifications = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/teespace');
        
        console.log('📡 Connected to MongoDB');
        
        const users = await User.find();
        
        if (users.length === 0) {
            console.log('✖ No users found to seed notifications for.');
            process.exit();
        }

        const notifications = [
            {
                title: 'Welcome to Black Cat Member Hub!',
                message: 'We are thrilled to have you here. Explore your new dashboard to track orders, manage your wishlist, and more.',
                type: 'info',
                link: '/profile'
            },
            {
                title: 'Exclusive Offer for You!',
                message: 'Use code BLACKCAT10 for an extra 10% off on your next purchase. Happy styling!',
                type: 'promo',
                link: '/profile/coupons'
            },
            {
                title: 'Security Alert: Account Verified',
                message: 'Your account has been successfully verified. Your security is our top priority.',
                type: 'success',
                link: '/profile/settings'
            }
        ];

        // Clear existing notifications first for clean test
        await Notification.deleteMany();

        for (const user of users) {
           const userNotifications = notifications.map(n => ({ ...n, user: user._id }));
           await Notification.insertMany(userNotifications);
           console.log(`✅ Seeded ${notifications.length} notifications for user: ${user.username}`);
        }

        console.log('🚀 Seeding complete!');
        process.exit();
    } catch (error) {
        console.error('❌ Seeding Error:', error);
        process.exit(1);
    }
};

seedNotifications();
