const Bus = require('../models/Bus');
const ScheduleRequest = require('../models/ScheduleRequest');
const Schedule = require('../models/Schedule');
const User = require('../models/User');
const Booking = require('../models/Booking');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Add bus directly (auto-approved for admin)
// @route   POST /api/admin/bus
// @access  Admin only
const addBus = asyncHandler(async (req, res) => {
  const {
    busNumber,
    busModel,
    seatingCapacity,
    manufactureYear,
    licensePlate,
    features
  } = req.body;

  const bus = new Bus({
    busNumber,
    busModel,
    seatingCapacity,
    manufactureYear,
    licensePlate,
    features,
    createdBy: req.user._id,
    status: 'approved' // Auto-approved for admin
  });

  const savedBus = await bus.save();
  await savedBus.populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    data: savedBus
  });
});

// @desc    Get all buses with filters
// @route   GET /api/admin/buses
// @access  Admin only
const getAllBuses = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const buses = await Bus.find(filter)
    .populate('createdBy', 'name email role')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Bus.countDocuments(filter);

  res.json({
    success: true,
    data: buses,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Approve/Decline bus
// @route   PATCH /api/admin/bus/:id/status
// @access  Admin only
const updateBusStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!['approved', 'declined'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Status must be approved or declined'
    });
  }

  const bus = await Bus.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');

  if (!bus) {
    return res.status(404).json({
      success: false,
      error: 'Bus not found'
    });
  }

  res.json({
    success: true,
    data: bus
  });
});

// @desc    Get all schedule requests
// @route   GET /api/admin/schedule-requests
// @access  Admin only
const getScheduleRequests = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const scheduleRequests = await ScheduleRequest.find(filter)
    .populate('operator', 'name email')
    .populate('bus', 'busNumber busModel licensePlate')
    .populate('driver', 'name contact_number')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await ScheduleRequest.countDocuments(filter);

  res.json({
    success: true,
    data: scheduleRequests,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Approve/Decline schedule request
// @route   PATCH /api/admin/schedule/:id/status
// @access  Admin only
const updateScheduleStatus = asyncHandler(async (req, res) => {
  const { status, price } = req.body;
  
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Status must be approved or rejected'
    });
  }

  const scheduleRequest = await ScheduleRequest.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  ).populate('bus operator driver');

  if (!scheduleRequest) {
    return res.status(404).json({
      success: false,
      error: 'Schedule request not found'
    });
  }

  // If approved, create a schedule
  if (status === 'approved') {
    const schedule = new Schedule({
      busId: scheduleRequest.bus._id,
      driver: scheduleRequest.driver._id,
      from: scheduleRequest.from,
      to: scheduleRequest.to,
      departureDate: scheduleRequest.departureTime,
      arrivalDate: scheduleRequest.arrivalTime,
      price: price || 500, // Default price if not provided
      availableSeats: scheduleRequest.bus.seatingCapacity,
      totalSeats: scheduleRequest.bus.seatingCapacity,
      createdBy: scheduleRequest.operator._id
    });

    await schedule.save();
  }

  res.json({
    success: true,
    data: scheduleRequest
  });
});

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin only
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalBuses,
    pendingBuses,
    totalBookings,
    totalRevenue
  ] = await Promise.all([
    User.countDocuments(),
    Bus.countDocuments(),
    Bus.countDocuments({ status: 'pending' }),
    Booking.countDocuments(),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ])
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalBuses,
      pendingBuses,
      totalBookings,
      totalRevenue: totalRevenue[0]?.total || 0
    }
  });
});



// @desc    Add schedule directly (auto-approved)
// @route   POST /api/admin/schedule
// @access  Private (Admin)
const addSchedule = asyncHandler(async (req, res) => {
  const {
    busId,
    driverId,
    from,
    to,
    departureDate,
    arrivalDate,
    price
  } = req.body;

  // Validate that the bus exists and is approved
    const busExists = await Bus.findOne({
      _id: busId,
      status: 'approved'
    });
  
    if (!busExists) {
      return res.status(400).json({
        success: false,
        error: 'Bus not found or not approved'
      });
    }
  
    // Check if user owns this bus or is admin
    // if (busExists.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    //   return res.status(403).json({
    //     success: false,
    //     error: 'Not authorized to create schedule for this bus'
    //   });
    // }
  
    // Validate dates
    const departure = new Date(departureDate);
    const arrival = new Date(arrivalDate);
    const now = new Date();
  
    if (departure <= now) {
      return res.status(400).json({
        success: false,
        error: 'Departure time must be in the future'
      });
    }
  
    if (arrival <= departure) {
      return res.status(400).json({
        success: false,
        error: 'Arrival time must be after departure time'
      });
    }


  // create a schedule
    const schedule = new Schedule({
      busId: busId,
      driver: driverId,
      from: from,
      to: to,
      departureDate: departureDate,
      arrivalDate: arrivalDate,
      price: price || 500, // Default price if not provided
      availableSeats: busExists.seatingCapacity,
      totalSeats: busExists.seatingCapacity,
      createdBy: busExists.createdBy
    });

    await schedule.save();

  res.json({
    success: true,
    data: schedule
  });
});

module.exports = {
  addBus,
  getAllBuses,
  updateBusStatus,
  getScheduleRequests,
  updateScheduleStatus,
  getDashboardStats,
  addSchedule
};