// ============================================================================
// COMPLETE USER CONTROLLER - All Operations
// server/controllers/userController.js
// ============================================================================

const { db, admin } = require('../config/firebase');
const { USER_ROLES, USER_STATUS, STAFF_TIERS } = require('../config/constants');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

// ============================================================================
// CREATE USER
// ============================================================================

exports.createUser = async (req, res) => {
  try {
    const { 
      uid, 
      role, 
      first_name, 
      last_name, 
      email, 
      phone, 
      unit_number, 
      building,
      // Staff-specific fields
      staffTier,
      position,
      department,
      assignedFacilities,
      workingHours,
      workDays,
      hire_date
    } = req.body;

    // Validation
    if (!uid || !role || !first_name || !last_name || !email) {
      return res.status(400).json(errorResponse('Missing required fields: uid, role, first_name, last_name, email'));
    }

    // Check if user already exists
    const userRef = db.collection('users').doc(uid);
    const userDoc = await userRef.get();

    if (userDoc.exists) {
      return res.status(400).json(errorResponse('User already exists'));
    }

    // Base user data
    const userData = {
      uid,
      email,
      first_name,
      last_name,
      phone: phone || null,
      role,
      status: USER_STATUS.ACTIVE, // Changed from PENDING to ACTIVE
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp(),
      last_active: admin.firestore.FieldValue.serverTimestamp()
    };

    // Add role-specific fields
    if (role === USER_ROLES.RESIDENT) {
      userData.unit_number = unit_number || null;
      userData.building = building || null;
      userData.membership_type = 'basic';
    }

    if (role === USER_ROLES.FACILITY_STAFF || role === USER_ROLES.ADMIN) {
      // Generate staff ID
      const staffCount = await db.collection('users')
        .where('role', 'in', [USER_ROLES.ADMIN, USER_ROLES.FACILITY_STAFF])
        .get();
      
      const staffId = `STF-${String(staffCount.size + 1).padStart(3, '0')}`;
      
      userData.staff_id = staffId;
      userData.staff_tier = staffTier || (role === USER_ROLES.ADMIN ? STAFF_TIERS.GENERAL_MANAGER : STAFF_TIERS.GENERAL);
      userData.position = position || null;
      userData.department = department || null;
      userData.assigned_facilities = assignedFacilities || [];
      userData.working_hours = workingHours || { start: '08:00', end: '17:00' };
      userData.work_days = workDays || ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      userData.hire_date = hire_date || new Date().toISOString();
      userData.availability = 'offline';
    }

    // Save to Firestore
    await userRef.set(userData);

    // Return full user object
    const fullUser = {
      ...userData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_active: new Date().toISOString()
    };

    return res.status(201).json(successResponse(fullUser, 'User created successfully'));
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json(errorResponse('Failed to create user', error.message));
  }
};

// ============================================================================
// GET ALL USERS
// ============================================================================

exports.getAllUsers = async (req, res) => {
  try {
    const { role, status, search } = req.query;
    let query = db.collection('users');

    // Apply filters
    if (role) {
      query = query.where('role', '==', role);
    }
    if (status) {
      query = query.where('status', '==', status);
    }

    const snapshot = await query.get();
    
    let users = snapshot.docs.map(doc => ({
      uid: doc.id,
      ...doc.data(),
      created_at: doc.data().created_at?.toDate().toISOString(),
      updated_at: doc.data().updated_at?.toDate().toISOString(),
      last_active: doc.data().last_active?.toDate().toISOString()
    }));

    // Apply search filter (case-insensitive)
    if (search) {
      const searchLower = search.toLowerCase();
      users = users.filter(user => 
        user.first_name?.toLowerCase().includes(searchLower) ||
        user.last_name?.toLowerCase().includes(searchLower) ||
        user.email?.toLowerCase().includes(searchLower) ||
        user.staff_id?.toLowerCase().includes(searchLower) ||
        user.position?.toLowerCase().includes(searchLower)
      );
    }

    res.json(successResponse(users, 'Users fetched successfully'));
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json(errorResponse('Failed to fetch users', error.message));
  }
};

// ============================================================================
// GET USER BY ID
// ============================================================================

exports.getUserById = async (req, res) => {
  try {
    const { uid } = req.params;
    const userDoc = await db.collection('users').doc(uid).get();

    if (!userDoc.exists) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const userData = userDoc.data();
    const fullUser = {
      uid: userDoc.id,
      ...userData,
      created_at: userData.created_at?.toDate().toISOString(),
      updated_at: userData.updated_at?.toDate().toISOString(),
      last_active: userData.last_active?.toDate().toISOString()
    };

    res.json(successResponse(fullUser, 'User fetched successfully'));
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json(errorResponse('Failed to fetch user', error.message));
  }
};

// ============================================================================
// UPDATE USER
// ============================================================================

exports.updateUser = async (req, res) => {
  try {
    const { uid } = req.params;
    const updates = req.body;

    // Remove fields that shouldn't be updated directly
    delete updates.uid;
    delete updates.created_at;
    delete updates.staff_id;

    // Add updated timestamp
    updates.updated_at = admin.firestore.FieldValue.serverTimestamp();

    // Update in Firestore
    await db.collection('users').doc(uid).update(updates);

    // Fetch updated user
    const updatedDoc = await db.collection('users').doc(uid).get();
    const updatedUser = {
      uid: updatedDoc.id,
      ...updatedDoc.data(),
      created_at: updatedDoc.data().created_at?.toDate().toISOString(),
      updated_at: updatedDoc.data().updated_at?.toDate().toISOString(),
      last_active: updatedDoc.data().last_active?.toDate().toISOString()
    };

    res.json(successResponse(updatedUser, 'User updated successfully'));
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json(errorResponse('Failed to update user', error.message));
  }
};

// ============================================================================
// UPDATE USER STATUS
// ============================================================================

exports.updateUserStatus = async (req, res) => {
  try {
    const { uid } = req.params;
    const { status } = req.body;

    // Validate status
    if (!Object.values(USER_STATUS).includes(status)) {
      return res.status(400).json(errorResponse('Invalid status'));
    }

    await db.collection('users').doc(uid).update({
      status,
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    });

    // Optional: Send notification
    // const notificationService = require('../services/notificationService');
    // await notificationService.sendToUser(uid, 'system', `Your account status has been updated to: ${status}`);

    res.json(successResponse({ uid, status }, 'Status updated successfully'));
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json(errorResponse('Failed to update status', error.message));
  }
};

// ============================================================================
// DELETE USER
// ============================================================================

exports.deleteUser = async (req, res) => {
  try {
    const { uid } = req.params;

    // Delete from Firestore
    await db.collection('users').doc(uid).delete();

    // Try to delete from Firebase Auth (optional, may fail if user doesn't exist in Auth)
    try {
      await admin.auth().deleteUser(uid);
    } catch (authError) {
      console.warn('Auth deletion failed (user may not exist in Auth):', authError.message);
    }

    res.json(successResponse({ uid }, 'User deleted successfully'));
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json(errorResponse('Failed to delete user', error.message));
  }
};

// ============================================================================
// BULK OPERATIONS
// ============================================================================

exports.bulkUpdateStatus = async (req, res) => {
  try {
    const { userIds, status } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json(errorResponse('User IDs array is required'));
    }

    if (!Object.values(USER_STATUS).includes(status)) {
      return res.status(400).json(errorResponse('Invalid status'));
    }

    // Update all users
    const batch = db.batch();
    userIds.forEach(uid => {
      const userRef = db.collection('users').doc(uid);
      batch.update(userRef, {
        status,
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    await batch.commit();

    res.json(successResponse({ 
      updated: userIds.length,
      status 
    }, 'Bulk status update successful'));
  } catch (error) {
    console.error('Bulk update status error:', error);
    res.status(500).json(errorResponse('Failed to bulk update status', error.message));
  }
};

exports.bulkDelete = async (req, res) => {
  try {
    const { userIds } = req.body;

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return res.status(400).json(errorResponse('User IDs array is required'));
    }

    // Delete all users
    const batch = db.batch();
    userIds.forEach(uid => {
      const userRef = db.collection('users').doc(uid);
      batch.delete(userRef);
    });

    await batch.commit();

    // Try to delete from Auth (optional)
    const authDeletionPromises = userIds.map(uid => 
      admin.auth().deleteUser(uid).catch(err => {
        console.warn(`Failed to delete user ${uid} from Auth:`, err.message);
      })
    );
    await Promise.allSettled(authDeletionPromises);

    res.json(successResponse({ 
      deleted: userIds.length 
    }, 'Bulk delete successful'));
  } catch (error) {
    console.error('Bulk delete error:', error);
    res.status(500).json(errorResponse('Failed to bulk delete', error.message));
  }
};

// ============================================================================
// EXPORT USERS TO CSV
// ============================================================================

exports.exportUsers = async (req, res) => {
  try {
    const { role, status } = req.query;
    let query = db.collection('users');

    if (role) query = query.where('role', '==', role);
    if (status) query = query.where('status', '==', status);

    const snapshot = await query.get();
    const users = snapshot.docs.map(doc => ({
      uid: doc.id,
      ...doc.data()
    }));

    // Create CSV
    const headers = ['UID', 'First Name', 'Last Name', 'Email', 'Phone', 'Role', 'Status', 'Created At'];
    const csvRows = [headers.join(',')];

    users.forEach(user => {
      const row = [
        user.uid,
        user.first_name,
        user.last_name,
        user.email,
        user.phone || '',
        user.role,
        user.status,
        user.created_at?.toDate().toISOString() || ''
      ];
      csvRows.push(row.join(','));
    });

    const csv = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=users-${Date.now()}.csv`);
    res.send(csv);
  } catch (error) {
    console.error('Export users error:', error);
    res.status(500).json(errorResponse('Failed to export users', error.message));
  }
};

// ============================================================================
// GET USER STATISTICS
// ============================================================================

exports.getUserStats = async (req, res) => {
  try {
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => doc.data());

    const stats = {
      total: users.length,
      byRole: {
        admin: users.filter(u => u.role === USER_ROLES.ADMIN).length,
        staff: users.filter(u => u.role === USER_ROLES.FACILITY_STAFF).length,
        resident: users.filter(u => u.role === USER_ROLES.RESIDENT).length
      },
      byStatus: {
        active: users.filter(u => u.status === USER_STATUS.ACTIVE).length,
        pending: users.filter(u => u.status === USER_STATUS.PENDING).length,
        blocked: users.filter(u => u.status === USER_STATUS.BLOCKED).length,
        suspended: users.filter(u => u.status === USER_STATUS.SUSPENDED).length
      },
      byTier: {
        tier1: users.filter(u => u.staff_tier === 1).length,
        tier2: users.filter(u => u.staff_tier === 2).length,
        tier3: users.filter(u => u.staff_tier === 3).length,
        tier4: users.filter(u => u.staff_tier === 4).length
      }
    };

    res.json(successResponse(stats, 'User statistics fetched successfully'));
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json(errorResponse('Failed to fetch statistics', error.message));
  }
};


// ============================================================================
// PASSWORD RESET ENDPOINT
// ============================================================================

const emailService = require('../services/emailService');

// Send password reset email
exports.sendPasswordReset = async (req, res) => {
  try {
    const { uid } = req.params;

    // Get user
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const user = userDoc.data();

    // Generate password reset token (expires in 1 hour)
    const resetToken = admin.auth().createCustomToken(uid, {
      purpose: 'password-reset',
      expiresIn: 3600 // 1 hour
    });

    // Create reset link
    const resetLink = `${process.env.APP_URL || 'http://localhost:5173'}/reset-password?token=${await resetToken}`;

    // Send email
    const emailResult = await emailService.sendPasswordReset(
      user.email,
      user.first_name,
      resetLink
    );

    if (emailResult.success) {
      res.json(successResponse(
        { email: user.email },
        'Password reset email sent successfully'
      ));
    } else {
      res.status(500).json(errorResponse('Failed to send password reset email'));
    }
  } catch (error) {
    console.error('Password reset error:', error);
    res.status(500).json(errorResponse('Failed to send password reset email', error.message));
  }
};

exports.sendWelcomeEmail = async (req, res) => {
  try {
    const { uid } = req.params;
    const { tempPassword } = req.body;

    // Get user
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json(errorResponse('User not found'));
    }

    const user = userDoc.data();

    // Send welcome email
    const emailResult = await emailService.sendWelcomeEmail(user, tempPassword);

    if (emailResult.success) {
      res.json(successResponse(
        { email: user.email },
        'Welcome email sent successfully'
      ));
    } else {
      res.status(500).json(errorResponse('Failed to send welcome email'));
    }
  } catch (error) {
    console.error('Send welcome email error:', error);
    res.status(500).json(errorResponse('Failed to send welcome email', error.message));
  }
};