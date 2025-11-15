const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const tripController = require('../controllers/tripController');
const router = express.Router();

// @desc    Get all driver
// @route   GET /api/driver
// @access  Private (Operator)
router.get('/', auth, authorize('operator'), tripController.getTrips);

// @desc    Create new driver
// @route   POST /api/driver
// @access  Private (Operator)
router.post('/', auth, authorize('operator'), tripController.createTrip);

// @desc    Delete driver
// @route   DELETE /api/driver/:id
// @access  Private (Operator)
router.patch('/:id', auth, authorize('operator'), tripController.updateTrip);

// @desc    Delete driver
// @route   DELETE /api/driver/:id
// @access  Private (Operator)
router.delete('/:id', auth, authorize('operator'), tripController.deleteTrip);

module.exports = router;
