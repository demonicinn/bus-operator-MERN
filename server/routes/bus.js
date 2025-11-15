const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const busController = require('../controllers/busController');
const router = express.Router();

// @desc    Search buses by route and date
// @route   GET /api/bus/search
// @access  Public
router.get('/search', busController.searchBuses);

// @desc    Get 2 latest approved buses
// @route   GET /api/bus/recent
// @access  Public
router.get('/recent', busController.getRecentBuses);

// @desc    Get operator's buses
// @route   GET /api/bus/my-buses
// @access  Private (Operator)
router.get('/my-buses', auth, authorize('operator'), busController.getMyBuses);

// @desc    Get operator's buses
// @route   GET /api/bus/my-all-buses
// @access  Private (Operator)
router.get('/my-all-buses', auth, authorize('operator'), busController.getMyAllBuses);

// @desc    Create new bus
// @route   POST /api/bus
// @access  Private (Operator/Admin)
router.post('/', auth, authorize('operator', 'admin'), busController.createBus);

// @desc    Get all approved buses
// @route   GET /api/bus
// @access  Public
router.get('/', busController.getApprovedBuses);

// @desc    Update bus status (approve/decline)
// @route   PATCH /api/bus/:id/approve
// @access  Private (Admin)
router.patch('/:id/approve', auth, authorize('admin'), busController.updateBusStatus);

// @desc    Delete bus
// @route   DELETE /api/bus/:id
// @access  Private (Admin/Owner)
router.delete('/:id', auth, authorize('operator', 'admin'), busController.deleteBus);

module.exports = router;
