const Booking = require('../models/Booking');
const Trip = require('../models/Trip');

// Issue ticket after booking
exports.issueTicket = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('trip customer');
    if (!booking || booking.status !== 'booked') {
      return res.status(404).json({ error: 'Valid booking not found' });
    }
    // Generate ticket details
    const ticket = {
      ticketId: booking._id,
      customer: booking.customer.name,
      email: booking.customer.email,
      trip: {
        from: booking.trip.from,
        to: booking.trip.to,
        departureTime: booking.trip.departureTime,
        arrivalTime: booking.trip.arrivalTime,
        bus: booking.trip.bus,
        operator: booking.trip.operator
      },
      seatsBooked: booking.seatsBooked,
      status: booking.status,
      issuedAt: new Date()
    };
    res.json(ticket);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all tickets for a customer
exports.getTickets = async (req, res) => {
  try {
    const bookings = await Booking.find({ customer: req.user._id, status: 'booked' }).populate('trip');
    const tickets = bookings.map(booking => ({
      ticketId: booking._id,
      trip: booking.trip,
      seatsBooked: booking.seatsBooked,
      status: booking.status,
      issuedAt: booking.createdAt
    }));
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
