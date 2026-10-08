// ============================================
// ROUTES - server/routes/staff.js
// ============================================
const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { verifyToken } = require('../middleware/auth');
const { requireAdmin, requireStaffTier } = require('../middleware/roleCheck');
const { STAFF_TIERS } = require('../config/constants');

// Staff management (Admin only)
router.get('/', verifyToken, requireAdmin, staffController.getAllStaff);
router.post('/', verifyToken, requireAdmin, staffController.createStaffMember);
router.patch('/:uid/tier', verifyToken, requireAdmin, staffController.updateStaffTier);
router.patch('/:uid/facilities', verifyToken, requireAdmin, staffController.assignFacilities);
router.get('/facility/:facilityId', verifyToken, requireStaffTier(STAFF_TIERS.DEPUTY), staffController.getStaffByFacility);

module.exports = router;