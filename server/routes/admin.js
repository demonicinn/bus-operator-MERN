const express = require('express');
const {
  addBus,
  getAllBuses,
  updateBusStatus,
  getScheduleRequests,
  updateScheduleStatus,
  getDashboardStats,
  addSchedule
} = require('../controllers/adminController');
const { auth, authorize } = require('../middleware/auth');

const router = express.Router();

// Apply authentication and admin authorization to all routes
router.use(auth);
router.use(authorize('admin'));

// @desc    Admin Dashboard Statistics
// @route   GET /api/admin/dashboard
// @access  Private (Admin)
router.get('/dashboard', getDashboardStats);

// @desc    Add bus directly (auto-approved)
// @route   POST /api/admin/bus
// @access  Private (Admin)
router.post('/bus', addBus);

// @desc    Add schedule directly (auto-approved)
// @route   POST /api/admin/schedule
// @access  Private (Admin)
router.post('/schedule', addSchedule);

// @desc    Get all buses with filters
// @route   GET /api/admin/buses
// @access  Private (Admin)
router.get('/buses', getAllBuses);

// @desc    Update bus status (approve/decline)
// @route   PATCH /api/admin/bus/:id/status
// @access  Private (Admin)
router.patch('/bus/:id/status', updateBusStatus);

// @desc    Get all schedule requests
// @route   GET /api/admin/schedule-requests
// @access  Private (Admin)
router.get('/schedule-requests', getScheduleRequests);

// @desc    Update schedule request status
// @route   PATCH /api/admin/schedule/:id/status
// @access  Private (Admin)
router.patch('/schedule/:id/status', updateScheduleStatus);

module.exports = router;