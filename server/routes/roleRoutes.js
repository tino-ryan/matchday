// ============================================================================
// ROLE ROUTES
// server/routes/roleRoutes.js
// ============================================================================

const express = require('express');
const router = express.Router();
const roleController = require('../controllers/roleController');
const { verifyToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');

// All role routes require authentication and admin access
router.use(verifyToken);
router.use(requireAdmin);

// Get all roles
router.get('/', roleController.getAllRoles);

// Get role by ID
router.get('/:roleId', roleController.getRoleById);

// Update role permissions
router.patch('/:roleId/permissions', roleController.updateRolePermissions);

// Create custom role
router.post('/', roleController.createRole);

// Delete custom role
router.delete('/:roleId', roleController.deleteRole);

// Initialize default roles (run once during setup)
router.post('/initialize', roleController.initializeDefaultRoles);

module.exports = router;