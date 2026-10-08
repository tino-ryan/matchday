// ============================================================================
// UPDATED USER MANAGEMENT HUB - With Toast Notifications
// client/src/pages/admin/users/UserManagementHub.jsx
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import UserStats from '@/components/users/UserStats';
import UserFilters from '@/components/users/UserFilters';
import UserTable from '@/components/users/UserTable';
import NavigationTabs from '@/components/users/NavigationTabs';
import { useUsers } from '@/hooks/useUsers';
import { toast } from '@/components/common/ToastContainer';

export default function UserManagementHub() {
  const navigate = useNavigate();
  
  // Use custom hook for user management
  const {
    users,
    stats,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    updateUserStatus,
    deleteUser,
    exportToCSV,
    refresh,
    clearError
  } = useUsers({ autoLoad: true });

  // Local UI state
  const [actionLoading, setActionLoading] = useState(false);

  // Show error toast when error changes
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Format stats for UserStats component
  const formattedStats = [
    { label: 'Total', value: stats.total, color: '#3B82F6', icon: '👥' },
    { label: 'Active', value: stats.active, color: '#16A34A', icon: '✅' },
    { label: 'Pending', value: stats.pending, color: '#FACC15', icon: '⏳' },
    { label: 'Blocked', value: stats.blocked, color: '#DC2626', icon: '🚫' }
  ];

  // Handle block user (recommended over delete)
  const handleBlockUser = async (user) => {
    if (!window.confirm(`Block ${user.first_name} ${user.last_name}? They won't be able to access the system.`)) {
      return;
    }

    setActionLoading(true);
    toast.info('Blocking user...');
    
    const result = await updateUserStatus(user.uid, 'blocked');
    
    if (result.success) {
      toast.success(`${user.first_name} ${user.last_name} has been blocked`);
    } else {
      toast.error(result.error);
    }
    
    setActionLoading(false);
  };

  // Handle delete user
  const handleDeleteUser = async (user) => {
    if (!window.confirm(`⚠️ PERMANENTLY DELETE ${user.first_name} ${user.last_name}?\n\nThis action cannot be undone. All user data will be lost.\n\nConsider blocking instead to preserve data.`)) {
      return;
    }

    // Double confirmation for safety
    if (!window.confirm('Are you absolutely sure? This cannot be reversed.')) {
      return;
    }

    setActionLoading(true);
    toast.info('Deleting user...');
    
    const result = await deleteUser(user.uid);
    
    if (result.success) {
      toast.success('User deleted successfully');
    } else {
      toast.error(result.error);
    }
    
    setActionLoading(false);
  };

  // Handle status change
  const handleStatusChange = async (user, newStatus) => {
    setActionLoading(true);
    toast.info(`Changing status to ${newStatus}...`);
    
    const result = await updateUserStatus(user.uid, newStatus);
    
    if (result.success) {
      toast.success(`Status changed to ${newStatus}`);
    } else {
      toast.error(result.error);
    }
    
    setActionLoading(false);
  };

  // Handle export
  const handleExport = async () => {
    setActionLoading(true);
    toast.info('Exporting users...');
    
    const result = await exportToCSV();
    
    if (result.success) {
      toast.success('Users exported successfully');
    } else {
      toast.error(result.error);
    }
    
    setActionLoading(false);
  };

  // Handle refresh
  const handleRefresh = async () => {
    clearError();
    toast.info('Refreshing user list...');
    await refresh();
    toast.success('User list updated');
  };

  return (
    <div className="p-4 md:p-8">
      {/* Persistent Error Banner (for critical errors that need attention) */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold text-red-900">Unable to Load Users</div>
            <div className="text-sm text-red-700 mt-1">{error}</div>
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleRefresh}
                className="text-sm text-red-600 hover:text-red-800 font-semibold underline flex items-center gap-1"
                disabled={loading}
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
                Try Again
              </button>
              <button 
                onClick={clearError}
                className="text-sm text-red-600 hover:text-red-800 font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header with inline stats */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2 tracking-tight">
            User Management
          </h1>
          <p className="text-sm md:text-base text-gray-600 font-medium">
            Manage all users, staff, and residents
          </p>
        </div>

        <UserStats stats={formattedStats} />
      </div>

      <NavigationTabs />

      {/* Filters */}
      <UserFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterRole={roleFilter}
        onRoleChange={setRoleFilter}
        filterStatus={statusFilter}
        onStatusChange={setStatusFilter}
        onAddUser={() => navigate('/admin/users/add')}
        onExport={handleExport}
        loading={actionLoading}
      />

      {/* Loading State */}
      {loading && users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white rounded-xl border border-gray-200">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Loading users...</p>
          <p className="text-sm text-gray-500 mt-2">This may take a moment</p>
        </div>
      ) : users.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Users Found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your filters or search query'
              : 'Get started by adding your first user'}
          </p>
          {!searchQuery && roleFilter === 'all' && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/admin/users/add')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold"
            >
              Add First User
            </button>
          )}
        </div>
      ) : (
        /* Users Table */
        <UserTable 
          users={users}
          onDelete={handleDeleteUser}
          onBlock={handleBlockUser}
          showActions={true}
        />
      )}

      {/* Refresh Button */}
      {!loading && users.length > 0 && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all font-medium flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      )}

      {/* Debug Info (remove in production) */}
      {import.meta.env.DEV && (
        <div className="mt-8 p-4 bg-gray-100 rounded-lg text-xs font-mono">
          <div className="font-bold mb-2">Debug Info:</div>
          <div>Total users: {users.length}</div>
          <div>Loading: {loading ? 'Yes' : 'No'}</div>
          <div>Error: {error || 'None'}</div>
          <div>Filters: role={roleFilter}, status={statusFilter}</div>
          <div>Search: {searchQuery || 'None'}</div>
        </div>
      )}
    </div>
  );
}