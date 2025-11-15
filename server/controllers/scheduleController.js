const ScheduleRequest = require('../models/ScheduleRequest');
const Schedule = require('../models/Schedule');
const Bus = require('../models/Bus');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create schedule request (Operator)
// @route   POST /api/schedule
// @access  Private (Operator)
exports.createScheduleRequest = asyncHandler(async (req, res) => {
  const {
    bus,
    driver,
    from,
    to,
    departureTime,
    arrivalTime
  } = req.body;

  // Validate that the bus exists and is approved
  const busExists = await Bus.findOne({
    _id: bus,
    status: 'approved'
  });

  if (!busExists) {
    return res.status(400).json({
      success: false,
      error: 'Bus not found or not approved'
    });
  }

  // Check if user owns this bus or is admin
  if (busExists.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to create schedule for this bus'
    });
  }

  // Validate dates
  const departure = new Date(departureTime);
  const arrival = new Date(arrivalTime);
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

  const request = new ScheduleRequest({
    operator: req.user._id,
    bus,
    driver,
    from,
    to,
    departureTime: departure,
    arrivalTime: arrival,
    status: 'pending'
  });

  await request.save();
  await request.populate(['operator', 'bus', 'driver']);

  res.status(201).json({
    success: true,
    data: request
  });
});

// @desc    Get operator's schedule requests
// @route   GET /api/schedule/my-requests
// @access  Private (Operator)
exports.getMyScheduleRequests = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = { operator: req.user._id };
  if (status) filter.status = status;

  const requests = await ScheduleRequest.find(filter)
    .populate('bus', 'busNumber busModel licensePlate')
    .populate('driver', 'name contact_number')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await ScheduleRequest.countDocuments(filter);

  res.json({
    success: true,
    data: requests,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Get all approved schedules for users
// @route   GET /api/schedule/approved
// @access  Public
exports.getApprovedSchedules = asyncHandler(async (req, res) => {
  const { from, to, date, page = 1, limit = 10 } = req.query;
  
  const filter = { status: 'approved' };
  
  // Add route filters
  if (from) {
    filter.from = { $regex: from, $options: 'i' };
  }
  if (to) {
    filter.to = { $regex: to, $options: 'i' };
  }
  
  // Add date filter
  if (date) {
    const searchDate = new Date(date);
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    filter.departureDate = {
      $gte: searchDate,
      $lt: nextDay
    };
  }

  const schedules = await Schedule.find(filter)
    .populate({
      path: 'busId',
      select: 'busNumber busModel licensePlate features seatingCapacity',
      populate: {
        path: 'createdBy',
        select: 'name'
      }
    })
    .populate('createdBy', 'name')
    .populate('driver', 'name contact_number')
    .sort({ departureDate: 1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Schedule.countDocuments(filter);

  res.json({
    success: true,
    data: schedules,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Approve schedule request and create schedule
// @route   PATCH /api/schedule/:id/approve
// @access  Private (Admin)
exports.approveScheduleRequest = asyncHandler(async (req, res) => {
  const { price } = req.body;

  if (!price || price <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Valid price is required for approval'
    });
  }

  const request = await ScheduleRequest.findById(req.params.id)
    .populate('bus operator');

  if (!request) {
    return res.status(404).json({
      success: false,
      error: 'Schedule request not found'
    });
  }

  if (request.status !== 'pending') {
    return res.status(400).json({
      success: false,
      error: 'Schedule request is not pending'
    });
  }

  // Update request status
  request.status = 'approved';
  await request.save();

  // Create approved schedule
  const schedule = new Schedule({
    busId: request.bus._id,
    from: request.from,
    to: request.to,
    departureDate: request.departureTime,
    arrivalDate: request.arrivalTime,
    price,
    availableSeats: request.bus.seatingCapacity,
    totalSeats: request.bus.seatingCapacity,
    createdBy: request.operator._id
  });

  await schedule.save();
  await schedule.populate(['busId', 'createdBy']);

  res.json({
    success: true,
    message: 'Schedule request approved and schedule created',
    data: {
      request,
      schedule
    }
  });
});

// @desc    Reject schedule request
// @route   PATCH /api/schedule/:id/reject
// @access  Private (Admin)
exports.rejectScheduleRequest = asyncHandler(async (req, res) => {
  const { reason } = req.body;

  const request = await ScheduleRequest.findById(req.params.id);

  if (!request) {
    return res.status(404).json({
      success: false,
      error: 'Schedule request not found'
    });
  }

  if (request.status !== 'pending') {
    return res.status(400).json({
      success: false,
      error: 'Schedule request is not pending'
    });
  }

  request.status = 'rejected';
  if (reason) {
    request.rejectionReason = reason;
  }
  await request.save();

  res.json({
    success: true,
    message: 'Schedule request rejected',
    data: request
  });
});

// @desc    Get all schedule requests (Admin)
// @route   GET /api/schedule/requests
// @access  Private (Admin)
exports.getAllScheduleRequests = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = {};
  if (status) filter.status = status;

  const requests = await ScheduleRequest.find(filter)
    .populate('operator', 'name email')
    .populate('bus', 'busNumber busModel licensePlate seatingCapacity')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await ScheduleRequest.countDocuments(filter);

  res.json({
    success: true,
    data: requests,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Update schedule (Admin)
// @route   PUT /api/schedule/:id
// @access  Private (Admin)
exports.updateSchedule = asyncHandler(async (req, res) => {
  const {
    from,
    to,
    departureDate,
    arrivalDate,
    price
  } = req.body;

  const schedule = await Schedule.findById(req.params.id);

  if (!schedule) {
    return res.status(404).json({
      success: false,
      error: 'Schedule not found'
    });
  }

  // Update fields
  if (from) schedule.from = from;
  if (to) schedule.to = to;
  if (departureDate) schedule.departureDate = new Date(departureDate);
  if (arrivalDate) schedule.arrivalDate = new Date(arrivalDate);
  if (price) schedule.price = price;

  await schedule.save();
  await schedule.populate(['busId', 'createdBy']);

  res.json({
    success: true,
    data: schedule
  });
});

// @desc    Delete schedule (Admin)
// @route   DELETE /api/schedule/:id
// @access  Private (Admin)
exports.deleteSchedule = asyncHandler(async (req, res) => {
  const schedule = await Schedule.findById(req.params.id);

  if (!schedule) {
    return res.status(404).json({
      success: false,
      error: 'Schedule not found'
    });
  }

  await schedule.deleteOne();

  res.json({
    success: true,
    message: 'Schedule deleted successfully'
  });
});




// @desc    Get all approved schedules for users
// @route   GET /api/schedule/my-approved
// @access  Public
exports.getMyApprovedSchedules = asyncHandler(async (req, res) => {
  const { bus, driver, date } = req.query;
  
  const filter = { createdBy: req.user._id, status: 'approved' };
  
  // Add route filters
  if (bus) {
    filter.busId = bus;
  }
  if (driver) {
    filter.driver = driver;
  }
  
  // Add date filter
  if (date) {
    const searchDate = new Date(date);
    const nextDay = new Date(searchDate);
    nextDay.setDate(nextDay.getDate() + 1);
    
    filter.departureDate = {
      $gte: searchDate,
      $lt: nextDay
    };
  }

  const schedules = await Schedule.find(filter)
    .populate('driver', 'name contact_number')
    .populate('busId', 'busNumber busModel licensePlate seatingCapacity')
    .sort({ departureDate: 1 });

  res.json({
    success: true,
    data: schedules
  });
});



// @desc    Update trip (Operator only)
// @route   PATCH /api/trip/:id
// @access  Private (Operator)
exports.updateTrip = asyncHandler(async (req, res) => {
  const {
    remarks
  } = req.body;
  
  const tripData = {
    remarks
  };

  const trip = await Schedule.findByIdAndUpdate(
    req.params.id,
    tripData,
    { new: true, runValidators: true }
  )
  .populate('busId', 'busNumber busModel seatingCapacity')
  .populate('driver', 'name contact_number');

  if (!trip) {
    return res.status(404).json({
      success: false,
      error: 'Trip not found'
    });
  }

  res.json({
    success: true,
    data: trip
  });
});