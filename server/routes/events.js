// ============================================
// ROUTES - server/routes/events.js
// ============================================
const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const { requireStaff, requireAdmin } = require('../middleware/roleCheck');

// Public/Resident routes
router.get('/upcoming', optionalAuth, eventController.getUpcomingEvents);
router.get('/:id', eventController.getEventById);
router.post('/:id/rsvp', verifyToken, eventController.rsvpToEvent);
router.delete('/:id/rsvp', verifyToken, eventController.cancelRsvp);
router.get('/my-rsvps', verifyToken, eventController.getMyRsvps);

// Staff/Admin routes
router.post('/', verifyToken, requireStaff, eventController.createEvent);
router.patch('/:id', verifyToken, requireStaff, eventController.updateEvent);
router.delete('/:id', verifyToken, requireAdmin, eventController.deleteEvent);
router.get('/admin/attendance', verifyToken, requireStaff, eventController.getAttendanceStats);

// Closures (related to events)
router.post('/closures', verifyToken, requireStaff, eventController.createClosure);
router.get('/closures', eventController.getClosures);

module.exports = router;