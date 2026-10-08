// ============================================
// ROUTES - server/routes/bookings.js
// ============================================
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { verifyToken } = require('../middleware/auth');
const { requireStaff, requireAdmin } = require('../middleware/roleCheck');
const { validateBookingCreation } = require('../middleware/validation'); // Changed from validateBookingRequest

// Get availability (public or authenticated)
router.get('/availability', bookingController.getAvailability);

// Resident routes
router.post('/', verifyToken, validateBookingCreation, bookingController.createBooking); // Changed
router.get('/my-bookings', verifyToken, bookingController.getMyBookings);
router.delete('/:id', verifyToken, bookingController.cancelBooking);

// Staff/Admin routes
router.get('/', verifyToken, requireStaff, bookingController.getAllBookings);
router.get('/pending', verifyToken, requireStaff, bookingController.getPendingBookings);
router.patch('/:id/status', verifyToken, requireStaff, bookingController.updateBookingStatus);

module.exports = router;