// ============================================
// CONTROLLER - server/controllers/maintenanceController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { REPORT_STATUS } = require('../config/constants');
const { successResponse, errorResponse } = require('../utils/responseFormatter');
const notificationService = require('../services/notificationService');

exports.createReport = async (req, res) => {
  try {
    const { user_uid, title, description, facility_id, priority, category } = req.body;

    if (!user_uid || !title || !description || !facility_id) {
      return res.status(400).json(errorResponse('Missing required fields'));
    }

    // Get facility name
    const facilityDoc = await db.collection('Facility').doc(facility_id).get();
    if (!facilityDoc.exists) {
      return res.status(404).json(errorResponse('Facility not found'));
    }

    const reportRef = await db.collection('Report').add({
      user_uid,
      title,
      description,
      facility_id,
      facility_name: facilityDoc.data().facility_name,
      priority: priority || 'medium',
      category: category || 'other',
      status: REPORT_STATUS.SUBMITTED,
      images: [],
      created_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json(successResponse(
      { reportId: reportRef.id },
      'Report submitted successfully'
    ));
  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json(errorResponse('Failed to create report'));
  }
};

exports.getAllReports = async (req, res) => {
  try {
    const { status, facility_id, priority } = req.query;
    let query = db.collection('Report');

    if (status) query = query.where('status', '==', status);
    if (facility_id) query = query.where('facility_id', '==', facility_id);
    if (priority) query = query.where('priority', '==', priority);

    const snapshot = await query.orderBy('created_at', 'desc').get();
    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate().toISOString(),
      updated_at: doc.data().updated_at?.toDate().toISOString()
    }));

    res.json(successResponse(reports));
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json(errorResponse('Failed to fetch reports'));
  }
};

exports.getMyReports = async (req, res) => {
  try {
    const user_uid = req.user.uid;
    const snapshot = await db.collection('Report')
      .where('user_uid', '==', user_uid)
      .orderBy('created_at', 'desc')
      .get();

    const reports = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate().toISOString(),
      updated_at: doc.data().updated_at?.toDate().toISOString()
    }));

    res.json(successResponse(reports));
  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json(errorResponse('Failed to fetch reports'));
  }
};

exports.getReportById = async (req, res) => {
  try {
    const { id } = req.params;
    const reportDoc = await db.collection('Report').doc(id).get();

    if (!reportDoc.exists) {
      return res.status(404).json(errorResponse('Report not found'));
    }

    const data = reportDoc.data();
    res.json(successResponse({
      id: reportDoc.id,
      ...data,
      created_at: data.created_at?.toDate().toISOString(),
      updated_at: data.updated_at?.toDate().toISOString()
    }));
  } catch (error) {
    console.error('Get report error:', error);
    res.status(500).json(errorResponse('Failed to fetch report'));
  }
};

exports.updateReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, feedback } = req.body;

    const reportRef = db.collection('Report').doc(id);
    const reportDoc = await reportRef.get();

    if (!reportDoc.exists) {
      return res.status(404).json(errorResponse('Report not found'));
    }

    const updates = {
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };

    if (status) updates.status = status;
    if (feedback) updates.feedback = feedback;

    if (status === REPORT_STATUS.COMPLETED) {
      updates.completed_at = admin.firestore.FieldValue.serverTimestamp();
    }

    await reportRef.update(updates);

    // Notify user
    const reportData = reportDoc.data();
    const message = `Your report "${reportData.title}" was updated.` +
                    (status ? ` Status: ${status}.` : '') +
                    (feedback ? ` Feedback: ${feedback}` : '');

    await notificationService.sendToUser(
      reportData.user_uid,
      'report_update',
      message,
      { related_report_id: id }
    );

    res.json(successResponse({ id }, 'Report updated successfully'));
  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json(errorResponse('Failed to update report'));
  }
};

exports.assignReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { assigned_to_uid } = req.body;

    if (!assigned_to_uid) {
      return res.status(400).json(errorResponse('Missing assigned_to_uid'));
    }

    await db.collection('Report').doc(id).update({
      assigned_to_uid,
      status: REPORT_STATUS.ACKNOWLEDGED,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json(successResponse({ id }, 'Report assigned successfully'));
  } catch (error) {
    console.error('Assign report error:', error);
    res.status(500).json(errorResponse('Failed to assign report'));
  }
};