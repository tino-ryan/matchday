// ============================================================================
// 4. NAVIGATION COMPONENT (Reusable)
// client/src/components/users/NavigationTabs.jsx
// ============================================================================

import React from 'react';
import { Users, Shield, Building } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function NavigationTabs() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const tabs = [
    { 
      id: 'all', 
      label: 'All Users', 
      icon: Users, 
      color: 'text-gray-700',
      path: '/admin/users'
    },
    { 
      id: 'staff', 
      label: 'Staff', 
      icon: Shield, 
      color: 'text-blue-600',
      path: '/admin/users/staff'
    },
    { 
      id: 'residents', 
      label: 'Residents', 
      icon: Building, 
      color: 'text-purple-600',
      path: '/admin/users/residents'
    }
  ];

  const getCurrentTab = () => {
    if (location.pathname.includes('/staff')) return 'staff';
    if (location.pathname.includes('/residents')) return 'residents';
    return 'all';
  };

  const currentTab = getCurrentTab();

  return (
    <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto bg-white rounded-lg px-4">
      {tabs.map(tab => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => navigate(tab.path)}
            className={`flex items-center gap-2 px-4 py-3 font-semibold whitespace-nowrap transition-colors border-b-2 ${
              isActive 
                ? `${tab.color} border-current` 
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <Icon className="w-4 h-4" />
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}