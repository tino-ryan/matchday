// client/src/pages/admin/users/ResidentManagement.jsx
import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import UserStats from '@/components/users/UserStats';
import UserFilters from '@/components/users/UserFilters';
import UserTable from '@/components/users/UserTable';
import NavigationTabs from '@/components/users/NavigationTabs';
import { useUsers } from '@/hooks/useUsers';

export default function ResidentManagement() {
  const navigate = useNavigate();
  
  // Use custom hook filtered for residents only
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
  } = useUsers({ 
    role: 'resident',
    autoLoad: true 
  });

  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Calculate resident-specific stats
  const residentStats = useMemo(() => {
    const newThisMonth = users.filter(u => {
      if (!u.created_at?.seconds) return false;
      const createdDate = new Date(u.created_at.seconds * 1000);
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      return createdDate >= monthAgo;
    }).length;

    return [
      { label: 'Total', value: stats.total, color: '#3B82F6', icon: '👥' },
      { label: 'Active', value: stats.active, color: '#16A34A', icon: '✅' },
      { label: 'Pending', value: stats.pending, color: '#FACC15', icon: '⏳' },
      { label: 'New', value: newThisMonth, color: '#FB923C', icon: '🆕' }
    ];
  }, [stats, users]);

  // Membership filter options
  const membershipOptions = [
    { value: 'all', label: 'All Members' },
    { value: 'premium', label: 'Premium' },
    { value: 'standard', label: 'Standard' }
  ];

  // Handle approve resident
  const handleApproveResident = async (user) => {
    setActionLoading(true);
    const result = await updateUserStatus(user.uid, 'active');
    
    if (result.success) {
      setSuccessMessage(`${user.first_name} ${user.last_name} approved successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
    }
    
    setActionLoading(false);
  };

  const handleDeleteResident = async (user) => {
    if (!window.confirm(`Remove ${user.first_name} ${user.last_name} from residents?`)) {
      return;
    }

    setActionLoading(true);
    const result = await deleteUser(user.uid);
    
    if (result.success) {
      setSuccessMessage('Resident removed successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
    
    setActionLoading(false);
  };

  // Additional columns for resident-specific data
  const additionalColumns = {
    unit: (user) => (
      <span className="text-sm font-mono text-blue-700 font-semibold">
        {user.unit_number || 'N/A'}
      </span>
    ),
    membership: (user) => (
      <span className={`px-2.5 py-1 rounded-full text-xs font-bold border inline-block ${
        user.membership_type === 'premium' 
          ? 'bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-700 border-amber-300' 
          : 'bg-gray-100 text-gray-700 border-gray-300'
      }`}>
        {user.membership_type === 'premium' && '⭐ '}
        {user.membership_type || 'Standard'}
      </span>
    ),
    bookings: (user) => (
      <span className="text-sm font-semibold text-gray-700">
        {user.bookings_count || 0} bookings
      </span>
    ),
    quickAction: (user) => (
      user.status === 'pending' ? (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleApproveResident(user);
          }}
          disabled={actionLoading}
          className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition-all text-xs font-semibold shadow-sm disabled:opacity-50"
        >
          <CheckCircle className="w-3 h-3" />
          Approve
        </button>
      ) : null
    )
  };

  return (
    <div className="p-4 md:p-8">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-slide-in-right z-50">
          <CheckCircle className="w-5 h-5" />
          {successMessage}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div className="flex-1">
            <div className="font-bold text-red-900">Error Loading Residents</div>
            <div className="text-sm text-red-700">{error}</div>
          </div>
          <button 
            onClick={clearError}
            className="text-red-600 hover:text-red-800 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Header with inline stats */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6 md:mb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2 tracking-tight" style={{ fontFamily: 'MyFont, sans-serif' }}>
            Resident Management
          </h1>
          <p className="text-sm md:text-base text-gray-600 font-medium">
            Manage community residents and memberships
          </p>
        </div>

        <UserStats stats={residentStats} />
      </div>

      {/* Pending Approvals Alert */}
      {stats.pending > 0 && (
        <div className="bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200 rounded-xl p-4 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-white font-bold animate-pulse">
              {stats.pending}
            </div>
            <div>
              <div className="font-bold text-yellow-900">Pending Approvals</div>
              <div className="text-sm text-yellow-700">
                {stats.pending} resident{stats.pending !== 1 ? 's' : ''} waiting for approval
              </div>
            </div>
          </div>
          <button 
            onClick={() => setStatusFilter('pending')}
            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-all font-semibold text-sm"
          >
            Review Now
          </button>
        </div>
      )}

      <NavigationTabs />

      {/* Filters */}
      <UserFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterRole={roleFilter}
        onRoleChange={setRoleFilter}
        filterStatus={statusFilter}
        onStatusChange={setStatusFilter}
        onAddUser={() => navigate('/admin/users/add-resident')}
        onExport={exportToCSV}
        roleOptions={membershipOptions}
        addButtonText="Add Resident"
        addButtonColor="green"
        loading={actionLoading}
      />

      {/* Loading State */}
      {loading && users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Loading residents...</p>
        </div>
      ) : users.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
          <div className="text-6xl mb-4">🏠</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Residents Found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Get started by adding your first resident'}
          </p>
          {!searchQuery && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/admin/users/add-resident')}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all font-semibold"
            >
              Add First Resident
            </button>
          )}
        </div>
      ) : (
        /* Residents Table */
        <UserTable 
          users={users}
          columns={['user', 'unit', 'email', 'membership', 'bookings', 'status', 'lastActive', 'quickAction', 'actions']}
          additionalColumns={additionalColumns}
          onEdit={(user) => navigate(`/admin/users/profile/${user.uid}`)}
          onDelete={handleDeleteResident}
          loading={actionLoading}
        />
      )}

      {/* Refresh Button */}
      {!loading && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={refresh}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-all font-medium"
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>
      )}
    </div>
  );
}