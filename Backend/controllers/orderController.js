import Order from '../models/Order.js';

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req, res) => {
    try {
        const {
            orderItems,
            itemsPrice,
            taxPrice,
            shippingPrice,
            totalPrice,
            shippingAddress,
            phoneNumber,
            discountPrice,
            couponCode
        } = req.body;

        if (orderItems && orderItems.length === 0) {
            return res.status(400).json({ message: 'No order items' });
        } else {
            const order = new Order({
                orderItems,
                user: req.user._id,
                itemsPrice,
                taxPrice,
                shippingPrice,
                totalPrice,
                shippingAddress,
                phoneNumber,
                discountPrice: discountPrice || 0,
                couponCode: couponCode || '',
                isPaid: true, // Simplified: assume payment is handled
                paidAt: Date.now()
            });

            const createdOrder = await order.save();
            res.status(201).json(createdOrder);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('user', 'username fullName email profileImage');
        
        if (order) {
            // Check if user owns the order or is admin
            if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
                return res.status(401).json({ message: 'Not authorized to view this order' });
            }
            res.json(order);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all orders
// @route   GET /api/orders
// @access  Private/Admin
export const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id username fullName email profileImage').sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order to delivered
// @route   PUT /api/orders/:id/deliver
// @access  Private/Admin
export const updateOrderToDelivered = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (order) {
            order.isDelivered = true;
            order.deliveredAt = Date.now();

            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update order to cancelled
// @route   PUT /api/orders/:id/cancel
// @access  Private
export const updateOrderToCancelled = async (req, res) => {
    try {
        console.log(`📡 Cancellation request received for Order: ${req.params.id}`);
        const order = await Order.findById(req.params.id);

        if (order) {
            console.log(`🔍 Order found. Owner: ${order.user}, Requesting User: ${req.user._id}`);
            
            // Check if user owns the order or is admin
            if (order.user.toString() !== req.user._id.toString() && !req.user.isAdmin) {
                console.warn(`✖ Authorization failed for user ${req.user._id}`);
                return res.status(401).json({ message: 'Not authorized to cancel this order' });
            }

            // Cannot cancel if already delivered
            if (order.isDelivered) {
                console.warn(`✖ Cancellation rejected: Order ${req.params.id} is already delivered.`);
                return res.status(400).json({ message: 'Cannot cancel a delivered order' });
            }

            const updatedOrder = await Order.findByIdAndUpdate(
                req.params.id,
                { 
                    isCancelled: true, 
                    cancelledAt: Date.now() 
                },
                { new: true, runValidators: false } // Return updated doc, skip validation for this status flip
            );

            console.log(`✅ Order ${req.params.id} successfully cancelled.`);
            res.json(updatedOrder);
        } else {
            console.warn(`✖ Order ${req.params.id} not found in database.`);
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        console.error(`❌ Error in updateOrderToCancelled: ${error.message}`);
        res.status(500).json({ message: error.message });
    }
};
