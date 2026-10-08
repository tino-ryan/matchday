// ============================================================================
// COMPLETE USER SERVICE - Matches Your Backend Response Format
// client/src/services/userService.js
// ============================================================================

import api, { getErrorMessage } from './api';

// ============================================================================
// RESPONSE HANDLER - Handles Your Backend Format
// ============================================================================

/**
 * Your backend returns:
 * {
 *   status: 'success' | 'error',
 *   statusCode: 200 | 400 | 500,
 *   message: 'Success message',
 *   data: [...] or {...},
 *   errors: null or {...}
 * }
 */
const handleResponse = async (apiCall) => {
  try {
    const response = await apiCall();
    
    console.log('📦 Raw API response:', response.data);
    
    // Your backend format
    if (response.data?.status === 'success') {
      return {
        success: true,
        data: response.data.data, // Extract the data property
        message: response.data.message || 'Success',
        error: null
      };
    }
    
    // Handle error response from backend
    if (response.data?.status === 'error') {
      return {
        success: false,
        data: null,
        message: response.data.message || 'Operation failed',
        error: response.data.message || 'Error occurred'
      };
    }
    
    // Fallback for unexpected format
    console.warn('⚠️ Unexpected response format:', response.data);
    return {
      success: true,
      data: response.data,
      message: 'Success',
      error: null
    };
  } catch (error) {
    console.error('❌ API call failed:', error);
    
    const errorMessage = getErrorMessage(error);
    
    return {
      success: false,
      data: null,
      message: errorMessage,
      error: errorMessage
    };
  }
};

// ============================================================================
// USER CRUD OPERATIONS
// ============================================================================

/**
 * Get all users with optional filters
 * GET /api/users?role=admin&status=active
 */
export const getAllUsers = async (params = {}) => {
  console.log('📞 getAllUsers called with params:', params);
  
  return handleResponse(async () => {
    const response = await api.get('/users', { params });
    console.log('✅ getAllUsers response:', response.data);
    return response;
  });
};

/**
 * Get staff users (admin + facility-staff combined)
 */
export const getStaffUsers = async () => {
  console.log('📞 getStaffUsers called');
  
  try {
    // Fetch both admin and facility-staff users
    const [adminsResponse, staffResponse] = await Promise.all([
      api.get('/users', { params: { role: 'admin' } }),
      api.get('/users', { params: { role: 'facility-staff' } })
    ]);
    
    console.log('📦 Admins response:', adminsResponse.data);
    console.log('📦 Staff response:', staffResponse.data);
    
    // Extract data arrays from your backend format
    const admins = adminsResponse.data?.data || [];
    const staff = staffResponse.data?.data || [];
    
    // Ensure they are arrays
    if (!Array.isArray(admins)) {
      console.error('❌ Admins is not an array:', admins);
    }
    if (!Array.isArray(staff)) {
      console.error('❌ Staff is not an array:', staff);
    }
    
    const combined = [...(Array.isArray(admins) ? admins : []), ...(Array.isArray(staff) ? staff : [])];
    
    console.log('✅ Combined staff users:', combined.length, 'users');
    
    return {
      success: true,
      data: combined,
      message: 'Staff users fetched successfully',
      error: null
    };
  } catch (error) {
    console.error('❌ getStaffUsers failed:', error);
    return {
      success: false,
      data: [],
      message: getErrorMessage(error),
      error: getErrorMessage(error)
    };
  }
};

/**
 * Get resident users only
 */
export const getResidentUsers = async () => {
  console.log('📞 getResidentUsers called');
  
  return handleResponse(async () => {
    const response = await api.get('/users', { params: { role: 'resident' } });
    console.log('✅ getResidentUsers response:', response.data);
    return response;
  });
};

/**
 * Get user by ID
 * GET /api/users/:uid
 */
export const getUserById = async (uid) => {
  console.log('📞 getUserById called with uid:', uid);
  
  if (!uid) {
    return {
      success: false,
      data: null,
      message: 'User ID is required',
      error: 'User ID is required'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.get(`/users/${uid}`);
    console.log('✅ getUserById response:', response.data);
    return response;
  });
};

/**
 * Create new user
 * POST /api/users
 */
export const createUser = async (userData) => {
  console.log('📞 createUser called with data:', userData);
  
  if (!userData || !userData.uid) {
    return {
      success: false,
      data: null,
      message: 'User data and UID are required',
      error: 'Invalid user data'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.post('/users', userData);
    console.log('✅ createUser response:', response.data);
    return response;
  });
};

/**
 * Update user
 * PATCH /api/users/:uid
 */
export const updateUser = async (uid, updates) => {
  console.log('📞 updateUser called:', uid, updates);
  
  if (!uid) {
    return {
      success: false,
      data: null,
      message: 'User ID is required',
      error: 'User ID is required'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.patch(`/users/${uid}`, updates);
    console.log('✅ updateUser response:', response.data);
    return response;
  });
};

/**
 * Update user status
 * PATCH /api/users/:uid/status
 */
export const updateUserStatus = async (uid, status) => {
  console.log('📞 updateUserStatus called:', uid, status);
  
  if (!uid || !status) {
    return {
      success: false,
      data: null,
      message: 'User ID and status are required',
      error: 'Invalid parameters'
    };
  }
  
  const validStatuses = ['active', 'pending', 'blocked', 'suspended'];
  if (!validStatuses.includes(status)) {
    return {
      success: false,
      data: null,
      message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`,
      error: 'Invalid status'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.patch(`/users/${uid}/status`, { status });
    console.log('✅ updateUserStatus response:', response.data);
    return response;
  });
};

/**
 * Delete user
 * DELETE /api/users/:uid
 */
export const deleteUser = async (uid) => {
  console.log('📞 deleteUser called with uid:', uid);
  
  if (!uid) {
    return {
      success: false,
      data: null,
      message: 'User ID is required',
      error: 'User ID is required'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.delete(`/users/${uid}`);
    console.log('✅ deleteUser response:', response.data);
    return response;
  });
};

// ============================================================================
// BULK OPERATIONS (if your backend supports them)
// ============================================================================

/**
 * Bulk update user status
 * POST /api/users/bulk/status
 */
export const bulkUpdateStatus = async (userIds, status) => {
  console.log('📞 bulkUpdateStatus called:', userIds.length, 'users');
  
  if (!Array.isArray(userIds) || userIds.length === 0) {
    return {
      success: false,
      data: null,
      message: 'User IDs array is required',
      error: 'Invalid parameters'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.post('/users/bulk/status', { userIds, status });
    console.log('✅ bulkUpdateStatus response:', response.data);
    return response;
  });
};

/**
 * Bulk delete users
 * POST /api/users/bulk/delete
 */
export const bulkDeleteUsers = async (userIds) => {
  console.log('📞 bulkDeleteUsers called:', userIds.length, 'users');
  
  if (!Array.isArray(userIds) || userIds.length === 0) {
    return {
      success: false,
      data: null,
      message: 'User IDs array is required',
      error: 'Invalid parameters'
    };
  }
  
  return handleResponse(async () => {
    const response = await api.post('/users/bulk/delete', { userIds });
    console.log('✅ bulkDeleteUsers response:', response.data);
    return response;
  });
};

// ============================================================================
// EXPORT OPERATIONS
// ============================================================================

/**
 * Export users to CSV
 * GET /api/users/export?role=admin&status=active
 */
export const exportUsers = async (params = {}) => {
  console.log('📞 exportUsers called with params:', params);
  
  try {
    const response = await api.get('/users/export', {
      params,
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `users-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
    
    console.log('✅ exportUsers completed');
    
    return {
      success: true,
      data: null,
      message: 'Export successful',
      error: null
    };
  } catch (error) {
    console.error('❌ exportUsers failed:', error);
    
    return {
      success: false,
      data: null,
      message: getErrorMessage(error),
      error: getErrorMessage(error)
    };
  }
};

// ============================================================================
// STATISTICS (if your backend supports it)
// ============================================================================

/**
 * Get user statistics
 * GET /api/users/stats
 */
export const getUserStats = async () => {
  console.log('📞 getUserStats called');
  
  return handleResponse(async () => {
    const response = await api.get('/users/stats');
    console.log('✅ getUserStats response:', response.data);
    return response;
  });
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Validate user data before sending to API
 */
export const validateUserData = (userData) => {
  const errors = [];
  
  if (!userData.first_name || userData.first_name.trim() === '') {
    errors.push('First name is required');
  }
  
  if (!userData.last_name || userData.last_name.trim() === '') {
    errors.push('Last name is required');
  }
  
  if (!userData.email || !userData.email.includes('@')) {
    errors.push('Valid email is required');
  }
  
  if (!userData.role || !['admin', 'facility-staff', 'resident'].includes(userData.role)) {
    errors.push('Valid role is required');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  getAllUsers,
  getStaffUsers,
  getResidentUsers,
  getUserById,
  createUser,
  updateUser,
  updateUserStatus,
  deleteUser,
  bulkUpdateStatus,
  bulkDeleteUsers,
  exportUsers,
  getUserStats,
  validateUserData
};