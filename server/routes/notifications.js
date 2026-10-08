// ============================================
// ROUTES - server/routes/notifications.js
// ============================================
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { verifyToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');

// User routes
router.get('/', verifyToken, notificationController.getMyNotifications);
router.get('/unread', verifyToken, notificationController.getUnreadNotifications);
router.patch('/:id/read', verifyToken, notificationController.markAsRead);
router.patch('/mark-all-read', verifyToken, notificationController.markAllAsRead);

// Admin routes
router.post('/broadcast', verifyToken, requireAdmin, notificationController.broadcastNotification);

module.exports = router;