// ============================================================================
// FIXED useUsers HOOK - Ensures Data is Always Array
// client/src/hooks/useUsers.js
// ============================================================================

import { useState, useEffect, useCallback } from 'react';
import * as userService from '../services/userService';
import { useAuth } from '@/context/AuthContext';

export const useUsers = (options = {}) => {
  const { 
    role = null, 
    initialStatus = 'all',
    autoLoad = true 
  } = options;

  const { isAuthenticated, loading: authLoading } = useAuth();

  console.log('🎣 useUsers hook initialized:', { 
    role, 
    autoLoad, 
    isAuthenticated, 
    authLoading 
  });

  // State
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [roleFilter, setRoleFilter] = useState('all');
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    blocked: 0,
    suspended: 0,
    byRole: {
      admin: 0,
      staff: 0,
      resident: 0
    }
  });

  // ============================================================================
  // FETCH USERS - WITH ARRAY SAFETY
  // ============================================================================

  const fetchUsers = useCallback(async () => {
    console.log('📞 fetchUsers called:', { isAuthenticated, authLoading, role });
    
    // Don't fetch if not authenticated
    if (!isAuthenticated) {
      console.log('⚠️ Not authenticated, skipping fetch');
      return;
    }

    console.log('🚀 Starting fetch...');
    setLoading(true);
    setError(null);

    try {
      let result;
      
      // Handle 'staff' role specially (combines admin + facility-staff)
      if (role === 'staff') {
        console.log('👥 Fetching staff users (admin + facility-staff)...');
        result = await userService.getStaffUsers();
      } else if (role === 'resident') {
        console.log('🏠 Fetching resident users...');
        result = await userService.getResidentUsers();
      } else {
        console.log('👤 Fetching users with role filter:', role);
        result = await userService.getAllUsers({ role });
      }

      console.log('📦 API Result:', result);

      // CRITICAL: Ensure data is always an array
      if (result.success) {
        const userData = result.data;
        
        // Validate that data is an array
        if (Array.isArray(userData)) {
          console.log('✅ Users fetched successfully:', userData.length, 'users');
          setUsers(userData);
          calculateStats(userData);
        } else {
          console.error('❌ Expected array but got:', typeof userData, userData);
          setError('Invalid data format received from server');
          setUsers([]);
          calculateStats([]);
        }
      } else {
        console.error('❌ Fetch failed:', result.error);
        setError(result.error || 'Failed to fetch users');
        setUsers([]);
        calculateStats([]);
      }
    } catch (err) {
      console.error('💥 fetchUsers EXCEPTION:', err);
      console.error('Error stack:', err.stack);
      setError(err.message || 'An unexpected error occurred');
      setUsers([]);
      calculateStats([]);
    } finally {
      console.log('🏁 fetchUsers complete');
      setLoading(false);
    }
  }, [role, isAuthenticated, authLoading]);

  // Auto-load on mount when auth is ready
  useEffect(() => {
    console.log('🎬 useUsers useEffect triggered:', { 
      autoLoad, 
      authLoading, 
      isAuthenticated 
    });
    
    if (autoLoad && !authLoading && isAuthenticated) {
      console.log('✅ Conditions met, calling fetchUsers');
      fetchUsers();
    } else {
      console.log('⏸️ Skipping fetchUsers:', { 
        autoLoad, 
        authLoading, 
        isAuthenticated 
      });
    }
  }, [autoLoad, authLoading, isAuthenticated, fetchUsers]);

  // ============================================================================
  // FILTERING & SEARCH - WITH ARRAY SAFETY
  // ============================================================================

  useEffect(() => {
    console.log('🔍 Filtering users:', { 
      totalUsers: users.length, 
      searchQuery, 
      statusFilter, 
      roleFilter 
    });
    
    // Ensure users is an array before filtering
    if (!Array.isArray(users)) {
      console.error('❌ users is not an array:', typeof users);
      setFilteredUsers([]);
      return;
    }
    
    let result = [...users];

    // Search filter
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(user => {
        // Safely check each field
        const firstName = (user.first_name || '').toLowerCase();
        const lastName = (user.last_name || '').toLowerCase();
        const email = (user.email || '').toLowerCase();
        const unitNumber = (user.unit_number || '').toLowerCase();
        const staffId = (user.staff_id || '').toLowerCase();
        const position = (user.position || '').toLowerCase();
        const phone = (user.phone || '');
        
        return firstName.includes(query) ||
               lastName.includes(query) ||
               email.includes(query) ||
               unitNumber.includes(query) ||
               staffId.includes(query) ||
               position.includes(query) ||
               phone.includes(query);
      });
    }

    // Status filter
    if (statusFilter && statusFilter !== 'all') {
      result = result.filter(user => user.status === statusFilter);
    }

    // Role filter (for tier filtering in staff view)
    if (roleFilter && roleFilter !== 'all') {
      // If filtering by tier number
      if (!isNaN(roleFilter)) {
        result = result.filter(user => user.staff_tier === parseInt(roleFilter));
      } else {
        // If filtering by role name
        result = result.filter(user => user.role === roleFilter);
      }
    }

    console.log('✅ Filtered result:', result.length, 'users');
    setFilteredUsers(result);
  }, [users, searchQuery, statusFilter, roleFilter]);

  // ============================================================================
  // STATS CALCULATION - WITH ARRAY SAFETY
  // ============================================================================

  const calculateStats = useCallback((userList) => {
    console.log('📊 Calculating stats for', userList?.length || 0, 'users');
    
    // Ensure userList is an array
    if (!Array.isArray(userList)) {
      console.warn('⚠️ calculateStats received non-array:', typeof userList);
      userList = [];
    }
    
    setStats({
      total: userList.length,
      active: userList.filter(u => u.status === 'active').length,
      pending: userList.filter(u => u.status === 'pending').length,
      blocked: userList.filter(u => u.status === 'blocked').length,
      suspended: userList.filter(u => u.status === 'suspended').length,
      byRole: {
        admin: userList.filter(u => u.role === 'admin').length,
        staff: userList.filter(u => u.role === 'facility-staff').length,
        resident: userList.filter(u => u.role === 'resident').length
      }
    });
  }, []);

  // ============================================================================
  // CRUD OPERATIONS - WITH VALIDATION
  // ============================================================================

  const createUser = async (userData) => {
    console.log('➕ Creating user:', userData);
    
    // Validate data
    const validation = userService.validateUserData(userData);
    if (!validation.isValid) {
      const errorMsg = validation.errors.join(', ');
      console.error('❌ Validation failed:', errorMsg);
      return {
        success: false,
        data: null,
        error: errorMsg
      };
    }
    
    setLoading(true);
    const result = await userService.createUser(userData);
    
    if (result.success) {
      console.log('✅ User created, refreshing list');
      await fetchUsers();
    } else {
      console.error('❌ Create user failed:', result.error);
      setError(result.error);
    }
    
    setLoading(false);
    return result;
  };

  const updateUser = async (uid, updates) => {
    console.log('✏️ Updating user:', uid, updates);
    
    if (!uid) {
      return {
        success: false,
        error: 'User ID is required'
      };
    }
    
    const result = await userService.updateUser(uid, updates);
    
    if (result.success) {
      console.log('✅ User updated, applying optimistic update');
      setUsers(prev => {
        if (!Array.isArray(prev)) return prev;
        return prev.map(u => 
          u.uid === uid ? { ...u, ...updates } : u
        );
      });
    } else {
      console.error('❌ Update user failed:', result.error);
      setError(result.error);
    }
    
    return result;
  };

  const updateUserStatus = async (uid, status) => {
    console.log('🔄 Updating user status:', uid, status);
    
    if (!uid || !status) {
      return {
        success: false,
        error: 'User ID and status are required'
      };
    }
    
    const result = await userService.updateUserStatus(uid, status);
    
    if (result.success) {
      console.log('✅ Status updated');
      setUsers(prev => {
        if (!Array.isArray(prev)) return prev;
        const updated = prev.map(u => 
          u.uid === uid ? { ...u, status } : u
        );
        calculateStats(updated);
        return updated;
      });
    } else {
      console.error('❌ Update status failed:', result.error);
      setError(result.error);
    }
    
    return result;
  };

  const deleteUser = async (uid) => {
    console.log('🗑️ Deleting user:', uid);
    
    if (!uid) {
      return {
        success: false,
        error: 'User ID is required'
      };
    }
    
    const result = await userService.deleteUser(uid);
    
    if (result.success) {
      console.log('✅ User deleted');
      setUsers(prev => {
        if (!Array.isArray(prev)) return prev;
        const updated = prev.filter(u => u.uid !== uid);
        calculateStats(updated);
        return updated;
      });
    } else {
      console.error('❌ Delete user failed:', result.error);
      setError(result.error);
    }
    
    return result;
  };

  // ============================================================================
  // BULK OPERATIONS
  // ============================================================================

  const bulkUpdateStatus = async (userIds, status) => {
    console.log('🔄 Bulk updating status:', userIds?.length || 0, 'users');
    
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return {
        success: false,
        error: 'User IDs array is required'
      };
    }
    
    setLoading(true);
    const result = await userService.bulkUpdateStatus(userIds, status);
    
    if (result.success) {
      console.log('✅ Bulk update complete, refreshing');
      await fetchUsers();
    } else {
      console.error('❌ Bulk update failed:', result.error);
      setError(result.error);
    }
    
    setLoading(false);
    return result;
  };

  const bulkDelete = async (userIds) => {
    console.log('🗑️ Bulk deleting:', userIds?.length || 0, 'users');
    
    if (!Array.isArray(userIds) || userIds.length === 0) {
      return {
        success: false,
        error: 'User IDs array is required'
      };
    }
    
    setLoading(true);
    const result = await userService.bulkDeleteUsers(userIds);
    
    if (result.success) {
      console.log('✅ Bulk delete complete, refreshing');
      await fetchUsers();
    } else {
      console.error('❌ Bulk delete failed:', result.error);
      setError(result.error);
    }
    
    setLoading(false);
    return result;
  };

  // ============================================================================
  // EXPORT
  // ============================================================================

  const exportToCSV = async () => {
    console.log('📥 Exporting to CSV');
    
    const params = {
      role: role || (roleFilter !== 'all' ? roleFilter : null),
      status: statusFilter !== 'all' ? statusFilter : null,
      search: searchQuery
    };
    
    return await userService.exportUsers(params);
  };

  console.log('🎣 useUsers hook returning:', {
    usersCount: Array.isArray(filteredUsers) ? filteredUsers.length : 0,
    loading,
    error,
    stats
  });

  // ============================================================================
  // RETURN - ENSURE ARRAYS
  // ============================================================================

  return {
    // Data - ALWAYS ARRAYS
    users: Array.isArray(filteredUsers) ? filteredUsers : [],
    allUsers: Array.isArray(users) ? users : [],
    stats,
    
    // Loading states
    loading: loading || authLoading,
    error,
    
    // Filters
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    roleFilter,
    setRoleFilter,
    
    // Actions
    refresh: fetchUsers,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser,
    bulkUpdateStatus,
    bulkDelete,
    exportToCSV,
    
    // Helpers
    clearError: () => setError(null)
  };
};