// ============================================================================
// ROLES & PERMISSIONS CONTROLLER
// server/controllers/roleController.js
// ============================================================================

const { db, admin } = require('../config/firebase');
const { successResponse, errorResponse } = require('../utils/responseFormatter');

// Default roles configuration
const DEFAULT_ROLES = {
  resident: {
    id: 'resident',
    name: 'Resident',
    description: 'End-users who book facilities and participate in events',
    color: '#16A34A',
    icon: '🏠',
    isDefault: true,
    permissions: [
      'book_facilities',
      'cancel_own_bookings',
      'view_events',
      'report_issues',
      'view_own_analytics',
      'view_facilities'
    ]
  },
  'staff-tier-1': {
    id: 'staff-tier-1',
    name: 'Staff - Tier 1',
    description: 'General staff with basic facility access',
    color: '#64748B',
    icon: '👤',
    isDefault: true,
    permissions: [
      'book_facilities',
      'cancel_own_bookings',
      'view_users',
      'view_facilities',
      'view_events',
      'report_issues',
      'view_maintenance'
    ]
  },
  'staff-tier-2': {
    id: 'staff-tier-2',
    name: 'Staff - Tier 2',
    description: 'Deputy staff with approval authority for assigned facilities',
    color: '#3B82F6',
    icon: '⭐',
    isDefault: true,
    permissions: [
      'book_facilities',
      'cancel_own_bookings',
      'approve_bookings',
      'view_all_bookings',
      'view_users',
      'view_facilities',
      'view_events',
      'create_events',
      'view_maintenance',
      'manage_maintenance',
      'view_facility_analytics'
    ]
  },
  'staff-tier-3': {
    id: 'staff-tier-3',
    name: 'Staff - Tier 3',
    description: 'Facility Head with full facility management',
    color: '#7C3AED',
    icon: '👑',
    isDefault: true,
    permissions: [
      'book_facilities',
      'cancel_own_bookings',
      'cancel_any_bookings',
      'approve_bookings',
      'view_all_bookings',
      'view_users',
      'edit_users',
      'add_users',
      'view_facilities',
      'manage_facilities',
      'assign_staff',
      'view_events',
      'create_events',
      'manage_events',
      'view_maintenance',
      'manage_maintenance',
      'view_facility_analytics',
      'export_reports'
    ]
  },
  admin: {
    id: 'admin',
    name: 'Admin (GM)',
    description: 'General Manager with full system access',
    color: '#DC2626',
    icon: '🛡️',
    isDefault: true,
    permissions: [
      'book_facilities',
      'cancel_own_bookings',
      'cancel_any_bookings',
      'approve_bookings',
      'view_all_bookings',
      'view_users',
      'add_users',
      'edit_users',
      'delete_users',
      'manage_roles',
      'block_users',
      'view_facilities',
      'manage_facilities',
      'assign_staff',
      'view_facility_analytics',
      'view_events',
      'create_events',
      'manage_events',
      'send_announcements',
      'report_issues',
      'view_maintenance',
      'manage_maintenance',
      'view_own_analytics',
      'view_facility_analytics',
      'view_global_analytics',
      'export_reports'
    ]
  }
};

// ============================================================================
// GET ALL ROLES
// ============================================================================

exports.getAllRoles = async (req, res) => {
  try {
    // Get roles from Firestore or use defaults
    const rolesSnapshot = await db.collection('roles').get();
    
    let roles = [];
    
    if (rolesSnapshot.empty) {
      // If no roles in database, return defaults
      roles = Object.values(DEFAULT_ROLES);
    } else {
      roles = rolesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    }

    // Get user counts for each role
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => doc.data());

    // Calculate user counts
    const rolesWithCounts = roles.map(role => {
      let userCount = 0;
      
      if (role.id === 'resident') {
        userCount = users.filter(u => u.role === 'resident').length;
      } else if (role.id === 'admin') {
        userCount = users.filter(u => u.role === 'admin').length;
      } else if (role.id.startsWith('staff-tier-')) {
        const tier = parseInt(role.id.split('-')[2]);
        userCount = users.filter(u => u.staff_tier === tier).length;
      }

      return {
        ...role,
        userCount
      };
    });

    res.json(successResponse(rolesWithCounts, 'Roles fetched successfully'));
  } catch (error) {
    console.error('Get roles error:', error);
    res.status(500).json(errorResponse('Failed to fetch roles', error.message));
  }
};

// ============================================================================
// GET ROLE BY ID
// ============================================================================

exports.getRoleById = async (req, res) => {
  try {
    const { roleId } = req.params;

    // Try to get from database first
    const roleDoc = await db.collection('roles').doc(roleId).get();

    let role;
    if (roleDoc.exists) {
      role = { id: roleDoc.id, ...roleDoc.data() };
    } else if (DEFAULT_ROLES[roleId]) {
      // Fallback to default role
      role = DEFAULT_ROLES[roleId];
    } else {
      return res.status(404).json(errorResponse('Role not found'));
    }

    // Get user count
    const usersSnapshot = await db.collection('users').get();
    const users = usersSnapshot.docs.map(doc => doc.data());

    let userCount = 0;
    if (role.id === 'resident') {
      userCount = users.filter(u => u.role === 'resident').length;
    } else if (role.id === 'admin') {
      userCount = users.filter(u => u.role === 'admin').length;
    } else if (role.id.startsWith('staff-tier-')) {
      const tier = parseInt(role.id.split('-')[2]);
      userCount = users.filter(u => u.staff_tier === tier).length;
    }

    role.userCount = userCount;

    res.json(successResponse(role, 'Role fetched successfully'));
  } catch (error) {
    console.error('Get role error:', error);
    res.status(500).json(errorResponse('Failed to fetch role', error.message));
  }
};

// ============================================================================
// UPDATE ROLE PERMISSIONS
// ============================================================================

exports.updateRolePermissions = async (req, res) => {
  try {
    const { roleId } = req.params;
    const { permissions } = req.body;

    if (!Array.isArray(permissions)) {
      return res.status(400).json(errorResponse('Permissions must be an array'));
    }

    // Get or create role
    const roleRef = db.collection('roles').doc(roleId);
    const roleDoc = await roleRef.get();

    let roleData;
    if (roleDoc.exists) {
      roleData = roleDoc.data();
    } else if (DEFAULT_ROLES[roleId]) {
      roleData = DEFAULT_ROLES[roleId];
    } else {
      return res.status(404).json(errorResponse('Role not found'));
    }

    // Update permissions
    roleData.permissions = permissions;
    roleData.updated_at = admin.firestore.FieldValue.serverTimestamp();

    await roleRef.set(roleData, { merge: true });

    res.json(successResponse(
      { id: roleId, permissions },
      'Role permissions updated successfully'
    ));
  } catch (error) {
    console.error('Update role permissions error:', error);
    res.status(500).json(errorResponse('Failed to update permissions', error.message));
  }
};

// ============================================================================
// CREATE CUSTOM ROLE
// ============================================================================

exports.createRole = async (req, res) => {
  try {
    const { name, description, color, icon, permissions } = req.body;

    if (!name || !description) {
      return res.status(400).json(errorResponse('Name and description are required'));
    }

    // Generate ID from name
    const roleId = name.toLowerCase().replace(/\s+/g, '-');

    // Check if role already exists
    const roleDoc = await db.collection('roles').doc(roleId).get();
    if (roleDoc.exists) {
      return res.status(400).json(errorResponse('Role already exists'));
    }

    const roleData = {
      id: roleId,
      name,
      description,
      color: color || '#3B82F6',
      icon: icon || '👤',
      isDefault: false,
      permissions: permissions || [],
      created_at: admin.firestore.FieldValue.serverTimestamp(),
      updated_at: admin.firestore.FieldValue.serverTimestamp()
    };

    await db.collection('roles').doc(roleId).set(roleData);

    res.status(201).json(successResponse(roleData, 'Role created successfully'));
  } catch (error) {
    console.error('Create role error:', error);
    res.status(500).json(errorResponse('Failed to create role', error.message));
  }
};

// ============================================================================
// DELETE CUSTOM ROLE
// ============================================================================

exports.deleteRole = async (req, res) => {
  try {
    const { roleId } = req.params;

    // Cannot delete default roles
    if (DEFAULT_ROLES[roleId]) {
      return res.status(400).json(errorResponse('Cannot delete default roles'));
    }

    // Check if any users have this role
    const usersWithRole = await db.collection('users')
      .where('role', '==', roleId)
      .get();

    if (!usersWithRole.empty) {
      return res.status(400).json(
        errorResponse(`Cannot delete role - ${usersWithRole.size} users are assigned to it`)
      );
    }

    await db.collection('roles').doc(roleId).delete();

    res.json(successResponse({ id: roleId }, 'Role deleted successfully'));
  } catch (error) {
    console.error('Delete role error:', error);
    res.status(500).json(errorResponse('Failed to delete role', error.message));
  }
};

// ============================================================================
// INITIALIZE DEFAULT ROLES
// ============================================================================

exports.initializeDefaultRoles = async (req, res) => {
  try {
    const batch = db.batch();

    Object.entries(DEFAULT_ROLES).forEach(([roleId, roleData]) => {
      const roleRef = db.collection('roles').doc(roleId);
      batch.set(roleRef, {
        ...roleData,
        created_at: admin.firestore.FieldValue.serverTimestamp(),
        updated_at: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    });

    await batch.commit();

    res.json(successResponse(
      { count: Object.keys(DEFAULT_ROLES).length },
      'Default roles initialized successfully'
    ));
  } catch (error) {
    console.error('Initialize roles error:', error);
    res.status(500).json(errorResponse('Failed to initialize roles', error.message));
  }
};