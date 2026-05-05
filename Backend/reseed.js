import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const baseProducts = [
    { name: "Oversized Hoodie", category: "Apparel", price: 3299 },
    { name: "Cargo Joggers", category: "Bottoms", price: 3899 },
    { name: "Essential Tee", category: "Apparel", price: 1499 },
    { name: "Denim Jacket", category: "Apparel", price: 5499 },
    { name: "Canvas Tote", category: "Accessories", price: 899 },
    { name: "Baseball Cap", category: "Accessories", price: 1199 },
    { name: "Knit Beanie", category: "Accessories", price: 999 },
    { name: "Windbreaker", category: "Outerwear", price: 4299 },
    { name: "Tech Sneakers", category: "Footwear", price: 6499 },
    { name: "Tactical Backpack", category: "Accessories", price: 4899 },
    { name: "Trench Coat", category: "Outerwear", price: 8999 },
    { name: "Bomber Jacket", category: "Outerwear", price: 4599 },
    { name: "Cargo Shorts", category: "Bottoms", price: 2499 },
    { name: "Chelsea Boots", category: "Footwear", price: 7499 },
    { name: "Leather Belt", category: "Accessories", price: 1899 },
    { name: "Wayfarers", category: "Accessories", price: 3299 },
    { name: "Knit Sweater", category: "Apparel", price: 3599 },
    { name: "Tactical Vest", category: "Outerwear", price: 3999 },
    { name: "Runner Shorts", category: "Bottoms", price: 1899 },
    { name: "High-Tops", category: "Footwear", price: 2899 },
];

const categoryImages = {
    "Apparel": "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    "Bottoms": "https://images.unsplash.com/photo-1624371414361-e6e0edccbf1d?auto=format&fit=crop&w=800&q=80",
    "Accessories": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
    "Outerwear": "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
    "Footwear": "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80"
};

const brands = ["HERE&NOW", "WOOSTRO", "aarumple", "SZN", "Roadster", "Friskers", "Tommy Hilfiger", "HRX by Hrithik Roshan"];
const colors = ["Black", "White", "Blue", "Navy Blue", "Green", "Grey", "Red"];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');
        
        await Product.deleteMany({});
        
        let productsToInsert = [];
        
        // Generate 60 products to have a good variety
        for(let i=0; i<60; i++) {
            const base = baseProducts[i % baseProducts.length];
            const brand = brands[Math.floor(Math.random() * brands.length)];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const price = Math.floor(Math.random() * 8000) + 500; // random price 500 to 8500
            
            productsToInsert.push({
                name: `${color} ${base.name} by ${brand}`,
                description: `A beautiful ${color} ${base.name} manufactured by ${brand}. Perfect for any occasion.`,
                price: price,
                category: base.category,
                image: categoryImages[base.category] || "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
                collectionName: "Standard",
                brand: brand,
                color: color
            });
        }

        await Product.insertMany(productsToInsert);
        console.log(`Successfully seeded ${productsToInsert.length} diverse products!`);
        
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedDB();
