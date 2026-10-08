//============================================
// ROUTES - server/routes/maintenance.js
// ============================================
const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const { verifyToken } = require('../middleware/auth');
const { requireStaff } = require('../middleware/roleCheck');

// Resident routes
router.post('/', verifyToken, maintenanceController.createReport);
router.get('/my-reports', verifyToken, maintenanceController.getMyReports);

// Staff/Admin routes
router.get('/', verifyToken, requireStaff, maintenanceController.getAllReports);
router.get('/:id', verifyToken, maintenanceController.getReportById);
router.patch('/:id', verifyToken, requireStaff, maintenanceController.updateReport);
router.patch('/:id/assign', verifyToken, requireStaff, maintenanceController.assignReport);

module.exports = router;