import express from 'express';
const router = express.Router();
import { getCoupons, validateCoupon, createCoupon, deleteCoupon } from '../controllers/couponController.js';
import { protect, admin } from '../middleware/auth.js';

router.route('/')
    .get(getCoupons)
    .post(protect, admin, createCoupon);

router.post('/validate', protect, validateCoupon);

router.route('/:id')
    .delete(protect, admin, deleteCoupon);

export default router;
