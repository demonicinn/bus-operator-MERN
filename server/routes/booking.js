const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const bookingController = require('../controllers/bookingController');
const router = express.Router();

// @desc    Get upcoming bookings
// @route   GET /api/booking/upcoming
// @access  Private (Customer)
router.get('/upcoming', auth, authorize('customer'), bookingController.getUpcomingBookings);

// @desc    Get booking history
// @route   GET /api/booking/history
// @access  Private (Customer)
router.get('/history', auth, authorize('customer'), bookingController.getBookingHistory);

// @desc    Get all bookings (Admin)
// @route   GET /api/booking/all
// @access  Private (Admin)
router.get('/all', auth, authorize('admin'), bookingController.getAllBookings);

// @desc    Get user's bookings
// @route   GET /api/booking/my
// @access  Private (Customer)
router.get('/my', auth, authorize('customer'), bookingController.getMyBookings);

// @desc    Create new booking
// @route   POST /api/booking
// @access  Private (Customer)
router.post('/', auth, authorize('customer'), bookingController.createBooking);

// @desc    Get booking by ID
// @route   GET /api/booking/:id
// @access  Private (Customer/Admin)
router.get('/:id', auth, bookingController.getBookingById);

// @desc    Cancel booking
// @route   PATCH /api/booking/:id/cancel
// @access  Private (Customer)
router.patch('/:id/cancel', auth, authorize('customer'), bookingController.cancelBooking);

module.exports = router;
