import Product from '../models/Product.js';

// @desc    Get all products
// @route   GET /api/products
// @access  Public
export const getProducts = async (req, res) => {
    try {
        const { category, minPrice, maxPrice, sort } = req.query;
        let query = {};

        if (category && category !== 'All') {
            query.category = category;
        }
        if (req.query.collectionName) {
            query.collectionName = req.query.collectionName;
        }
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        let sortOption = {};
        if (sort === 'price_asc') sortOption = { price: 1 };
        else if (sort === 'price_desc') sortOption = { price: -1 };
        else sortOption = { createdAt: -1 };

        const products = await Product.find(query).sort(sortOption);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
export const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json(product);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a product (Admin)
// @route   POST /api/products
// @access  Admin
export const createProduct = async (req, res) => {
    try {
        const body = req.body || {};
        const { name, description, price, category, collectionName } = body;
        let image = body.image || '';
        let images = [];

        if (req.files && req.files.length > 0) {
            images = req.files.map(file => file.path);
            image = images[0]; // First image is the main one
        }

        if (!name || !description || !price || !category) {
            return res.status(400).json({ message: 'Please fill in all required fields' });
        }

        const product = await Product.create({ 
            name, 
            description, 
            price: Number(price), 
            category, 
            image, 
            images,
            collectionName 
        });
        res.status(201).json({ message: 'Product created successfully', product });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(v => v.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update a product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
export const updateProduct = async (req, res) => {
    try {
        const body = req.body || {};
        let updateData = { ...body };
        
        if (req.files && req.files.length > 0) {
            updateData.images = req.files.map(file => file.path);
            updateData.image = updateData.images[0];
        }

        if (updateData.price) updateData.price = Number(updateData.price);

        const product = await Product.findByIdAndUpdate(req.params.id, updateData, {
            new: true,
            runValidators: true
        });
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product updated', product });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
export const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ message: 'Product not found' });
        res.json({ message: 'Product deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
// @desc    Get reviews for logged in user
// @route   GET /api/products/myreviews
// @access  Private
export const getMyReviews = async (req, res) => {
    try {
        const products = await Product.find({ 'reviews.user': req.user._id });
        
        let userReviews = [];
        products.forEach(product => {
            const reviews = product.reviews.filter(r => r.user.toString() === req.user._id.toString());
            reviews.forEach(r => {
                userReviews.push({
                    _id: r._id,
                    productId: product._id,
                    productName: product.name,
                    productImage: product.image,
                    rating: r.rating,
                    comment: r.comment,
                    createdAt: r.createdAt
                });
            });
        });

        res.json(userReviews);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
