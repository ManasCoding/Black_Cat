import User from '../models/User.js';
import Product from '../models/Product.js';

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
export const getCart = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('cart.product');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user.cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
export const addToCart = async (req, res) => {
    try {
        const { productId, quantity, size, color } = req.body;
        console.log(`🛒 Backend: Adding product ${productId} for user ${req.user._id}`);
        
        const user = await User.findById(req.user._id);

        if (!user) {
            console.error('🛒 Backend: User not found');
            return res.status(404).json({ message: 'User not found' });
        }

        // Initialize cart if not present (for safety)
        if (!user.cart) {
            user.cart = [];
        }

        const existingItemIndex = user.cart.findIndex(
            (item) => item.product && item.product.toString() === productId && 
                     (item.size || '') === (size || '') && 
                     (item.color || '') === (color || '')
        );

        if (existingItemIndex > -1) {
            console.log('🛒 Backend: Incrementing quantity for existing item');
            user.cart[existingItemIndex].quantity += (quantity || 1);
        } else {
            console.log('🛒 Backend: Adding new item to cart');
            user.cart.push({ product: productId, quantity: quantity || 1, size, color });
        }

        await user.save();
        console.log('🛒 Backend: User cart saved successfully. Items count:', user.cart.length);
        
        const updatedUser = await User.findById(req.user._id).populate('cart.product');
        res.json(updatedUser.cart);
    } catch (error) {
        console.error('🛒 Backend Error:', error.stack || error.message);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:itemId
// @access  Private
export const updateCartItem = async (req, res) => {
    try {
        const { quantity } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const item = user.cart.id(req.params.itemId);
        if (!item) {
            return res.status(404).json({ message: 'Item not found in cart' });
        }

        item.quantity = quantity;
        await user.save();
        
        const updatedUser = await User.findById(req.user._id).populate('cart.product');
        res.json(updatedUser.cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Remove item from cart
// @route   DELETE /api/cart/:itemId
// @access  Private
export const removeFromCart = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.cart = user.cart.filter(item => item._id.toString() !== req.params.itemId);
        
        await user.save();
        const updatedUser = await User.findById(req.user._id).populate('cart.product');
        res.json(updatedUser.cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
export const clearCart = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.cart = [];
        await user.save();
        res.json({ message: 'Cart cleared' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Sync local cart to database
// @route   POST /api/cart/sync
// @access  Private
export const syncCart = async (req, res) => {
    try {
        const { localCart } = req.body; 
        console.log('🛒 Backend: Syncing cart for user:', req.user._id);
        
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        if (!user.cart) user.cart = [];

        localCart.forEach(localItem => {
            if (!localItem.productId) return;

            const existingIndex = user.cart.findIndex(
                dbItem => dbItem.product && dbItem.product.toString() === localItem.productId && 
                (dbItem.size || '') === (localItem.size || '') && 
                (dbItem.color || '') === (localItem.color || '')
            );

            if (existingIndex > -1) {
                user.cart[existingIndex].quantity = Math.max(user.cart[existingIndex].quantity, localItem.quantity || 1);
            } else {
                user.cart.push({
                    product: localItem.productId,
                    quantity: localItem.quantity || 1,
                    size: localItem.size,
                    color: localItem.color
                });
            }
        });

        await user.save();
        console.log('🛒 Backend: Sync completed. Total items:', user.cart.length);
        
        const updatedUser = await User.findById(req.user._id).populate('cart.product');
        res.json(updatedUser.cart);
    } catch (error) {
        console.error('🛒 Backend Sync Error:', error.stack || error.message);
        res.status(500).json({ message: error.message });
    }
};
