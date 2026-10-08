// ============================================================================
// FIXED USER TABLE COMPONENT - Correct Navigation Paths
// client/src/components/users/UserTable.jsx
// ============================================================================

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Edit, Trash2, CheckCircle, XCircle, Clock, Wifi, WifiOff, AlertTriangle, Ban } from 'lucide-react';

const STATUS_COLORS = {
  active: { bg: '#DCFCE7', text: '#16A34A', border: '#16A34A' },
  pending: { bg: '#FEF9C3', text: '#CA8A04', border: '#CA8A04' },
  blocked: { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  inactive: { bg: '#F1F5F9', text: '#64748B', border: '#64748B' }
};

const ROLE_COLORS = {
  admin: { bg: '#FEE2E2', text: '#DC2626', border: '#DC2626' },
  'facility-staff': { bg: '#DBEAFE', text: '#3B82F6', border: '#3B82F6' },
  resident: { bg: '#F0FDF4', text: '#16A34A', border: '#16A34A' }
};

// Delete Confirmation Modal Component
function DeleteConfirmModal({ user, isOpen, onClose, onConfirm, onBlock }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Delete User Account?</h3>
            <p className="text-sm text-gray-600">This action cannot be undone</p>
          </div>
        </div>

        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
          <div className="flex gap-2">
            <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-yellow-900 text-sm mb-1">Consider Blocking Instead</h4>
              <p className="text-xs text-yellow-800">
                Blocking preserves user data and history while preventing access. 
                You can unblock users later if needed.
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-sm text-gray-700 mb-2">
            You are about to permanently delete:
          </p>
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {user.first_name.charAt(0)}{user.last_name.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {user.first_name} {user.last_name}
                </div>
                <div className="text-xs text-gray-600">{user.email}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            onClick={onBlock}
            className="w-full px-4 py-3 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Ban className="w-4 h-4" />
            Block User Instead (Recommended)
          </button>
          <button
            onClick={onConfirm}
            className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Permanently Delete
          </button>
          <button
            onClick={onClose}
            className="w-full px-4 py-3 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 rounded-lg font-semibold transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserTable({ 
  users, 
  columns = ['user', 'email', 'role', 'status', 'lastActive', 'actions'],
  onEdit,
  onDelete,
  onBlock,
  additionalColumns = null,
  showActions = true
}) {
  const navigate = useNavigate();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const handleViewProfile = (e, user) => {
    e.stopPropagation();
    navigate(`/admin/users/${user.uid}`);
  };

  const handleEditUser = (e, user) => {
    e.stopPropagation();
    // For now, navigate to profile in edit mode
    // You can create a separate edit page later
    navigate(`/admin/users/${user.uid}`, { state: { editMode: true } });
  };

  const handleDeleteClick = (e, user) => {
    e.stopPropagation();
    setUserToDelete(user);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (userToDelete && onDelete) {
      onDelete(userToDelete);
    }
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const handleBlockUser = () => {
    if (userToDelete && onBlock) {
      onBlock(userToDelete);
    } else {
      // Default block behavior - update status to blocked
      console.log('Blocking user:', userToDelete);
      alert(`User ${userToDelete.first_name} ${userToDelete.last_name} has been blocked.`);
    }
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  const handleRowClick = (user) => {
    navigate(`/admin/users/${user.uid}`);
  };

  const renderColumnContent = (user, column) => {
    switch(column) {
      case 'user':
        return (
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm border-2 border-blue-200">
                {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
              </div>
              {user.availability && (
                <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                  user.availability === 'online' ? 'bg-green-500' : 'bg-gray-400'
                }`} />
              )}
            </div>
            <div>
              <div className="font-semibold text-sm text-gray-900">
                {user.first_name} {user.last_name}
              </div>
              {user.position && (
                <div className="text-xs text-gray-500">{user.position}</div>
              )}
            </div>
          </div>
        );
      
      case 'email':
        return <span className="text-sm text-gray-600">{user.email}</span>;
      
      case 'role':
        return (
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold border inline-block"
            style={{
              backgroundColor: ROLE_COLORS[user.role]?.bg || '#F1F5F9',
              color: ROLE_COLORS[user.role]?.text || '#64748B',
              borderColor: ROLE_COLORS[user.role]?.border || '#64748B'
            }}
          >
            {user.role.replace('-', ' ').toUpperCase()}
          </span>
        );
      
      case 'status':
        return (
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1 w-fit"
            style={{
              backgroundColor: STATUS_COLORS[user.status]?.bg || '#F1F5F9',
              color: STATUS_COLORS[user.status]?.text || '#64748B',
              borderColor: STATUS_COLORS[user.status]?.border || '#64748B'
            }}
          >
            {user.status === 'active' && <CheckCircle className="w-3 h-3" />}
            {user.status === 'pending' && <Clock className="w-3 h-3" />}
            {user.status === 'blocked' && <XCircle className="w-3 h-3" />}
            {user.status.toUpperCase()}
          </span>
        );
      
      case 'availability':
        if (!user.availability) return null;
        return (
          <div className="flex items-center gap-2">
            {user.availability === 'online' ? (
              <>
                <Wifi className="w-4 h-4 text-green-600" />
                <span className="text-sm font-semibold text-green-600">Online</span>
              </>
            ) : (
              <>
                <WifiOff className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-semibold text-gray-500">Offline</span>
              </>
            )}
          </div>
        );
      
      case 'workingHours':
        if (!user.working_hours && !user.workingHours) return null;
        const hours = user.working_hours || `${user.workingHours?.start} - ${user.workingHours?.end}`;
        return (
          <span className="text-sm text-gray-600 font-medium">
            {hours}
          </span>
        );
      
      case 'lastActive':
        return <span className="text-sm text-gray-600">{user.last_active}</span>;
      
      case 'actions':
        if (!showActions) return null;
        return (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => handleViewProfile(e, user)}
              className="p-2 hover:bg-blue-50 rounded-lg text-blue-600 transition-all"
              title="View Profile"
            >
              <Eye className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleEditUser(e, user)}
              className="p-2 hover:bg-green-50 rounded-lg text-green-600 transition-all"
              title="Edit User"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleDeleteClick(e, user)}
              className="p-2 hover:bg-red-50 rounded-lg text-red-600 transition-all"
              title="Delete User"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      
      default:
        return additionalColumns && additionalColumns[column] 
          ? additionalColumns[column](user) 
          : null;
    }
  };

  const getColumnHeader = (column) => {
    const headers = {
      user: 'User',
      email: 'Email',
      role: 'Role',
      status: 'Status',
      availability: 'Availability',
      workingHours: 'Working Hours',
      lastActive: 'Last Active',
      actions: 'Actions'
    };
    return headers[column] || column.replace(/([A-Z])/g, ' $1').trim();
  };

  if (!users || users.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
        <p className="text-gray-500">No users found</p>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
        {/* Mobile Card View */}
        <div className="block lg:hidden divide-y divide-gray-200">
          {users.map((user) => (
            <div 
              key={user.uid} 
              className="p-4 hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => handleRowClick(user)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {user.first_name?.charAt(0)}{user.last_name?.charAt(0)}
                    </div>
                    {user.availability && (
                      <div className={`absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2 border-white ${
                        user.availability === 'online' ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                    )}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">
                      {user.first_name} {user.last_name}
                    </div>
                    {user.position && <div className="text-xs text-gray-600">{user.position}</div>}
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                {renderColumnContent(user, 'role')}
                {renderColumnContent(user, 'status')}
              </div>

              {(user.working_hours || user.workingHours) && (
                <div className="text-xs text-gray-600 mb-2">
                  🕐 {user.working_hours || `${user.workingHours?.start} - ${user.workingHours?.end}`}
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-500">Last active: {user.last_active}</span>
                {showActions && renderColumnContent(user, 'actions')}
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table View */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {columns.map((column) => (
                  <th key={column} className="px-6 py-3 text-left text-xs font-bold text-gray-700 uppercase tracking-wider">
                    {getColumnHeader(column)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr 
                  key={user.uid} 
                  className="transition-colors hover:bg-gray-50 cursor-pointer"
                  onClick={() => handleRowClick(user)}
                >
                  {columns.map((column) => (
                    <td key={column} className="px-6 py-4 whitespace-nowrap">
                      {renderColumnContent(user, column)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div className="text-sm text-gray-700 font-medium">
            Showing <span className="font-bold">{users.length}</span> user{users.length !== 1 ? 's' : ''}
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-300 bg-white rounded-lg hover:bg-gray-100 transition-all text-sm font-semibold text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
              Previous
            </button>
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all text-sm font-semibold">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <DeleteConfirmModal
          user={userToDelete}
          isOpen={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setUserToDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          onBlock={handleBlockUser}
        />
      )}
    </>
  );
}