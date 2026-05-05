import express from 'express';
const router = express.Router();
import { 
    registerUser, 
    loginUser, 
    forgotPassword, 
    verifyResetCode,
    resetPassword,
    resetPasswordWithCode,
    getUserProfile,
    updateUserProfile,
    getWishlist,
    toggleWishlist,
    getNotifications,
    markNotificationRead,
    uploadProfileImage
} from '../controllers/userController.js';
import { 
    getCart, 
    addToCart, 
    updateCartItem, 
    removeFromCart, 
    clearCart,
    syncCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../utils/cloudinaryConfig.js';

router.post('/signup', registerUser);
router.post('/login', loginUser);
router.post('/forgotpassword', forgotPassword);
router.post('/verifycode', verifyResetCode);
router.put('/resetpassword/:resettoken', resetPassword);
router.put('/resetpasswordwithcode', resetPasswordWithCode);

router.post('/profile-image', protect, upload.single('image'), uploadProfileImage);

router.route('/profile')
    .get(protect, getUserProfile)
    .put(protect, updateUserProfile);

router.route('/wishlist')
    .get(protect, getWishlist)
    .post(protect, toggleWishlist);

router.route('/cart')
    .get(protect, getCart)
    .post(protect, addToCart)
    .delete(protect, clearCart);

router.post('/cart/sync', protect, syncCart);

router.route('/cart/:itemId')
    .put(protect, updateCartItem)
    .delete(protect, removeFromCart);

router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);

export default router;
