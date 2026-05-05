import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Product from './models/Product.js';

dotenv.config();

const blackProducts = [
    {
        name: "Noir Oversized Hoodie",
        description: "A signature heavyweight hoodie in deep obsidian. Features a boxy fit, dropped shoulders, and ultra-soft brushed interior for maximum comfort and style.",
        price: 3299,
        category: "Apparel",
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Stealth Cargo Joggers",
        description: "Technical cargo joggers in matte black. Water-resistant fabric, adjustable toggles, and multi-pocket configuration for the urban explorer.",
        price: 3899,
        category: "Bottoms",
        image: "https://images.unsplash.com/photo-1624371414361-e6e0edccbf1d?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Shadow Essential Tee",
        description: "The perfect black tee. Crafted from premium 240GSM cotton with a clean neckline and superior drape that lasts through every wash.",
        price: 1499,
        category: "Apparel",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Obsidian Denim Jacket",
        description: "A timeless silhouette in jet-black denim. Distressed details and matte black hardware give this classic a modern edge.",
        price: 5499,
        category: "Apparel",
        image: "https://images.unsplash.com/photo-1551537482-f20300fc4ea1?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Onyx Canvas Tote",
        description: "Durable black canvas tote with reinforced handles. Spacious enough for your essentials, minimal enough for any fit.",
        price: 899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Carbon Baseball Cap",
        description: "Structured 6-panel cap in washed black cotton. Features tone-on-tone embroidery and a premium metal clasp.",
        price: 1199,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Midnight Knit Beanie",
        description: "Soft rib-knit beanie in deep charcoal. Essential for the colder months, providing warmth without sacrificing style.",
        price: 999,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Ink Black Windbreaker",
        description: "Lightweight, packable windbreaker in obsidian. Featuring a storm hood and reflective detailing for low-light visibility.",
        price: 4299,
        category: "Outerwear",
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
        collectionName: "Limited Releases"
    },
    {
        name: "Noir Tech Sneakers",
        description: "Engineered mesh and premium leather overlays in monochrome black. Features a high-rebound soul for all-day urban tactical comfort.",
        price: 6499,
        category: "Footwear",
        image: "https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Stealth Tactical Backpack",
        description: "Military-grade 1000D Cordura construction. Multi-compartment design with hidden pockets and waterproof zippers.",
        price: 4899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Obsidian Trench Coat",
        description: "A sophisticated modern take on the classic trench. Double-breasted with premium wool-blend fabric in deep black.",
        price: 8999,
        category: "Outerwear",
        image: "https://images.unsplash.com/photo-1544923246-77307dd654ca?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Dark Matter Bomber",
        description: "Sleek nylon bomber jacket with quilted lining and matte black utility pocket on the sleeve.",
        price: 4599,
        category: "Outerwear",
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Midnight Cargo Shorts",
        description: "Relaxed fit cargo shorts in durable ripstop cotton. Perfect for late-night summer missions.",
        price: 2499,
        category: "Bottoms",
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Void Chelsea Boots",
        description: "Premium nubuck leather Chelsea boots in matte black. Features a chunky lug sole and elasticated side panels.",
        price: 7499,
        category: "Footwear",
        image: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Shadow Leather Belt",
        description: "Full-grain leather belt with a solid brass buckle finished in matte black. A subtle essential for every wardrobe.",
        price: 1899,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1624222247344-550fb8ec5b5d?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Blackout Wayfarers",
        description: "Handcrafted acetate frames with polarized dark lenses. Providing absolute clarity and absolute darkness.",
        price: 3299,
        category: "Accessories",
        image: "https://images.unsplash.com/photo-1511499767390-903390e6fbc1?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Nightshade Knit Sweater",
        description: "Intricately woven cotton-linen blend sweater with a slightly distressed hem for a rugged midnight look.",
        price: 3599,
        category: "Apparel",
        image: "https://images.unsplash.com/photo-1614676471928-2ed0ad1061a4?auto=format&fit=crop&w=800&q=80",
        collectionName: "Midnight Essence"
    },
    {
        name: "Onyx Tactical Vest",
        description: "Adjustable utility vest with multiple MOLLE attachment points and lightweight mesh backing for breathability.",
        price: 3999,
        category: "Outerwear",
        image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80",
        collectionName: "Limited Releases"
    },
    {
        name: "Stealth Runner Shorts",
        description: "Ultra-lightweight performance shorts with a built-in liner and reflective branding for night runs.",
        price: 1899,
        category: "Bottoms",
        image: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    },
    {
        name: "Shadow High-Tops",
        description: "Classic canvas high-top sneakers in triple black. Features a vulcanized rubber sole and padded collar.",
        price: 2899,
        category: "Footwear",
        image: "https://images.unsplash.com/photo-1582587319032-197fd2128bd0?auto=format&fit=crop&w=800&q=80",
        collectionName: "Standard"
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB for seeding...');
        
        // Clear existing products to ensure a fresh, consistent catalog
        await Product.deleteMany({});
        console.log('Cleared existing products');

        await Product.insertMany(blackProducts);
        console.log(`Successfully seeded ${blackProducts.length} curated black products!`);
        
        process.exit();
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
