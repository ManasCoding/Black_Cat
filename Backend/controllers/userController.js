import User from '../models/User.js';
import Notification from '../models/Notification.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import sendEmail from '../utils/sendEmail.js';

// Generate JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Register user
// @route   POST /api/users/signup
// @access  Public
export const registerUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;

        // Check if user exists
        const userExists = await User.findOne({ email });

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Create user
        const user = await User.create({
            username,
            email,
            password,
            isAdmin: false
        });

        if (user) {
            res.status(201).json({
                message: 'Account created successfully',
                token: generateToken(user._id),
                user: {
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    isAdmin: user.isAdmin,
                    profileImage: user.profileImage || '',
                    createdAt: user.createdAt
                }
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Signup Error:', error);
        
        // Handle Mongoose/Mongo Errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(400).json({ 
                message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists` 
            });
        }

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }

        if (error.name === 'MongooseServerSelectionError') {
            return res.status(503).json({ 
                message: 'Database connection failed. Please ensure MongoDB is running.' 
            });
        }

        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Login user
// @route   POST /api/users/login
// @access  Public
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check for user email
        const user = await User.findOne({ email }).select('+password');

        if (user && (await user.matchPassword(password))) {


            res.json({
                token: generateToken(user._id),
                user: {
                    _id: user._id,
                    username: user.username,
                    email: user.email,
                    isAdmin: user.isAdmin,
                    profileImage: user.profileImage || '',
                    createdAt: user.createdAt
                }
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Forgot password
// @route   POST /api/users/forgotpassword
// @access  Public
export const forgotPassword = async (req, res) => {
    try {
        const user = await User.findOne({ email: req.body.email });

        if (!user) {
            return res.status(404).json({ message: 'There is no user with that email' });
        }

        // Get reset code
        const resetCode = user.getResetCode();

        await user.save({ validateBeforeSave: false });

        // In production, this should be the frontend URL or just sent in email
        const message = `Your password reset code is: ${resetCode}`;

        const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
                <h2 style="color: #6d28d9; text-align: center;">Password Reset Code</h2>
                <p>You requested a password reset for your Black Cat account. Use the 6-digit code below to verify your identity:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #6d28d9; letter-spacing: 5px; background: #f3f4f6; padding: 10px 20px; border-radius: 8px;">${resetCode}</span>
                </div>
                <p>This code will expire in 10 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 12px; color: #777;">Black Cat Team</p>
            </div>
        `;

        // Log reset code for development purposes
        console.log('🔗 Password Reset Code:', resetCode);

        try {
            await sendEmail({
                email: user.email,
                subject: 'Password Reset Token',
                message,
                html
            });

            res.status(200).json({
                success: true,
                message: 'Email sent'
            });
        } catch (err) {
            console.error('📧 Email Error:', err.message);
            
            // If in development, don't fail the request so the developer can use the logged link
            if (process.env.NODE_ENV === 'development') {
                return res.status(200).json({
                    success: true,
                    message: 'Email sent (Dev Mode: Link logged to console)'
                });
            }

            user.resetPasswordToken = undefined;
            user.resetPasswordExpire = undefined;

            await user.save({ validateBeforeSave: false });

            return res.status(500).json({ message: 'Email could not be sent' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify reset code
// @route   POST /api/users/verifycode
// @access  Public
export const verifyResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;
        const user = await User.findOne({ 
            email,
            resetCode: code,
            resetCodeExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired code' });
        }

        res.status(200).json({
            success: true,
            message: 'Code verified successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset password with code
// @route   PUT /api/users/resetpasswordwithcode
// @access  Public
export const resetPasswordWithCode = async (req, res) => {
    try {
        const { email, code, password } = req.body;
        const user = await User.findOne({ 
            email,
            resetCode: code,
            resetCodeExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired code' });
        }

        // Set new password
        user.password = password;
        user.resetCode = undefined;
        user.resetCodeExpire = undefined;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Password reset successfully',
            token: generateToken(user._id),
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset password
// @route   PUT /api/users/resetpassword/:resettoken
// @access  Public
export const resetPassword = async (req, res) => {
    try {
        // Get hashed token
        const resetPasswordToken = crypto
            .createHash('sha256')
            .update(req.params.resettoken)
            .digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid token' });
        }

        // Set new password
        user.password = req.body.password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save();

        res.json({
            token: generateToken(user._id),
            user: {
                _id: user._id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                isAdmin: user.isAdmin,
                fullName: user.fullName || '',
                phoneNumber: user.phoneNumber || '',
                address: user.address || { street: '', city: '', state: '', zipCode: '' },
                profileImage: user.profileImage || '',
                createdAt: user.createdAt
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
export const updateUserProfile = async (req, res) => {
    try {
        console.log(`📡 Update request for User: ${req.user._id}`);
        console.log(`📦 Payload:`, JSON.stringify(req.body, null, 2));

        const user = await User.findById(req.user._id).select('+password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Prepare update object
        const updateFields = {};
        if (req.body.username) updateFields.username = req.body.username;
        if (req.body.email) updateFields.email = req.body.email;
        if (req.body.fullName !== undefined) updateFields.fullName = req.body.fullName;
        if (req.body.phoneNumber !== undefined) updateFields.phoneNumber = req.body.phoneNumber;
        if (req.body.profileImage !== undefined) updateFields.profileImage = req.body.profileImage;
        
        if (req.body.address) {
            updateFields.address = {
                street: req.body.address.street !== undefined ? req.body.address.street : user.address.street,
                city: req.body.address.city !== undefined ? req.body.address.city : user.address.city,
                state: req.body.address.state !== undefined ? req.body.address.state : user.address.state,
                zipCode: req.body.address.zipCode !== undefined ? req.body.address.zipCode : user.address.zipCode,
            };
        }

        // If password is being updated, we use .save() for hashing middleware
        if (req.body.password) {
            Object.assign(user, updateFields);
            user.password = req.body.password;
            const updatedUser = await user.save();
            console.log('✅ User updated with password change');
            return res.json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                isAdmin: updatedUser.isAdmin,
                fullName: updatedUser.fullName,
                phoneNumber: updatedUser.phoneNumber,
                address: updatedUser.address,
                profileImage: updatedUser.profileImage,
                token: generateToken(updatedUser._id)
            });
        }

        // Otherwise, use findByIdAndUpdate for a cleaner persistent write
        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateFields },
            { new: true, runValidators: true }
        );

        console.log('✅ User updated successfully in MongoDB');
        console.log('💾 Result:', JSON.stringify(updatedUser, null, 2));

        res.json({
            _id: updatedUser._id,
            username: updatedUser.username,
            email: updatedUser.email,
            isAdmin: updatedUser.isAdmin,
            fullName: updatedUser.fullName,
            phoneNumber: updatedUser.phoneNumber,
            address: updatedUser.address,
            profileImage: updatedUser.profileImage,
            token: generateToken(updatedUser._id)
        });

    } catch (error) {
        console.error('❌ Update User Profile Error:', error.message);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user wishlist
// @route   GET /api/users/wishlist
// @access  Private
export const getWishlist = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('wishlist');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user.wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle wishlist item
// @route   POST /api/users/wishlist
// @access  Private
export const toggleWishlist = async (req, res) => {
    try {
        const { productId } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isWishlisted = user.wishlist.includes(productId);

        if (isWishlisted) {
            user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
        } else {
            user.wishlist.push(productId);
        }

        await user.save();
        
        // Return populated wishlist after update
        const updatedUser = await User.findById(req.user._id).populate('wishlist');
        res.json(updatedUser.wishlist);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user notifications
// @route   GET /api/users/notifications
// @access  Private
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark notification as read
// @route   PUT /api/users/notifications/:id/read
// @access  Private
export const markNotificationRead = async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        if (notification.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        notification.isRead = true;
        await notification.save();

        res.json(notification);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Upload profile image
// @route   POST /api/users/profile-image
// @access  Private
export const uploadProfileImage = async (req, res) => {
    try {
        console.log('📡 Profile Image Upload Request received');
        console.log('📁 req.file:', req.file);
        
        if (!req.file) {
            console.error('✖ No file received by multer');
            return res.status(400).json({ message: 'Please upload an image' });
        }

        console.log('✅ File received from Multer/Cloudinary:', req.file.path);

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Optional: Delete old image from Cloudinary if it exists
        // if (user.profileImage) {
        //     const publicId = user.profileImage.split('/').pop().split('.')[0];
        //     await cloudinary.uploader.destroy(`TeeSpace/Profiles/${publicId}`);
        // }

        user.profileImage = req.file.path; // Cloudinary URL
        await user.save();

        res.json({
            message: 'Profile image updated successfully',
            profileImage: user.profileImage
        });
    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ message: error.message });
    }
};

