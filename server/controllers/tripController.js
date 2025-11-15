const Trip = require('../models/Trip');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Create a new trip
// @route   POST /api/trip
// @access  Private (Operator)
exports.createTrip = asyncHandler(async (req, res) => {
  const {
    bus,
    driver,
    trip_date,
    number_of_tickets,
    from,
    to,
    remarks
  } = req.body;

  const trip = new Trip({
    bus,
    operator: req.user._id,
    driver,
    trip_date,
    number_of_tickets,
    from,
    to,
    remarks
  });

  await trip.save();
  await trip.populate('bus', 'busNumber busModel seatingCapacity')
  await trip.populate('driver', 'name contact_number')

  res.status(201).json({
    success: true,
    data: trip
  });
});

// @desc    Get trip created by logged-in operator
// @route   GET /api/trip
// @access  Private (Operator)
exports.getTrips = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = { operator: req.user._id };
  if (status) filter.status = status;

  const trips = await Trip.find(filter)
    .populate('bus', 'busNumber busModel seatingCapacity')
    .populate('driver', 'name contact_number')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Trip.countDocuments(filter);

  res.json({
    success: true,
    data: trips,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Update trip (Operator only)
// @route   PATCH /api/trip/:id
// @access  Private (Operator)
exports.updateTrip = asyncHandler(async (req, res) => {
    
  const {
    bus,
    driver,
    trip_date,
    number_of_tickets,
    from,
    to,
    remarks
  } = req.body;
  
  const tripData = {
    bus,
    driver,
    trip_date,
    number_of_tickets,
    from,
    to,
    remarks
  };

  const trip = await Trip.findByIdAndUpdate(
    req.params.id,
    tripData,
    { new: true, runValidators: true }
  )
  .populate('bus', 'busNumber busModel seatingCapacity')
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

// @desc    Delete trip
// @route   DELETE /api/trip/:id
// @access  Private (Operator)
exports.deleteTrip = asyncHandler(async (req, res) => {
  const trip = await Trip.findById(req.params.id);

  if (!trip) {
    return res.status(404).json({
      success: false,
      error: 'Trip not found'
    });
  }

  // Check if user is owner of the trip
  if (req.user.role !== 'operator' && trip.operator.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to delete this trip'
    });
  }

  await trip.deleteOne();

  res.json({
    success: true,
    message: 'Trip deleted successfully'
  });
});
