const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const scheduleController = require('../controllers/scheduleController');
const router = express.Router();

// @desc    Get all approved schedules (for users)
// @route   GET /api/schedule/approved
// @access  Public
router.get('/approved', scheduleController.getApprovedSchedules);
router.get('/my-approved', auth, authorize('operator'), scheduleController.getMyApprovedSchedules);

// @desc    Get operator's schedule requests
// @route   GET /api/schedule/my-requests
// @access  Private (Operator)
router.get('/my-requests', auth, authorize('operator'), scheduleController.getMyScheduleRequests);

// @desc    Get all schedule requests (Admin)
// @route   GET /api/schedule/requests
// @access  Private (Admin)
router.get('/requests', auth, authorize('admin'), scheduleController.getAllScheduleRequests);

// @desc    Create schedule request
// @route   POST /api/schedule
// @access  Private (Operator)
router.post('/', auth, authorize('operator'), scheduleController.createScheduleRequest);

// @desc    Update schedule (Admin)
// @route   PUT /api/schedule/:id
// @access  Private (Admin)
router.put('/:id', auth, authorize('admin'), scheduleController.updateSchedule);

// @desc    Approve schedule request
// @route   PATCH /api/schedule/:id/approve
// @access  Private (Admin)
router.patch('/:id/approve', auth, authorize('admin'), scheduleController.approveScheduleRequest);

// @desc    Reject schedule request
// @route   PATCH /api/schedule/:id/reject
// @access  Private (Admin)
router.patch('/:id/reject', auth, authorize('admin'), scheduleController.rejectScheduleRequest);

// @desc    update schedule request remark
// @route   PATCH /api/schedule/:id/update
// @access  Private (Admin)
router.patch('/:id/update', auth, authorize('operator'), scheduleController.updateTrip);

// @desc    Delete schedule
// @route   DELETE /api/schedule/:id
// @access  Private (Admin)
router.delete('/:id', auth, authorize('admin'), scheduleController.deleteSchedule);

module.exports = router;
