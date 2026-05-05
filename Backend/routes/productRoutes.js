import express from 'express';
const router = express.Router();
import {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getMyReviews
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/auth.js';
import { upload } from '../utils/cloudinaryConfig.js';
import Product from '../models/Product.js';

// Private User Routes
router.get('/myreviews', protect, getMyReviews);

// Public routes
router.get('/', getProducts);
router.get('/search', async (req, res) => {
    try {
        const query = req.query.q;
        if (!query) return res.json([]);
        const products = await Product.find({
            $or: [
                { name: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } },
                { category: { $regex: query, $options: 'i' } }
            ]
        });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});
router.get('/:id', getProduct);

// Admin routes
router.post('/', upload.array('images', 6), protect, admin, createProduct);
router.put('/:id', upload.array('images', 6), protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
