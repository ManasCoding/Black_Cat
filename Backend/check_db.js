import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const checkProducts = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        const count = await Product.countDocuments();
        console.log(`Number of products in DB: ${count}`);
        const products = await Product.find().limit(5);
        console.log('Sample products:', JSON.stringify(products, null, 2));
        process.exit();
    } catch (error) {
        console.error('Error checking products:', error);
        process.exit(1);
    }
};

checkProducts();
