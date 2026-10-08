// client/src/routes/RoleBasedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function RoleBasedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Show loading state while checking auth
  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        backgroundColor: '#f9fafb'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{
            width: '40px',
            height: '40px',
            border: '4px solid #e5e7eb',
            borderTopColor: '#3b82f6',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto 1rem'
          }}></div>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check if user is blocked
  if (user.status === 'blocked') {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem',
        backgroundColor: '#fef2f2',
        padding: '2rem'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          maxWidth: '500px',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🚫</div>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: 'bold', 
            color: '#dc2626',
            marginBottom: '0.5rem'
          }}>
            Account Blocked
          </h1>
          <p style={{ color: '#6b7280' }}>
            Your account has been blocked. Please contact support for assistance.
          </p>
        </div>
      </div>
    );
  }

  // Check if user's role is in allowed roles
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.log(`❌ RoleBasedRoute: User role '${user.role}' not in allowed roles:`, allowedRoles);
    
    // Determine redirect based on user's role
    let redirectPath = '/';
    
    switch (user.role) {
      case 'admin':
        redirectPath = '/admin';
        break;
      case 'facility-staff':
        redirectPath = '/staff';
        break;
      case 'resident':
        redirectPath = '/resident';
        break;
      default:
        redirectPath = '/login';
    }
    
    // Don't redirect if we're already at the correct base path
    // This prevents infinite loops
    if (location.pathname.startsWith(redirectPath)) {
      console.log('⚠️ Already at correct base path, showing 403');
      return (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          flexDirection: 'column',
          gap: '1rem',
          backgroundColor: '#fffbeb',
          padding: '2rem'
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            maxWidth: '500px',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⛔</div>
            <h1 style={{ 
              fontSize: '1.5rem', 
              fontWeight: 'bold', 
              color: '#d97706',
              marginBottom: '0.5rem'
            }}>
              Access Denied
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '1rem' }}>
              You don't have permission to access this page.
            </p>
            <button
              onClick={() => window.history.back()}
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#3b82f6',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Go Back
            </button>
          </div>
        </div>
      );
    }
    
    console.log(`↪️ RoleBasedRoute: Redirecting to ${redirectPath}`);
    return <Navigate to={redirectPath} replace />;
  }

  console.log(`✅ RoleBasedRoute: Access granted for role '${user.role}'`);
  return children;
}