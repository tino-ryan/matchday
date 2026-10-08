// server/middleware/roleCheck.js
const { USER_ROLES, USER_STATUS, STAFF_TIERS } = require('../config/constants');

/**
 * Middleware to check if user has required role
 * Must be used after verifyToken middleware
 */
function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required' 
      });
    }
    
    const userRole = req.user.role;
    
    if (!userRole) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'User role not found' 
      });
    }
    
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}` 
      });
    }
    
    next();
  };
}

/**
 * Check if user is an admin
 */
function requireAdmin(req, res, next) {
  return requireRole([USER_ROLES.ADMIN])(req, res, next);
}

/**
 * Check if user is staff (admin or facility-staff)
 */
function requireStaff(req, res, next) {
  return requireRole([USER_ROLES.ADMIN, USER_ROLES.FACILITY_STAFF])(req, res, next);
}

/**
 * Check if user account is active
 */
function requireActiveAccount(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Authentication required' 
    });
  }
  
  if (req.user.status !== USER_STATUS.ACTIVE) {
    return res.status(403).json({ 
      error: 'Account not active',
      message: `Your account status is: ${req.user.status}. Please contact an administrator.` 
    });
  }
  
  next();
}

/**
 * Check if staff has required tier level
 */
function requireStaffTier(minTier) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        error: 'Unauthorized',
        message: 'Authentication required' 
      });
    }
    
    // Admins bypass tier checks
    if (req.user.role === USER_ROLES.ADMIN) {
      return next();
    }
    
    // Check if user is staff
    if (req.user.role !== USER_ROLES.FACILITY_STAFF) {
      return res.status(403).json({ 
        error: 'Forbidden',
        message: 'Staff access required' 
      });
    }
    
    const userTier = req.user.staff_tier;
    
    if (!userTier || userTier < minTier) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        message: `Required staff tier: ${minTier} or higher` 
      });
    }
    
    next();
  };
}

/**
 * Check if staff can access a specific facility
 */
function requireFacilityAccess(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Authentication required' 
    });
  }
  
  // Admins and GMs can access all facilities
  if (req.user.role === USER_ROLES.ADMIN || req.user.staff_tier === STAFF_TIERS.GENERAL_MANAGER) {
    return next();
  }
  
  // Check if staff is assigned to the facility
  const facilityId = req.params.facilityId || req.body.facility_id || req.query.facilityId;
  
  if (!facilityId) {
    return res.status(400).json({ 
      error: 'Bad Request',
      message: 'Facility ID required' 
    });
  }
  
  const assignedFacilities = req.user.assigned_facilities || [];
  
  if (!assignedFacilities.includes(facilityId)) {
    return res.status(403).json({ 
      error: 'Forbidden',
      message: 'You do not have access to this facility' 
    });
  }
  
  next();
}

/**
 * Check if user can modify another user's data
 */
function canModifyUser(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ 
      error: 'Unauthorized',
      message: 'Authentication required' 
    });
  }
  
  const targetUid = req.params.uid || req.body.uid;
  
  // Users can always modify their own data
  if (req.user.uid === targetUid) {
    return next();
  }
  
  // Admins can modify anyone
  if (req.user.role === USER_ROLES.ADMIN) {
    return next();
  }
  
  return res.status(403).json({ 
    error: 'Forbidden',
    message: 'You can only modify your own account' 
  });
}

module.exports = {
  requireRole,
  requireAdmin,
  requireStaff,
  requireActiveAccount,
  requireStaffTier,
  requireFacilityAccess,
  canModifyUser
};