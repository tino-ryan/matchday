// ============================================================================
// USER PROFILE PAGE - Connected to API
// client/src/pages/admin/users/UserProfile.jsx
// ============================================================================

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, Users, Shield, Activity, Key, Mail, Phone, MapPin,
  Clock, Edit, Save, X, Calendar, Briefcase, Building, Hash, CheckCircle, Loader2
} from 'lucide-react';
import * as userService from '@/services/userService';
import { toast } from '@/components/common/ToastContainer';

// Badge Components (same as before - keeping them for brevity)
const TierBadge = ({ tier }) => {
  const config = {
    1: { color: 'bg-gray-100 text-gray-700 border-gray-300', label: 'Tier 1', icon: '🥉' },
    2: { color: 'bg-blue-100 text-blue-700 border-blue-300', label: 'Tier 2', icon: '🥈' },
    3: { color: 'bg-purple-100 text-purple-700 border-purple-300', label: 'Tier 3', icon: '🥇' },
    4: { color: 'bg-red-100 text-red-700 border-red-300', label: 'GM', icon: '👑' }
  };
  const { color, label, icon } = config[tier] || config[1];
  return (
    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${color}`}>
      <span>{icon}</span> {label}
    </span>
  );
};

const StatusBadge = ({ status }) => {
  const config = {
    active: { color: 'bg-green-100 text-green-700 border-green-300', label: 'Active', icon: '✅' },
    pending: { color: 'bg-yellow-100 text-yellow-700 border-yellow-300', label: 'Pending', icon: '⏳' },
    suspended: { color: 'bg-orange-100 text-orange-700 border-orange-300', label: 'Suspended', icon: '⚠️' },
    blocked: { color: 'bg-red-100 text-red-700 border-red-300', label: 'Blocked', icon: '🚫' }
  };
  const { color, label, icon} = config[status] || config.active;
  return <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${color}`}><span>{icon}</span> {label}</span>;
};

const RoleBadge = ({ role }) => {
  const config = {
    admin: { color: 'bg-red-100 text-red-700 border-red-300', label: 'Admin', icon: '🛡️' },
    'facility-staff': { color: 'bg-blue-100 text-blue-700 border-blue-300', label: 'Staff', icon: '👔' },
    resident: { color: 'bg-green-100 text-green-700 border-green-300', label: 'Resident', icon: '🏠' }
  };
  const { color, label, icon } = config[role] || config.resident;
  return <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${color}`}><span>{icon}</span> {label}</span>;
};

const InfoCard = ({ icon: Icon, label, value, editable, isEditing, onChange, type = 'text' }) => (
  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
    <div className="flex items-center gap-2 text-gray-600 mb-1">
      <Icon className="w-4 h-4" />
      <span className="text-xs font-semibold uppercase tracking-wide">{label}</span>
    </div>
    {isEditing && editable ? (
      <input
        type={type}
        value={value || ''}
        onChange={onChange}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
      />
    ) : (
      <p className="text-gray-900 font-semibold">{value || 'Not provided'}</p>
    )}
  </div>
);

export default function UserProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const { uid } = useParams();
  
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isEditing, setIsEditing] = useState(location.state?.editMode || false);
  const [formData, setFormData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch user data
  useEffect(() => {
    const fetchUser = async () => {
      setLoading(true);
      const result = await userService.getUserById(uid);
      
      if (result.success) {
        setUser(result.data);
        setFormData(result.data);
        toast.success('User profile loaded');
      } else {
        toast.error(result.error);
      }
      
      setLoading(false);
    };

    if (uid) {
      fetchUser();
    }
  }, [uid]);

  const isStaff = user?.role === 'admin' || user?.role === 'facility-staff';

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Users },
    { id: 'activity', label: 'Activity Log', icon: Activity },
    { id: 'security', label: 'Security', icon: Key }
  ];

  const handleSave = async () => {
    setSaving(true);
    
    // Prepare updates (remove fields that shouldn't be updated)
    const updates = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      position: formData.position,
      department: formData.department
    };

    const result = await userService.updateUser(uid, updates);
    
    if (result.success) {
      setUser(result.data);
      setFormData(result.data);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } else {
      toast.error(result.error);
    }
    
    setSaving(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData(user);
  };

  const updateField = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };
  const handlePasswordReset = async () => {
    if (!window.confirm(`Send password reset email to ${user.email}?`)) {
      return;
    }

    try {
      const response = await api.post(`/users/${uid}/password-reset`);
      if (response.data.status === 'success') {
        toast.success('Password reset email sent!');
      }
    } catch (error) {
      console.error('Password reset failed:', error);
      toast.error('Failed to send password reset email');
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!window.confirm(`Change account status to ${newStatus}?`)) {
      return;
    }

    try {
      const response = await api.patch(`/users/${uid}/status`, { status: newStatus });
      if (response.data.status === 'success') {
        setUser({ ...user, status: newStatus });
        setFormData({ ...formData, status: newStatus });
        toast.success(`Account status changed to ${newStatus}`);
      }
    } catch (error) {
      console.error('Status change failed:', error);
      toast.error('Failed to change account status');
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(`⚠️ PERMANENTLY DELETE ${user.first_name} ${user.last_name}?\n\nThis action cannot be undone. All user data will be lost.\n\nType 'DELETE' to confirm.`)) {
      return;
    }

    const confirmation = prompt('Type DELETE to confirm:');
    if (confirmation !== 'DELETE') {
      toast.error('Deletion cancelled');
      return;
    }

    try {
      const response = await api.delete(`/users/${uid}`);
      if (response.data.status === 'success') {
        toast.success('User account deleted');
        navigate('/admin/users/staff');
      }
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete account');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading user profile...</p>
        </div>
      </div>
    );
  }

  if (!user || !formData) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600 font-semibold mb-4">User not found</p>
        <button 
          onClick={() => navigate('/admin/users/staff')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Back to Users
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        {/* Header Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8 mb-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center gap-6">
            {/* Avatar */}
            <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-black text-4xl border-4 border-blue-200 shadow-lg">
              {user.first_name[0]}{user.last_name[0]}
            </div>
            
            {/* Info */}
            <div className="flex-1 min-w-0">
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-3">
                {user.first_name} {user.last_name}
              </h1>
              
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <RoleBadge role={user.role} />
                {user.staff_tier && <TierBadge tier={user.staff_tier} />}
                <StatusBadge status={user.status} />
              </div>
              
              {/* Quick Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span className="truncate">{user.email}</span>
                </div>
                {user.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{user.phone}</span>
                  </div>
                )}
                {user.position && (
                  <div className="flex items-center gap-2 text-blue-700 font-semibold">
                    <Briefcase className="w-4 h-4" />
                    <span>{user.position}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Action Button */}
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <button
                    onClick={handleCancel}
                    disabled={saving}
                    className="px-5 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-all flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold flex items-center gap-2 transition-all shadow-sm disabled:opacity-50"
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
                  onClick={() => setIsEditing(true)}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold flex items-center gap-2 transition-all shadow-sm"
                >
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-gray-300 bg-white rounded-t-xl px-6 overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-4 font-bold whitespace-nowrap transition-all border-b-3 ${
                  isActive 
                    ? 'text-blue-600 border-blue-600 bg-blue-50' 
                    : 'text-gray-500 border-transparent hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-5 h-5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-b-xl border border-gray-200 shadow-sm">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="p-6 md:p-8">
              
              {/* Personal Information */}
              <div className="mb-8">
                <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <InfoCard icon={Users} label="First Name" value={formData.first_name} editable isEditing={isEditing} onChange={(e) => updateField('first_name', e.target.value)} />
                  <InfoCard icon={Users} label="Last Name" value={formData.last_name} editable isEditing={isEditing} onChange={(e) => updateField('last_name', e.target.value)} />
                  <InfoCard icon={Mail} label="Email" value={formData.email} editable isEditing={isEditing} type="email" onChange={(e) => updateField('email', e.target.value)} />
                  <InfoCard icon={Phone} label="Phone" value={formData.phone} editable isEditing={isEditing} type="tel" onChange={(e) => updateField('phone', e.target.value)} />
                  <InfoCard icon={MapPin} label="Address" value={formData.address} editable isEditing={isEditing} onChange={(e) => updateField('address', e.target.value)} />
                  <InfoCard icon={Calendar} label="Date Joined" value={formData.created_at ? new Date(formData.created_at).toLocaleDateString() : 'N/A'} editable={false} isEditing={false} />
                </div>
              </div>

              {/* Staff-Specific Information */}
              {isStaff && (
                <div className="mb-8 pt-8 border-t border-gray-200">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-blue-600" />
                    Work Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {user.staff_id && <InfoCard icon={Hash} label="Staff ID" value={user.staff_id} editable={false} isEditing={false} />}
                    <InfoCard icon={Briefcase} label="Position" value={formData.position} editable isEditing={isEditing} onChange={(e) => updateField('position', e.target.value)} />
                    <InfoCard icon={Building} label="Department" value={formData.department} editable isEditing={isEditing} onChange={(e) => updateField('department', e.target.value)} />
                    <InfoCard icon={Calendar} label="Hire Date" value={user.hire_date ? new Date(user.hire_date).toLocaleDateString() : 'N/A'} editable={false} isEditing={false} />
                    <InfoCard icon={Clock} label="Working Hours" value={user.working_hours ? `${user.working_hours.start} - ${user.working_hours.end}` : 'Not set'} editable={false} isEditing={false} />
                  </div>

                  {/* Working Days */}
                  {user.work_days && user.work_days.length > 0 && (
                    <div className="mt-6">
                      <label className="block text-sm font-bold text-gray-700 mb-3">Working Days</label>
                      <div className="flex flex-wrap gap-2">
                        {user.work_days.map((day, idx) => (
                          <span key={idx} className="px-4 py-2 rounded-lg bg-blue-100 text-blue-700 text-sm font-bold border border-blue-200">{day}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Assigned Facilities */}
                  {user.assigned_facilities && user.assigned_facilities.length > 0 && (
                    <div className="mt-6">
                      <label className="block text-sm font-bold text-gray-700 mb-3">Assigned Facilities</label>
                      {user.assigned_facilities.includes('all') ? (
                        <span className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold">All Facilities</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {user.assigned_facilities.map((facility, idx) => (
                            <span key={idx} className="px-4 py-2 rounded-lg bg-blue-100 text-blue-700 text-sm font-bold border border-blue-200">{facility}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Resident-Specific Info */}
              {user.role === 'resident' && (
                <div className="mb-8 pt-8 border-t border-gray-200">
                  <h3 className="text-xl font-black text-gray-900 mb-4 flex items-center gap-2">
                    <Building className="w-5 h-5 text-blue-600" />
                    Residence Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {user.unit_number && <InfoCard icon={Building} label="Unit Number" value={user.unit_number} editable={false} isEditing={false} />}
                    {user.membership_type && <InfoCard icon={CheckCircle} label="Membership Type" value={user.membership_type} editable={false} isEditing={false} />}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ACTIVITY LOG TAB - Placeholder */}
          {activeTab === 'activity' && (
            <div className="p-6 md:p-8">
              <h3 className="text-xl font-black text-gray-900 mb-6">Recent Activity</h3>
              <p className="text-gray-600">Activity log feature coming soon...</p>
            </div>
          )}

          {/* SECURITY TAB - Placeholder */}
          {activeTab === 'security' && (
            <div className="p-6 md:p-8">
              <h3 className="text-xl font-black text-gray-900 mb-6">Security Settings</h3>
              <div className="space-y-6">
                
                {/* Password Management */}
                <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-blue-900 text-lg">Password</p>
                      <p className="text-sm text-blue-700 mt-1">
                        Last changed: {user.last_password_change ? new Date(user.last_password_change).toLocaleDateString() : 'Never'}
                      </p>
                    </div>
                    <button 
                      onClick={handlePasswordReset}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold transition-all shadow-sm"
                    >
                      Send Reset Email
                    </button>
                  </div>
                  <p className="text-xs text-blue-700">
                    A password reset link will be sent to {user.email}
                  </p>
                </div>

                {/* Account Status */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                  <p className="font-bold text-gray-900 text-lg mb-4">Account Status</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['active', 'pending', 'suspended', 'blocked'].map(status => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(status)}
                        className={`px-4 py-3 rounded-lg font-bold text-sm border-2 transition-all ${
                          user.status === status
                            ? status === 'active' ? 'bg-green-100 border-green-500 text-green-700' :
                              status === 'pending' ? 'bg-yellow-100 border-yellow-500 text-yellow-700' :
                              status === 'suspended' ? 'bg-orange-100 border-orange-500 text-orange-700' :
                              'bg-red-100 border-red-500 text-red-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        {status === 'active' && '✅'}
                        {status === 'pending' && '⏳'}
                        {status === 'suspended' && '⚠️'}
                        {status === 'blocked' && '🚫'}
                        {' '}{status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Logins - Placeholder */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                  <p className="font-bold text-gray-900 text-lg mb-4">Recent Login History</p>
                  <div className="space-y-3">
                    {[
                      { device: 'Chrome on Windows 11', ip: '197.189.xxx.xxx', time: new Date(Date.now() - 2 * 60 * 60 * 1000).toLocaleString(), location: 'Johannesburg, SA' },
                      { device: 'Safari on iPhone 14', ip: '197.189.xxx.yyy', time: new Date(Date.now() - 24 * 60 * 60 * 1000).toLocaleString(), location: 'Sandton, SA' },
                      { device: 'Chrome on MacBook', ip: '197.189.xxx.zzz', time: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toLocaleString(), location: 'Pretoria, SA' }
                    ].map((login, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
                        <div>
                          <p className="font-semibold text-gray-900">{login.device}</p>
                          <p className="text-sm text-gray-600 mt-1">{login.ip} • {login.location}</p>
                        </div>
                        <p className="text-sm text-gray-500 font-medium">{login.time}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-4">
                    * Login history feature coming soon - showing placeholder data
                  </p>
                </div>

                {/* Account Actions */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-6">
                  <p className="font-bold text-gray-900 text-lg mb-4">Account Actions</p>
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        if (window.confirm('Force logout this user from all devices?')) {
                          toast.info('Force logout feature coming soon');
                        }
                      }}
                      className="w-full px-5 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold transition-all text-left"
                    >
                      🚪 Force Logout from All Devices
                    </button>
                    <button
                      onClick={() => {
                        if (window.confirm('Require password change on next login?')) {
                          toast.info('Force password change feature coming soon');
                        }
                      }}
                      className="w-full px-5 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-all text-left"
                    >
                      🔑 Require Password Change
                    </button>
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="bg-gradient-to-r from-red-50 to-red-100 border-2 border-red-300 rounded-xl p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <Shield className="w-6 h-6 text-red-600" />
                    <p className="font-black text-red-900 text-lg">Danger Zone</p>
                  </div>
                  <p className="text-sm text-red-700 mb-4">
                    Permanently delete this user account and all associated data. This action cannot be undone.
                  </p>
                  <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4 mb-4">
                    <p className="text-sm font-semibold text-yellow-900 mb-2">⚠️ Before deleting:</p>
                    <ul className="text-xs text-yellow-800 space-y-1">
                      <li>• Consider blocking the account instead (reversible)</li>
                      <li>• All bookings and history will be lost</li>
                      <li>• This action cannot be undone</li>
                      <li>• User will not be able to access the system</li>
                    </ul>
                  </div>
                  <button 
                    onClick={handleDeleteAccount}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-bold transition-all shadow-sm flex items-center gap-2"
                  >
                    <Shield className="w-4 h-4" />
                    Delete Account Permanently
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}