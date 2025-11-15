const Driver = require('../models/Driver');
const { asyncHandler } = require('../middleware/errorHandler');


// @desc    Create a new driver
// @route   POST /api/driver
// @access  Private (Operator)
exports.createDriver = asyncHandler(async (req, res) => {
  const {
    name,
    age,
    contact_number,
    license_number,
    license_expiry_date,
    health_condition
  } = req.body;

  // Check if driver license_number already exists
  const existingDriver = await Driver.findOne({
    $or: [{ license_number }]
  });

  if (existingDriver) {
    return res.status(400).json({
      success: false,
      error: 'Driver with this license_number already exists'
    });
  }

  const driver = new Driver({
    name,
    age,
    contact_number,
    license_number,
    license_expiry_date,
    health_condition,
    createdBy: req.user._id
  });

  await driver.save();
  await driver.populate('createdBy', 'name email');

  res.status(201).json({
    success: true,
    data: driver
  });
});

// @desc    Get driver created by logged-in operator
// @route   GET /api/driver
// @access  Private (Operator)
exports.getDrivers = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  
  const filter = { createdBy: req.user._id };
  if (status) filter.status = status;

  const driver = await Driver.find(filter)
    .populate('createdBy', 'name email')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Driver.countDocuments(filter);

  res.json({
    success: true,
    data: driver,
    pagination: {
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      total
    }
  });
});

// @desc    Update driver (Operator only)
// @route   PATCH /api/driver/:id
// @access  Private (Operator)
exports.updateDriver = asyncHandler(async (req, res) => {
    
  const {
    name,
    age,
    contact_number,
    license_number,
    license_expiry_date,
    health_condition
  } = req.body;
  
  const driverData = {
    name,
    age,
    contact_number,
    license_number,
    license_expiry_date,
    health_condition
  };

  const driver = await Driver.findByIdAndUpdate(
    req.params.id,
    driverData,
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email');

  if (!driver) {
    return res.status(404).json({
      success: false,
      error: 'Driver not found'
    });
  }

  res.json({
    success: true,
    data: driver
  });
});

// @desc    Delete driver
// @route   DELETE /api/driver/:id
// @access  Private (Operator)
exports.deleteDriver = asyncHandler(async (req, res) => {
  const driver = await Driver.findById(req.params.id);

  if (!driver) {
    return res.status(404).json({
      success: false,
      error: 'Driver not found'
    });
  }

  // Check if user is owner of the driver
  if (req.user.role !== 'operator' && driver.createdBy.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      error: 'Not authorized to delete this driver'
    });
  }

  await driver.deleteOne();

  res.json({
    success: true,
    message: 'Driver deleted successfully'
  });
});



exports.getAllDrivers = asyncHandler(async (req, res) => {
  
  let filter = {};

  if (req.user.role !== 'admin') {
    filter = { 
      createdBy: req.user._id,
    };
  }

  const driver = await Driver.find(filter)
    .select('name contact_number createdBy _id') 
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: driver,
  });
});