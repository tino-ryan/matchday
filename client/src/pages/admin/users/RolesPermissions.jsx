import React, { useState, useEffect } from 'react';
import { Shield, Users, Lock, Edit, Save, X, Plus, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import api from '@/services/api';
import { toast } from '@/components/common/ToastContainer';

// Permission categories
const PERMISSION_CATEGORIES = {
  'Booking Management': [
    { id: 'book_facilities', label: 'Book Facilities', description: 'Create facility bookings' },
    { id: 'cancel_own_bookings', label: 'Cancel Own Bookings', description: 'Cancel their own bookings' },
    { id: 'cancel_any_bookings', label: 'Cancel Any Bookings', description: 'Cancel bookings made by others' },
    { id: 'approve_bookings', label: 'Approve Bookings', description: 'Approve pending booking requests' },
    { id: 'view_all_bookings', label: 'View All Bookings', description: 'See all facility bookings' }
  ],
  'User Management': [
    { id: 'view_users', label: 'View Users', description: 'See user list and profiles' },
    { id: 'add_users', label: 'Add Users', description: 'Create new user accounts' },
    { id: 'edit_users', label: 'Edit Users', description: 'Modify user information' },
    { id: 'delete_users', label: 'Delete Users', description: 'Remove user accounts' },
    { id: 'manage_roles', label: 'Manage Roles', description: 'Assign and change user roles' },
    { id: 'block_users', label: 'Block/Suspend Users', description: 'Suspend or block user access' }
  ],
  'Facility Management': [
    { id: 'view_facilities', label: 'View Facilities', description: 'See facility information' },
    { id: 'manage_facilities', label: 'Manage Facilities', description: 'Add/edit/delete facilities' },
    { id: 'assign_staff', label: 'Assign Staff to Facilities', description: 'Assign staff to specific facilities' },
    { id: 'view_facility_analytics', label: 'View Facility Analytics', description: 'Access facility usage reports' }
  ],
  'Events & Announcements': [
    { id: 'view_events', label: 'View Events', description: 'See posted events' },
    { id: 'create_events', label: 'Create Events', description: 'Post new events' },
    { id: 'manage_events', label: 'Manage All Events', description: 'Edit/delete any event' },
    { id: 'send_announcements', label: 'Send Announcements', description: 'Broadcast announcements to users' }
  ],
  'Maintenance & Support': [
    { id: 'report_issues', label: 'Report Issues', description: 'Submit maintenance requests' },
    { id: 'view_maintenance', label: 'View Maintenance Requests', description: 'See all maintenance reports' },
    { id: 'manage_maintenance', label: 'Manage Maintenance', description: 'Update and resolve maintenance issues' }
  ],
  'Analytics & Reports': [
    { id: 'view_own_analytics', label: 'View Own Analytics', description: 'See personal usage statistics' },
    { id: 'view_facility_analytics', label: 'View Facility Analytics', description: 'Access facility-level reports' },
    { id: 'view_global_analytics', label: 'View Global Analytics', description: 'Access system-wide analytics' },
    { id: 'export_reports', label: 'Export Reports', description: 'Download data exports and reports' }
  ]
};

export default function RolesPermissionsPage() {
  const [roles, setRoles] = useState([]);
  const [selectedRole, setSelectedRole] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [originalPermissions, setOriginalPermissions] = useState([]);

  // Fetch roles on mount
  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/roles');
      if (response.data.status === 'success') {
        setRoles(response.data.data);
        toast.success('Roles loaded successfully');
      }
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionToggle = (permissionId) => {
    if (!editMode || !selectedRole) return;
    
    setSelectedRole(prev => {
      const hasPermission = prev.permissions.includes(permissionId);
      return {
        ...prev,
        permissions: hasPermission
          ? prev.permissions.filter(p => p !== permissionId)
          : [...prev.permissions, permissionId]
      };
    });
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    try {
      const response = await api.patch(
        `/roles/${selectedRole.id}/permissions`,
        { permissions: selectedRole.permissions }
      );

      if (response.data.status === 'success') {
        // Update roles list
        setRoles(roles.map(role => 
          role.id === selectedRole.id 
            ? { ...role, permissions: selectedRole.permissions }
            : role
        ));
        
        setEditMode(false);
        setOriginalPermissions(selectedRole.permissions);
        toast.success('Permissions updated successfully!');
      }
    } catch (error) {
      console.error('Failed to update permissions:', error);
      toast.error('Failed to update permissions');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    // Restore original permissions
    setSelectedRole(prev => ({
      ...prev,
      permissions: originalPermissions
    }));
  };

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setOriginalPermissions(role.permissions);
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading roles...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl md:text-4xl font-black text-gray-900">Roles & Permissions</h1>
        </div>
        <p className="text-gray-600">Manage user roles and their access permissions across the system</p>
      </div>

      {/* Alert Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-bold text-blue-900 mb-1">Permission Changes Take Effect Immediately</h3>
          <p className="text-sm text-blue-700">Any changes to role permissions will apply to all users with that role instantly. Exercise caution when modifying default roles.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Role List */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h2 className="font-bold text-lg">Roles</h2>
            </div>
            <div className="divide-y divide-gray-200">
              {roles.map(role => (
                <button
                  key={role.id}
                  onClick={() => handleSelectRole(role)}
                  className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                    selectedRole?.id === role.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 flex-1">
                      <span className="text-2xl">{role.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-gray-900 flex items-center gap-2">
                          {role.name}
                          {role.isDefault && (
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">Default</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2">{role.description}</p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {role.userCount || 0} users
                    </span>
                    <span 
                      className="text-xs font-semibold px-2 py-1 rounded"
                      style={{ 
                        backgroundColor: role.color + '20',
                        color: role.color 
                      }}
                    >
                      {role.permissions?.length || 0} permissions
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Permission Details */}
        <div className="lg:col-span-2">
          {selectedRole ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              {/* Role Header */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{selectedRole.icon}</span>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">{selectedRole.name}</h2>
                      <p className="text-gray-600">{selectedRole.description}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {editMode ? (
                      <>
                        <button
                          onClick={handleCancelEdit}
                          disabled={saving}
                          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
                        >
                          <X className="w-4 h-4" />
                          Cancel
                        </button>
                        <button
                          onClick={handleSaveChanges}
                          disabled={saving}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 flex items-center gap-2 disabled:opacity-50"
                        >
                          {saving ? (
                            <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                          ) : (
                            <><Save className="w-4 h-4" /> Save Changes</>
                          )}
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setEditMode(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 flex items-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        Edit Permissions
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600"><strong>{selectedRole.userCount || 0}</strong> users assigned</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600"><strong>{selectedRole.permissions?.length || 0}</strong> permissions granted</span>
                  </div>
                </div>
              </div>

              {/* Permissions List */}
              <div className="p-6">
                {Object.entries(PERMISSION_CATEGORIES).map(([category, permissions]) => (
                  <div key={category} className="mb-6 last:mb-0">
                    <h3 className="font-bold text-gray-900 mb-3 text-sm uppercase tracking-wide">{category}</h3>
                    <div className="space-y-2">
                      {permissions.map(permission => {
                        const hasPermission = selectedRole.permissions?.includes(permission.id);
                        return (
                          <div
                            key={permission.id}
                            className={`flex items-start justify-between p-3 rounded-lg border transition-all ${
                              hasPermission
                                ? 'bg-green-50 border-green-200'
                                : 'bg-gray-50 border-gray-200'
                            } ${editMode ? 'cursor-pointer hover:shadow-sm' : ''}`}
                            onClick={() => editMode && handlePermissionToggle(permission.id)}
                          >
                            <div className="flex-1">
                              <div className="font-semibold text-sm text-gray-900">{permission.label}</div>
                              <div className="text-xs text-gray-600 mt-0.5">{permission.description}</div>
                            </div>
                            <div className="ml-4 flex-shrink-0">
                              {hasPermission ? (
                                <CheckCircle className="w-5 h-5 text-green-600" />
                              ) : (
                                <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Select a Role</h3>
              <p className="text-gray-600">Choose a role from the list to view and manage its permissions</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}