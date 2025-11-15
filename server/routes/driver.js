const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const driverController = require('../controllers/driverController');
const router = express.Router();

// @desc    Get all driver
// @route   GET /api/driver
// @access  Private (Operator)
router.get('/', auth, authorize('operator'), driverController.getDrivers);
router.get('/my-all-drivers', auth, authorize('operator', 'admin'), driverController.getAllDrivers);

// @desc    Create new driver
// @route   POST /api/driver
// @access  Private (Operator)
router.post('/', auth, authorize('operator'), driverController.createDriver);

// @desc    Delete driver
// @route   DELETE /api/driver/:id
// @access  Private (Operator)
router.patch('/:id', auth, authorize('operator'), driverController.updateDriver);

// @desc    Delete driver
// @route   DELETE /api/driver/:id
// @access  Private (Operator)
router.delete('/:id', auth, authorize('operator'), driverController.deleteDriver);

module.exports = router;
