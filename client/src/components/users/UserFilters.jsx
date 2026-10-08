// client/src/components/users/UserFilters.jsx
import React from 'react';
import { Search, Download, UserPlus } from 'lucide-react';

export default function UserFilters({
  searchQuery,
  onSearchChange,
  filterRole,
  onRoleChange,
  filterStatus,
  onStatusChange,
  onAddUser,
  onExport,
  roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'admin', label: 'Admin' },
    { value: 'facility-staff', label: 'Staff' },
    { value: 'resident', label: 'Resident' }
  ],
  addButtonText = 'Add User',
  addButtonColor = 'green', // 'green', 'blue', or 'orange'
  showExport = true
}) {
  // Button color variants
  const buttonColors = {
    green: 'bg-gradient-to-r from-[#16A34A] to-[#15803D] hover:from-[#15803D] hover:to-[#166534]',
    blue: 'bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:from-[#2563EB] hover:to-[#1D4ED8]',
    orange: 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C]'
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6 shadow-sm">
      {/* Mobile: Stacked Layout */}
      <div className="flex flex-col gap-3 lg:hidden">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
          />
        </div>

        {/* Filters */}
        <div className="grid grid-cols-2 gap-2">
          <select
            value={filterRole}
            onChange={(e) => onRoleChange(e.target.value)}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 font-medium"
          >
            {roleOptions.map(option => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) => onStatusChange(e.target.value)}
            className="px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 font-medium"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
            <option value="blocked">Blocked</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {/* Actions */}
        <button
          onClick={onAddUser}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 ${buttonColors[addButtonColor]} text-white rounded-lg transition-all shadow-md hover:shadow-lg text-sm font-semibold`}
        >
          <UserPlus className="w-4 h-4" />
          <span>{addButtonText}</span>
        </button>
      </div>

      {/* Desktop: Single Row Layout */}
      <div className="hidden lg:flex items-center gap-3">
        {/* Search - Takes more space */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name, email, or ID..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
          />
        </div>

        {/* Role Filter */}
        <select
          value={filterRole}
          onChange={(e) => onRoleChange(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 font-medium min-w-[140px]"
        >
          {roleOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={filterStatus}
          onChange={(e) => onStatusChange(e.target.value)}
          className="px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 font-medium min-w-[140px]"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="blocked">Blocked</option>
          <option value="inactive">Inactive</option>
        </select>

        {/* Export Button */}
        {showExport && (
          <button 
            onClick={onExport}
            className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        )}

        {/* Add User Button */}
        <button
          onClick={onAddUser}
          className={`flex items-center gap-2 px-6 py-2.5 ${buttonColors[addButtonColor]} text-white rounded-lg transition-all shadow-md hover:shadow-lg font-semibold whitespace-nowrap`}
        >
          <UserPlus className="w-5 h-5" />
          <span>{addButtonText}</span>
        </button>
      </div>
    </div>
  );
}