// client/src/layout/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import AdminNav from '@/components/layout/AdminNav';
import { useAuth } from '@/context/AuthContext';

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Listen to sidebar changes from AdminNav
  useEffect(() => {
    const handleSidebarToggle = (e) => {
      setSidebarOpen(e.detail.isOpen);
    };

    window.addEventListener('sidebarToggle', handleSidebarToggle);
    return () => window.removeEventListener('sidebarToggle', handleSidebarToggle);
  }, []);

  // Map navigation IDs to actual routes
  const navigationMap = {
    // Dashboard
    'dashboard': '/admin',
    
    // User Management - Main section
    'users': '/admin/users',
    'users-view': '/admin/users',
    'users-staff': '/admin/users/staff',
    'users-residents': '/admin/users/residents',
    'users-add-staff': '/admin/users/add',
    'users-roles': '/admin/users/roles',
    'users-approval': '/admin/users?filter=pending',
    
    // Facilities - Main section + subsections
    'facilities': '/admin/facilities',
    'facilities-view': '/admin/facilities',
    'facilities-add': '/admin/facilities/add',
    'facilities-hours': '/admin/facilities/hours',
    'facilities-pricing': '/admin/facilities/pricing',
    
    // Bookings - Main section + subsections
    'bookings': '/admin/bookings',
    'bookings-view': '/admin/bookings',
    'bookings-pending': '/admin/bookings?status=pending',
    'bookings-conflicts': '/admin/bookings/conflicts',
    'bookings-manual': '/admin/bookings/create',
    
    // Events - Main section + subsections
    'events': '/admin/events',
    'events-view': '/admin/events',
    'events-create': '/admin/events/create',
    'events-attendance': '/admin/events/attendance',
    
    // Maintenance - Main section + subsections
    'maintenance': '/admin/maintenance',
    'maintenance-submit': '/admin/maintenance/create',
    'maintenance-view': '/admin/maintenance',
    'maintenance-history': '/admin/maintenance/history',
    'maintenance-reports': '/admin/maintenance/reports',
    
    // Notifications - Main section + subsections
    'notifications': '/admin/notifications',
    'notifications-send': '/admin/notifications/send',
    'notifications-alerts': '/admin/notifications/alerts',
    'notifications-events': '/admin/notifications/events',
    'notifications-history': '/admin/notifications/history',
    
    // Reports - Main section + subsections
    'reports': '/admin/reports',
    'reports-bookings': '/admin/reports/bookings',
    'reports-events': '/admin/reports/events',
    'reports-users': '/admin/reports/users',
    'reports-revenue': '/admin/reports/revenue',
    'reports-export': '/admin/reports/export',
    
    // Settings - Main section + subsections
    'settings': '/admin/settings',
    'settings-profile': '/admin/settings/profile',
    'settings-system': '/admin/settings/system',
    'settings-categories': '/admin/settings/categories',
    
    // Support - Main section + subsections
    'support': '/admin/support',
    'support-docs': '/admin/support/docs',
    'support-tickets': '/admin/support/tickets'
  };

  // Determine active section from current path
  const getActiveSectionFromPath = () => {
    const path = location.pathname;
    
    // Find matching route in navigation map
    for (const [key, value] of Object.entries(navigationMap)) {
      if (path === value || path.startsWith(value.split('?')[0])) {
        return key;
      }
    }
    
    return 'dashboard';
  };

  const handleNavigate = (sectionId) => {
    const route = navigationMap[sectionId];
    
    if (route) {
      navigate(route);
    } else {
      // If route not implemented yet, show a toast/notification
      console.log(`Navigation to ${sectionId} - Coming soon!`);
      // You can add a toast notification here
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav 
        activeSection={getActiveSectionFromPath()}
        onNavigate={handleNavigate}
        userName={user?.first_name || 'Admin'}
      />
      
      {/* Main Content Area - dynamically adjusts based on sidebar state */}
      <main 
        className={`min-h-screen pt-[72px] transition-all duration-300 ${
          sidebarOpen ? 'ml-72' : 'ml-20'
        }`}
      >
        <Outlet />
      </main>
    </div>
  );
}