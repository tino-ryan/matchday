// ============================================
// ROUTES - server/routes/analytics.js
// ============================================
const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken } = require('../middleware/auth');
const { requireStaff } = require('../middleware/roleCheck');

router.get('/dashboard', verifyToken, requireStaff, analyticsController.getDashboardStats);
router.get('/bookings/stats', verifyToken, requireStaff, analyticsController.getBookingStats);
router.get('/facilities/usage', verifyToken, requireStaff, analyticsController.getFacilityUsage);
router.get('/events/attendance', verifyToken, requireStaff, analyticsController.getEventAttendance);
router.get('/users/activity', verifyToken, requireStaff, analyticsController.getUserActivity);

module.exports = router;