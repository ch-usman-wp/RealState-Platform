import express from 'express';
import { registerUser, loginUser, forgotPassword, resetPassword, verifyEmail, getMe } from '../controllers/auth.controllers.js';
 import { protect, authorize } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);

//Final handler add kar diya gaya hai
router.get('/protected', protect, authorize('admin'), (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Access granted to admin',
  });
});

router.get('/me', protect, getMe);

router.post('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);

export default router;
