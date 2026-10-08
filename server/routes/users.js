// ============================================================================
// COMPLETE USER ROUTES - All Endpoints Needed
// server/routes/userRoutes.js
// ============================================================================

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, optionalAuth } = require('../middleware/auth');
const { requireAdmin, requireRole, canModifyUser } = require('../middleware/roleCheck');
const { USER_ROLES } = require('../config/constants');

// ============================================================================
// PUBLIC ROUTES
// ============================================================================

// Create user (for registration)
router.post('/', userController.createUser);

// ============================================================================
// PROTECTED ROUTES - Require Authentication
// ============================================================================

// Get all users (with optional filters)
// Query params: ?role=admin&status=active
router.get('/', 
  verifyToken, 
  requireAdmin, 
  userController.getAllUsers
);

// Get user by ID
// Allow users to view own profile, or admin to view any
router.get('/:uid', 
  verifyToken,
  userController.getUserById
);

// Update user
// Allow users to update own profile, or admin to update any
router.patch('/:uid', 
  verifyToken, 
  canModifyUser, 
  userController.updateUser
);

// Update user status (admin only)
router.patch('/:uid/status', 
  verifyToken, 
  requireAdmin, 
  userController.updateUserStatus
);

// Delete user (admin only)
router.delete('/:uid', 
  verifyToken, 
  requireAdmin, 
  userController.deleteUser
);

router.post('/:uid/password-reset', verifyToken, requireAdmin, userController.sendPasswordReset);

router.post('/:uid/send-welcome-email', verifyToken, requireAdmin, userController.sendWelcomeEmail);

// ============================================================================
// BULK OPERATIONS (if implementing)
// ============================================================================

// Bulk update status
router.post('/bulk/status', 
  verifyToken, 
  requireAdmin, 
  userController.bulkUpdateStatus || ((req, res) => {
    res.status(501).json({ 
      status: 'error', 
      message: 'Bulk status update not implemented yet' 
    });
  })
);

// Bulk delete
router.post('/bulk/delete', 
  verifyToken, 
  requireAdmin, 
  userController.bulkDelete || ((req, res) => {
    res.status(501).json({ 
      status: 'error', 
      message: 'Bulk delete not implemented yet' 
    });
  })
);

// ============================================================================
// EXPORT & STATS
// ============================================================================

// Export users to CSV
router.get('/export', 
  verifyToken, 
  requireAdmin, 
  userController.exportUsers || ((req, res) => {
    res.status(501).json({ 
      status: 'error', 
      message: 'Export not implemented yet' 
    });
  })
);

// Get user statistics
router.get('/stats', 
  verifyToken, 
  requireAdmin, 
  userController.getUserStats || ((req, res) => {
    // Simple stats calculation if not implemented
    res.json({
      status: 'success',
      message: 'Stats endpoint coming soon',
      data: {
        total: 0,
        active: 0,
        pending: 0,
        blocked: 0
      }
    });
  })
);

module.exports = router;