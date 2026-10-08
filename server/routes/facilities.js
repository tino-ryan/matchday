// ============================================
// ROUTES - server/routes/facilities.js
// ============================================
const express = require('express');
const router = express.Router();
const facilityController = require('../controllers/facilityController');
const { verifyToken } = require('../middleware/auth');
const { requireAdmin, requireStaff } = require('../middleware/roleCheck');

// Public routes (residents can view)
router.get('/', facilityController.getAllFacilities);
router.get('/:id', facilityController.getFacilityById);

// Protected routes
router.post('/', verifyToken, requireAdmin, facilityController.createFacility);
router.patch('/:id', verifyToken, requireStaff, facilityController.updateFacility);
router.delete('/:id', verifyToken, requireAdmin, facilityController.deleteFacility);
router.patch('/:id/availability', verifyToken, requireStaff, facilityController.updateAvailability);

module.exports = router;