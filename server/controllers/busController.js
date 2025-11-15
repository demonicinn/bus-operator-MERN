const Bus = require('../models/Bus');
const Schedule = require('../models/Schedule');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a new bus
// @route   POST /api/bus
// @access  Private (Admin/Operator)
exports.createBus = asyncHandler(async (req, res) => {
  const {
    busNumber,
    busModel,
    seatingCapacity,
    manufactureYear,
    licensePlate,

    registration_number,
    registration_expiry_date,
    engine_condition,
    gear_condition,
    aircon_condition,
    interior_condition,

    features
  } = req.body;

  // Check if bus number or license plate already exists
  const existingBus = await Bus.findOne({
    $or: [{ busNumber }, { licensePlate }]
  });

  if (existingBus) {
    return res.status(400).json({
      success: false,
      error: 'Bus with this number or license plate already exists'
    });
  }

  const bus = new Bus({
    busNumber,
    busModel,
    seatingCapacity,
    manufactureYear,
    licensePlate,
    registration_number,
    registration_expiry_date,
    engine_condition,
    gear_condition,
    aircon_condition,
    interior_condition,
    features,
    createdBy: req.user._id,
    // Auto-approve for admin, pending for operators
    status: req.user.role === 'admin' ? 'approved' : 'pending'
  });

  await bus.save();
  await bus.populate('createdBy', 'name email role');

  res.status(201).json({
    success: true,
    data: bus
  });
});

// @desc    Get buses created by logged-in operator
// @route   GET /api/bus/my-buses
// @access  Private (Operator)
exports.getMyBuses = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = { createdBy: req.user._id };
  if (status) filter.status = status;

  const buses = await Bus.find(filter)
    .populate('createdBy', 'name email')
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

// @desc    Get 2 latest approved buses
// @route   GET /api/bus/recent
// @access  Public
exports.getRecentBuses = asyncHandler(async (req, res) => {
  const buses = await Bus.find({ status: 'approved' })
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 })
    .limit(2);

  res.json({
    success: true,
    data: buses
  });
});

// @desc    Get all approved buses for users
// @route   GET /api/bus
// @access  Public
exports.getApprovedBuses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;
  
  const filter = { status: 'approved' };
  
  // Add search functionality
  if (search) {
    filter.$or = [
      { busNumber: { $regex: search, $options: 'i' } },
      { busModel: { $regex: search, $options: 'i' } },
      { licensePlate: { $regex: search, $options: 'i' } }
    ];
  }

  const buses = await Bus.find(filter)
    .populate('createdBy', 'name')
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

// @desc    Search buses by route and date
// @route   GET /api/bus/search
// @access  Public
exports.searchBuses = asyncHandler(async (req, res) => {
  const { from, to, date } = req.query;

  if (!from || !to || !date) {
    return res.status(400).json({
      success: false,
      error: 'From, to, and date parameters are required'
    });
  }

  // Parse the date
  const searchDate = new Date(date);
  const nextDay = new Date(searchDate);
  nextDay.setDate(nextDay.getDate() + 1);

  // Find schedules for the given route and date
  const schedules = await Schedule.find({
    from: { $regex: from, $options: 'i' },
    to: { $regex: to, $options: 'i' },
    departureDate: {
      $gte: searchDate,
      $lt: nextDay
    },
    status: 'approved',
    availableSeats: { $gt: 0 }
  })
  .populate({
    path: 'busId',
    match: { status: 'approved' },
    populate: {
      path: 'createdBy',
      select: 'name'
    }
  })
  .populate('createdBy', 'name')
  .sort({ departureDate: 1 });

  // Filter out schedules where bus is null (not approved)
  const validSchedules = schedules.filter(schedule => schedule.busId !== null);

  res.json({
    success: true,
    data: validSchedules
  });
});

// @desc    Update bus status (Admin only)
// @route   PATCH /api/bus/:id/approve
// @access  Private (Admin)
exports.updateBusStatus = asyncHandler(async (req, res) => {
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

// @desc    Delete bus
// @route   DELETE /api/bus/:id
// @access  Private (Admin/Owner)
exports.deleteBus = asyncHandler(async (req, res) => {
  const bus = await Bus.findById(req.params.id);

  if (!bus) {
    return res.status(404).json({
      success: false,
      error: 'Bus not found'
    });
  }

  // Check if user is admin or owner of the bus
  if (req.user.role !== 'admin' && bus.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to delete this bus'
    });
  }

  await bus.deleteOne();

  res.json({
    success: true,
    message: 'Bus deleted successfully'
  });
});





exports.getMyAllBuses = asyncHandler(async (req, res) => {
  
  const filter = { 
    createdBy: req.user._id,
    status: 'approved'
  };

  const buses = await Bus.find(filter)
    .select('busNumber busModel seatingCapacity _id') 
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: buses,
  });
});