// ============================================
// CONTROLLER - server/controllers/staffController.js
// ============================================
const { db, admin } = require('../config/firebase');
const { USER_ROLES, STAFF_TIERS } = require('../config/constants');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

exports.getAllStaff = async (req, res) => {
  try {
    const { tier, facility_id } = req.query;
    let query = db.collection('users').where('role', '==', USER_ROLES.FACILITY_STAFF);

    if (tier) query = query.where('staff_tier', '==', parseInt(tier));

    const snapshot = await query.get();
    let staff = snapshot.docs.map(doc => ({
      uid: doc.id,
      ...doc.data()
    }));

    // Filter by facility if needed
    if (facility_id) {
      staff = staff.filter(s => 
        s.assigned_facilities && s.assigned_facilities.includes(facility_id)
      );
    }

    res.json(successResponse(staff));
  } catch (error) {
    console.error('Get staff error:', error);
    res.status(500).json(errorResponse('Failed to fetch staff'));
  }
};

exports.createStaffMember = async (req, res) => {
  try {
    const { uid, first_name, last_name, email, staff_tier, staff_type, assigned_facilities } = req.body;

    if (!uid || !first_name || !last_name || !staff_tier) {
      return res.status(400).json(errorResponse('Missing required fields'));
    }

    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      return res.status(400).json(errorResponse('User already exists'));
    }

    await userRef.set({
      uid,
      email,
      first_name,
      last_name,
      role: USER_ROLES.FACILITY_STAFF,
      staff_tier,
      staff_type: staff_type || null,
      assigned_facilities: assigned_facilities || [],
      status: 'active',
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.status(201).json(successResponse({ uid }, 'Staff member created successfully'));
  } catch (error) {
    console.error('Create staff error:', error);
    res.status(500).json(errorResponse('Failed to create staff member'));
  }
};

exports.updateStaffTier = async (req, res) => {
  try {
    const { uid } = req.params;
    const { staff_tier } = req.body;

    if (!staff_tier || !Object.values(STAFF_TIERS).includes(staff_tier)) {
      return res.status(400).json(errorResponse('Invalid staff tier'));
    }

    await db.collection('users').doc(uid).update({
      staff_tier,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json(successResponse({ uid, staff_tier }, 'Staff tier updated'));
  } catch (error) {
    console.error('Update staff tier error:', error);
    res.status(500).json(errorResponse('Failed to update staff tier'));
  }
};

exports.assignFacilities = async (req, res) => {
  try {
    const { uid } = req.params;
    const { facility_ids } = req.body;

    if (!Array.isArray(facility_ids)) {
      return res.status(400).json(errorResponse('facility_ids must be an array'));
    }

    await db.collection('users').doc(uid).update({
      assigned_facilities: facility_ids,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    res.json(successResponse({ uid, facility_ids }, 'Facilities assigned'));
  } catch (error) {
    console.error('Assign facilities error:', error);
    res.status(500).json(errorResponse('Failed to assign facilities'));
  }
};

exports.getStaffByFacility = async (req, res) => {
  try {
    const { facilityId } = req.params;
    
    const snapshot = await db.collection('users')
      .where('role', '==', USER_ROLES.FACILITY_STAFF)
      .get();

    const staff = snapshot.docs
      .filter(doc => {
        const facilities = doc.data().assigned_facilities || [];
        return facilities.includes(facilityId);
      })
      .map(doc => ({
        uid: doc.id,
        ...doc.data()
      }));

    res.json(successResponse(staff));
  } catch (error) {
    console.error('Get staff by facility error:', error);
    res.status(500).json(errorResponse('Failed to fetch staff'));
  }
};