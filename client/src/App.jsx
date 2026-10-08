// ============================================================================
// FIXED APP.JSX - Prevents Authentication Loops
// client/src/App.jsx
// ============================================================================

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';

import AuthPage from './pages/auth/AuthPage';
import ProtectedRoute from './routes/ProtectedRoute';
import RoleBasedRoute from './routes/RoleBasedRoute';

// Layouts
import AdminLayout from './layout/AdminLayout';

// Pages
import AdminDashboard from './pages/admin/Dashboard';
import StaffDashboard from './pages/staff/Dashboard';
import ResidentDashboard from './pages/resident/Dashboard';

// User Management Pages
import UserManagementHub from './pages/admin/users/UserManagementHub';
import StaffManagement from './pages/admin/users/StaffManagement';
import ResidentManagement from './pages/admin/users/ResidentManagement';
import AddStaff from './pages/admin/users/AddStaff';
import UserProfile from './pages/admin/users/UserProfile';
import RolesPermissions from './pages/admin/users/RolesPermissions';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<AuthPage />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Protected Routes */}
          <Route element={<ProtectedRoute />}>
            {/* ========== ADMIN SECTION WITH LAYOUT ========== */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleBasedRoute>
              } />
              
              {/* USER MANAGEMENT ROUTES */}
              <Route path="users" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <UserManagementHub />
                </RoleBasedRoute>
              } />
              <Route path="users/staff" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <StaffManagement />
                </RoleBasedRoute>
              } />
              <Route path="users/residents" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <ResidentManagement />
                </RoleBasedRoute>
              } />
              <Route path="users/add" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <AddStaff />
                </RoleBasedRoute>
              } />
              <Route path="users/:uid" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <UserProfile />
                </RoleBasedRoute>
              } />
              <Route path="users/roles" element={
                <RoleBasedRoute allowedRoles={['admin']}>
                  <RolesPermissions />
                </RoleBasedRoute>
              } />
            </Route>

            {/* ========== STAFF & RESIDENT DASHBOARDS ========== */}
            <Route 
              path="/staff" 
              element={
                <RoleBasedRoute allowedRoles={['facility-staff']}>
                  <StaffDashboard />
                </RoleBasedRoute>
              } 
            />
            
            <Route 
              path="/resident" 
              element={
                <RoleBasedRoute allowedRoles={['resident', 'admin', 'facility-staff']}>
                  <ResidentDashboard />
                </RoleBasedRoute>
              } 
            />
          </Route>

          {/* 404 - Redirect to login instead of showing error */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;