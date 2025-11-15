const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const ticketController = require('../controllers/ticketController');
const router = express.Router();

// Customer: get all tickets
router.get('/', auth, authorize('customer'), ticketController.getTickets);
// Customer: get ticket by booking id
router.get('/:id', auth, authorize('customer'), ticketController.issueTicket);

module.exports = router;
