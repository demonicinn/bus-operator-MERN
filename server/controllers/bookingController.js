const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const Bus = require('../models/Bus');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a new booking
// @route   POST /api/booking
// @access  Private (User)
exports.createBooking = asyncHandler(async (req, res) => {
  const { scheduleId, passengerDetails, seats } = req.body;

  // Validate input
  if (!scheduleId || !passengerDetails || !seats) {
    return res.status(400).json({
      success: false,
      error: 'Schedule ID, passenger details, and seats are required'
    });
  }

  if (passengerDetails.length !== seats) {
    return res.status(400).json({
      success: false,
      error: 'Number of passenger details must match number of seats'
    });
  }

  // Find schedule and populate bus details
  const schedule = await Schedule.findById(scheduleId).populate('busId');

  if (!schedule) {
    return res.status(404).json({
      success: false,
      error: 'Schedule not found'
    });
  }

  if (schedule.status !== 'approved') {
    return res.status(400).json({
      success: false,
      error: 'Schedule is not approved for booking'
    });
  }

  // Check seat availability
  if (schedule.availableSeats < seats) {
    return res.status(400).json({
      success: false,
      error: `Only ${schedule.availableSeats} seats available`
    });
  }

  // Calculate total amount
  const totalAmount = schedule.price * seats;

  // Create booking
  const booking = new Booking({
    userId: req.user._id,
    busId: schedule.busId._id,
    scheduleId: schedule._id,
    passengerDetails,
    seats,
    totalAmount,
    status: 'pending' // Will be confirmed after payment
  });

  await booking.save();
  
  // Populate the booking with related data
  await booking.populate([
    { path: 'userId', select: 'name email' },
    { path: 'busId', select: 'busNumber busModel licensePlate' },
    { path: 'scheduleId', select: 'from to departureDate price' }
  ]);

  res.status(201).json({
    success: true,
    data: booking
  });
});

// @desc    Get user's bookings
// @route   GET /api/booking/my
// @access  Private (User)
exports.getMyBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = { userId: req.user._id };
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('busId', 'busNumber busModel licensePlate features')
    .populate('scheduleId', 'from to departureDate arrivalDate price')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Booking.countDocuments(filter);

  res.json({
    success: true,
    data: bookings,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Get upcoming bookings
// @route   GET /api/booking/upcoming
// @access  Private (User)
exports.getUpcomingBookings = asyncHandler(async (req, res) => {
  const now = new Date();
  
  const bookings = await Booking.find({
    userId: req.user._id,
    status: 'confirmed'
  })
  .populate({
    path: 'scheduleId',
    match: { departureDate: { $gte: now } },
    select: 'from to departureDate arrivalDate price'
  })
  .populate('busId', 'busNumber busModel licensePlate features')
  .sort({ 'scheduleId.departureDate': 1 });

  // Filter out bookings where schedule is null (past dates)
  const upcomingBookings = bookings.filter(booking => booking.scheduleId !== null);

  res.json({
    success: true,
    data: upcomingBookings
  });
});

// @desc    Get booking history
// @route   GET /api/booking/history
// @access  Private (User)
exports.getBookingHistory = asyncHandler(async (req, res) => {
  const now = new Date();
  
  const bookings = await Booking.find({
    userId: req.user._id
  })
  .populate({
    path: 'scheduleId',
    match: { departureDate: { $lt: now } },
    select: 'from to departureDate arrivalDate price'
  })
  .populate('busId', 'busNumber busModel licensePlate')
  .sort({ createdAt: -1 });

  // Filter out bookings where schedule is null (future dates)
  const pastBookings = bookings.filter(booking => booking.scheduleId !== null);

  res.json({
    success: true,
    data: pastBookings
  });
});

// @desc    Cancel a booking
// @route   PATCH /api/booking/:id/cancel
// @access  Private (User)
exports.cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('scheduleId');

  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found'
    });
  }

  // Check if user owns this booking
  if (booking.userId.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to cancel this booking'
    });
  }

  // Check if booking is already cancelled
  if (booking.status === 'cancelled') {
    return res.status(400).json({
      success: false,
      error: 'Booking is already cancelled'
    });
  }

  // Check if booking can be cancelled (e.g., not too close to departure)
  const now = new Date();
  const departureTime = new Date(booking.scheduleId.departureDate);
  const hoursDifference = (departureTime - now) / (1000 * 60 * 60);

  if (hoursDifference < 2) { // Can't cancel within 2 hours of departure
    return res.status(400).json({
      success: false,
      error: 'Cannot cancel booking within 2 hours of departure'
    });
  }

  // Cancel the booking
  booking.status = 'cancelled';
  await booking.save();

  // Restore available seats if booking was confirmed
  if (booking.status === 'confirmed') {
    const schedule = await Schedule.findById(booking.scheduleId);
    if (schedule) {
      schedule.availableSeats += booking.seats;
      await schedule.save();
    }
  }

  res.json({
    success: true,
    message: 'Booking cancelled successfully',
    data: booking
  });
});

// @desc    Get single booking by ID
// @route   GET /api/booking/:id
// @access  Private (User)
exports.getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('userId', 'name email')
    .populate('busId', 'busNumber busModel licensePlate features')
    .populate('scheduleId', 'from to departureDate arrivalDate price');

  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Booking not found'
    });
  }

  // Check if user owns this booking or is admin
  if (booking.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to view this booking'
    });
  }

  res.json({
    success: true,
    data: booking
  });
});

// @desc    Get all bookings (Admin only)
// @route   GET /api/booking/all
// @access  Private (Admin)
exports.getAllBookings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const bookings = await Booking.find(filter)
    .populate('userId', 'name email')
    .populate('busId', 'busNumber busModel licensePlate')
    .populate('scheduleId', 'from to departureDate price')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Booking.countDocuments(filter);

  res.json({
    success: true,
    data: bookings,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});
