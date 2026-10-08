// client/src/pages/admin/users/StaffManagement.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import UserStats from '@/components/users/UserStats';
import UserFilters from '@/components/users/UserFilters';
import UserTable from '@/components/users/UserTable';
import NavigationTabs from '@/components/users/NavigationTabs';
import { useUsers } from '@/hooks/useUsers';

// Availability Badge Component
const AvailabilityBadge = ({ availability }) => {
  const config = {
    online: { color: 'bg-green-100 text-green-700 border-green-300', label: 'Online', icon: '🟢' },
    offline: { color: 'bg-gray-100 text-gray-700 border-gray-300', label: 'Offline', icon: '⚫' },
    busy: { color: 'bg-yellow-100 text-yellow-700 border-yellow-300', label: 'Busy', icon: '🟡' },
    away: { color: 'bg-orange-100 text-orange-700 border-orange-300', label: 'Away', icon: '🟠' }
  };
  
  const { color, label, icon } = config[availability] || config.offline;
  
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${color}`}>
      <span>{icon}</span>
      {label}
    </span>
  );
};

// Tier Badge Component
const TierBadge = ({ tier }) => {
  const config = {
    1: { color: 'bg-gray-100 text-gray-700 border-gray-300', label: 'Tier 1' },
    2: { color: 'bg-blue-100 text-blue-700 border-blue-300', label: 'Tier 2' },
    3: { color: 'bg-purple-100 text-purple-700 border-purple-300', label: 'Tier 3' },
    4: { color: 'bg-red-100 text-red-700 border-red-300', label: 'GM' }
  };
  
  const { color, label } = config[tier] || config[1];
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${color}`}>
      {label}
    </span>
  );
};

// Facility Chips Component
const FacilityChips = ({ facilities }) => {
  if (!facilities || facilities.length === 0) {
    return <span className="text-sm text-gray-400">None assigned</span>;
  }

  if (facilities.includes('all')) {
    return (
      <span className="inline-flex items-center px-2 py-1 rounded bg-blue-600 text-white text-xs font-bold">
        All Facilities
      </span>
    );
  }
  
  return (
    <div className="flex flex-wrap gap-1">
      {facilities.slice(0, 2).map((facility, idx) => (
        <span 
          key={idx} 
          className="inline-flex items-center px-2 py-1 rounded bg-blue-100 text-blue-700 text-xs font-medium border border-blue-200"
        >
          {facility}
        </span>
      ))}
      {facilities.length > 2 && (
        <span className="inline-flex items-center px-2 py-1 rounded bg-gray-100 text-gray-600 text-xs font-medium">
          +{facilities.length - 2} more
        </span>
      )}
    </div>
  );
};

export default function StaffManagement() {
  const navigate = useNavigate();
  
  // Use custom hook filtered for staff only (admin + facility-staff)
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
    role: 'facility-staff,admin',
    autoLoad: true 
  });

  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Calculate staff-specific stats
  const staffStats = [
    { label: 'Total Staff', value: stats.total, color: '#3B82F6', icon: '👥' },
    { 
      label: 'Online Now', 
      value: users.filter(u => u.availability === 'online').length, 
      color: '#16A34A', 
      icon: '🟢' 
    },
    { label: 'Active Today', value: stats.active, color: '#7C3AED', icon: '✅' },
    { 
      label: 'Coaches', 
      value: users.filter(u => u.position?.toLowerCase().includes('coach')).length, 
      color: '#DC2626', 
      icon: '🏆' 
    }
  ];

  // Tier filter options
  const tierOptions = [
    { value: 'all', label: 'All Tiers' },
    { value: '1', label: 'Tier 1' },
    { value: '2', label: 'Tier 2' },
    { value: '3', label: 'Tier 3' },
    { value: '4', label: 'GM (Tier 4)' }
  ];

  // Filter users by tier if selected
  const filteredByTier = roleFilter !== 'all' 
    ? users.filter(u => u.staff_tier === parseInt(roleFilter))
    : users;

  const handleDeleteStaff = async (user) => {
    if (!window.confirm(`Remove ${user.first_name} ${user.last_name} from staff?`)) {
      return;
    }

    setActionLoading(true);
    const result = await deleteUser(user.uid);
    
    if (result.success) {
      setSuccessMessage('Staff member removed successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
    
    setActionLoading(false);
  };

  // Additional columns for staff-specific data
  const additionalColumns = {
    staffId: (user) => (
      <span className="text-sm font-mono text-blue-700 font-semibold">
        {user.staff_id || 'N/A'}
      </span>
    ),
    position: (user) => (
      <span className="text-sm text-gray-900 font-semibold">
        {user.position || user.staff_type || 'Staff'}
      </span>
    ),
    availability: (user) => <AvailabilityBadge availability={user.availability || 'offline'} />,
    tier: (user) => <TierBadge tier={user.staff_tier || 1} />,
    workingHours: (user) => (
      <span className="text-sm text-gray-700 font-medium">
        {user.working_hours?.start && user.working_hours?.end
          ? `${user.working_hours.start} - ${user.working_hours.end}`
          : 'Not set'}
      </span>
    ),
    facilities: (user) => <FacilityChips facilities={user.assigned_facilities} />,
    hireDate: (user) => (
      <span className="text-sm text-gray-600">
        {user.hire_date 
          ? new Date(user.hire_date?.seconds ? user.hire_date.seconds * 1000 : user.hire_date).toLocaleDateString()
          : 'N/A'}
      </span>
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
            <div className="font-bold text-red-900">Error Loading Staff</div>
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
            Staff Management
          </h1>
          <p className="text-sm md:text-base text-gray-600 font-medium">
            Manage administrators and facility staff
          </p>
        </div>

        <UserStats stats={staffStats} />
      </div>

      <NavigationTabs />

      {/* Custom Filters for Staff */}
      <UserFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        filterRole={roleFilter}
        onRoleChange={setRoleFilter}
        filterStatus={statusFilter}
        onStatusChange={setStatusFilter}
        onAddUser={() => navigate('/admin/users/add-staff')}
        onExport={exportToCSV}
        roleOptions={tierOptions}
        addButtonText="Add Staff Member"
        addButtonColor="blue"
        loading={actionLoading}
      />

      {/* Loading State */}
      {loading && users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
          <p className="text-gray-600 font-medium">Loading staff...</p>
        </div>
      ) : filteredByTier.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border-2 border-gray-200 p-12 text-center">
          <div className="text-6xl mb-4">👔</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No Staff Members Found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery || roleFilter !== 'all' || statusFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'Get started by adding your first staff member'}
          </p>
          {!searchQuery && roleFilter === 'all' && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/admin/users/add-staff')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all font-semibold"
            >
              Add First Staff Member
            </button>
          )}
        </div>
      ) : (
        /* Staff Table */
        <UserTable 
          users={filteredByTier}
          columns={['user', 'staffId', 'position', 'availability', 'tier', 'workingHours', 'facilities', 'status', 'actions']}
          additionalColumns={additionalColumns}
          onEdit={(user) => navigate(`/admin/users/profile/${user.uid}`)}
          onDelete={handleDeleteStaff}
          onRowClick={(user) => navigate(`/admin/users/profile/${user.uid}`)}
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