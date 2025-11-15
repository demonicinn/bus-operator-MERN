const express = require('express');
const {
  initiatePayment,
  verifyPayment,
  getMyPayments,
  mockPaymentSuccess,
  getAllPayments
} = require('../controllers/paymentController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply authentication to all routes
router.use(auth);

// @desc    Initiate payment for a booking
// @route   POST /api/payment/initiate
// @access  Private (User)
router.post('/initiate', authorize('customer'), initiatePayment);

// @desc    Verify payment status
// @route   GET /api/payment/:id/verify
// @access  Private (User)
router.get('/:id/verify', authorize('customer'), verifyPayment);

// @desc    Get user's payment history
// @route   GET /api/payment/my-payments
// @access  Private (User)
router.get('/my-payments', authorize('customer'), getMyPayments);

// @desc    Mock payment success (for testing)
// @route   PATCH /api/payment/:id/mock-success
// @access  Private (Admin)
router.patch('/:id/mock-success', authorize('admin'), mockPaymentSuccess);

// @desc    Get all payments (Admin only)
// @route   GET /api/payment/all
// @access  Private (Admin)
router.get('/all', authorize('admin'), getAllPayments);

module.exports = router;