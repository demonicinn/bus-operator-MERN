const Payment = require('../models/Payment');
const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Initiate payment
// @route   POST /api/payment/initiate
// @access  Private (User)
const initiatePayment = asyncHandler(async (req, res) => {
  const { bookingId, paymentMethod } = req.body;

  // Find booking
  const booking = await Booking.findById(bookingId)
    .populate('scheduleId')
    .populate('userId');

  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found'
    });
  }

  // Check if user owns this booking
  if (booking.userId._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized to access this booking'
    });
  }

  // Check if payment already exists
  const existingPayment = await Payment.findOne({ bookingId });
  if (existingPayment && existingPayment.status === 'success') {
    return res.status(400).json({
      success: false,
      error: 'Payment already completed for this booking'
    });
  }

  // Create payment record
  const payment = new Payment({
    userId: req.user._id,
    bookingId,
    amount: booking.totalAmount,
    paymentMethod: paymentMethod || 'credit_card',
    status: 'pending'
  });

  await payment.save();

  // Simulate payment processing (replace with actual payment gateway)
  // For demo purposes, we'll randomly approve/reject
  const isSuccess = Math.random() > 0.1; // 90% success rate

  setTimeout(async () => {
    try {
      payment.status = isSuccess ? 'success' : 'failed';
      await payment.save();

      if (isSuccess) {
        // Update booking status
        booking.status = 'confirmed';
        await booking.save();

        // Update available seats
        const schedule = await Schedule.findById(booking.scheduleId);
        if (schedule) {
          schedule.availableSeats -= booking.seats;
          await schedule.save();
        }
      }
    } catch (error) {
      console.error('Payment processing error:', error);
    }
  }, 2000); // 2 second delay to simulate processing

  res.json({
    success: true,
    message: 'Payment initiated successfully',
    data: {
      paymentId: payment._id,
      transactionId: payment.transactionId,
      amount: payment.amount,
      status: payment.status
    }
  });
});

// @desc    Verify payment status
// @route   GET /api/payment/:id/verify
// @access  Private (User)
const verifyPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate('bookingId')
    .populate('userId', 'name email');

  if (!payment) {
    return res.status(404).json({
      success: false,
      error: 'Payment not found'
    });
  }

  // Check if user owns this payment
  if (payment.userId._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Unauthorized to access this payment'
    });
  }

  res.json({
    success: true,
    data: payment
  });
});

// @desc    Get payment history for user
// @route   GET /api/payment/my-payments
// @access  Private (User)
const getMyPayments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const payments = await Payment.find({ userId: req.user._id })
    .populate({
      path: 'bookingId',
      populate: {
        path: 'scheduleId busId',
        select: 'from to departureDate busNumber busModel'
      }
    })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments({ userId: req.user._id });

  res.json({
    success: true,
    data: payments,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Mock payment success (for testing)
// @route   PATCH /api/payment/:id/mock-success
// @access  Private (Admin only - for testing)
const mockPaymentSuccess = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);

  if (!payment) {
    return res.status(404).json({
      success: false,
      error: 'Payment not found'
    });
  }

  // Update payment status
  payment.status = 'success';
  await payment.save();

  // Update booking status
  const booking = await Booking.findById(payment.bookingId);
  if (booking) {
    booking.status = 'confirmed';
    await booking.save();

    // Update available seats
    const schedule = await Schedule.findById(booking.scheduleId);
    if (schedule) {
      schedule.availableSeats -= booking.seats;
      await schedule.save();
    }
  }

  res.json({
    success: true,
    message: 'Payment marked as successful',
    data: payment
  });
});

// @desc    Get all payments (Admin only)
// @route   GET /api/payment/all
// @access  Private (Admin)
const getAllPayments = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const payments = await Payment.find(filter)
    .populate('userId', 'name email')
    .populate({
      path: 'bookingId',
      populate: {
        path: 'scheduleId busId',
        select: 'from to departureDate busNumber busModel'
      }
    })
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Payment.countDocuments(filter);

  res.json({
    success: true,
    data: payments,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

module.exports = {
  initiatePayment,
  verifyPayment,
  getMyPayments,
  mockPaymentSuccess,
  getAllPayments
};