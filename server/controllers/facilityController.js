// ============================================
// CONTROLLER - server/controllers/facilityController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

exports.getAllFacilities = async (req, res) => {
  try {
    const { type, is_available } = req.query;
    let query = db.collection('Facility');

    if (type) query = query.where('facility_type', '==', type);
    if (is_available !== undefined) {
      query = query.where('is_available', '==', is_available === 'true');
    }

    const snapshot = await query.get();
    const facilities = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(successResponse(facilities));
  } catch (error) {
    console.error('Get facilities error:', error);
    res.status(500).json(errorResponse('Failed to fetch facilities'));
  }
};

exports.getFacilityById = async (req, res) => {
  try {
    const { id } = req.params;
    const facilityDoc = await db.collection('Facility').doc(id).get();

    if (!facilityDoc.exists) {
      return res.status(404).json(errorResponse('Facility not found'));
    }

    res.json(successResponse({
      id: facilityDoc.id,
      ...facilityDoc.data()
    }));
  } catch (error) {
    console.error('Get facility error:', error);
    res.status(500).json(errorResponse('Failed to fetch facility'));
  }
};

exports.createFacility = async (req, res) => {
  try {
    const {
      facility_name,
      facility_type,
      description,
      capacity,
      location,
      operational_hours,
      images
    } = req.body;

    if (!facility_name || !facility_type || !capacity) {
      return res.status(400).json(errorResponse('Missing required fields'));
    }

    const facilityRef = await db.collection('Facility').add({
      facility_name,
      facility_type,
      description: description || '',
      capacity,
      location: location || '',
      operational_hours: operational_hours || null,
      images: images || [],
      is_available: true,
      assigned_staff_uids: [],
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json(successResponse(
      { id: facilityRef.id },
      'Facility created successfully'
    ));
  } catch (error) {
    console.error('Create facility error:', error);
    res.status(500).json(errorResponse('Failed to create facility'));
  }
};

exports.updateFacility = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    delete updates.created_at;
    updates.updated_at = admin.firestore.FieldValue.serverTimestamp();

    await db.collection('Facility').doc(id).update(updates);

    res.json(successResponse({ id }, 'Facility updated successfully'));
  } catch (error) {
    console.error('Update facility error:', error);
    res.status(500).json(errorResponse('Failed to update facility'));
  }
};

exports.deleteFacility = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('Facility').doc(id).delete();

    res.json(successResponse({ id }, 'Facility deleted successfully'));
  } catch (error) {
    console.error('Delete facility error:', error);
    res.status(500).json(errorResponse('Failed to delete facility'));
  }
};

exports.updateAvailability = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_available } = req.body;

    if (typeof is_available !== 'boolean') {
      return res.status(400).json(errorResponse('is_available must be boolean'));
    }

    await db.collection('Facility').doc(id).update({
      is_available,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json(successResponse({ id, is_available }, 'Availability updated'));
  } catch (error) {
    console.error('Update availability error:', error);
    res.status(500).json(errorResponse('Failed to update availability'));
  }
};