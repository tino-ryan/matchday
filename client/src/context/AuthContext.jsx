// ============================================================================
// BULLETPROOF AUTH CONTEXT - Prevents Cookie Loss on Navigation
// client/src/context/AuthContext.jsx
// ============================================================================

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { 
  onAuthStateChange, 
  restoreSession, 
  hasActiveSession,
  debugAuth 
} from '@/services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Critical: Prevent duplicate operations
  const initialized = useRef(false);
  const restoring = useRef(false);
  const unsubscribeRef = useRef(null);

  // Main initialization effect - RUNS ONLY ONCE
  useEffect(() => {
    // Strict mode guard
    if (initialized.current) {
      console.log('⚠️ Auth already initialized, skipping...');
      return;
    }
    
    initialized.current = true;
    console.log('🚀 ========== AUTH INITIALIZATION START ==========');
    
    const initializeAuth = async () => {
      try {
        console.log('🔍 Step 1: Checking for active session...');
        const hasSession = hasActiveSession();
        console.log('🔍 Has active session:', hasSession);
        
        if (hasSession) {
          console.log('✅ Active session detected, attempting restore...');
          restoring.current = true;
          
          const result = await restoreSession();
          console.log('📦 Restore result:', result);
          
          if (result.success && result.user) {
            console.log('✅ Session restored:', {
              email: result.user.email,
              role: result.user.role,
              status: result.user.status
            });
            
            setUser(result.user);
            setIsAuthenticated(true);
            setError(null);
          } else {
            console.log('❌ Session restore failed:', result.error);
            setUser(null);
            setIsAuthenticated(false);
            setError(result.error);
          }
          
          restoring.current = false;
        } else {
          console.log('ℹ️ No active session found');
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('💥 Auth initialization error:', error);
        setUser(null);
        setIsAuthenticated(false);
        setError(error.message);
        restoring.current = false;
      } finally {
        console.log('✅ Auth initialization complete');
        console.log('========== AUTH INITIALIZATION END ==========');
        setLoading(false);
      }
    };

    initializeAuth();

    // Setup Firebase listener ONCE
    console.log('🔥 Setting up Firebase auth listener...');
    
    const unsubscribe = onAuthStateChange(async (firebaseUser) => {
      // Don't interfere with initial restore
      if (restoring.current) {
        console.log('⏸️ Restore in progress, ignoring Firebase state change');
        return;
      }
      
      console.log('🔥 Firebase auth state changed:', {
        firebaseUser: firebaseUser?.email || 'none',
        currentUser: user?.email || 'none'
      });
      
      // Firebase user exists but we don't have user data
      if (firebaseUser && !user) {
        console.log('🔄 Firebase user detected, syncing session...');
        
        const result = await restoreSession();
        
        if (result.success) {
          console.log('✅ Session synced from Firebase auth');
          setUser(result.user);
          setIsAuthenticated(true);
          setError(null);
        } else {
          console.log('⚠️ Could not sync session from Firebase');
          setError(result.error);
        }
      } 
      // Firebase signed out but we still have user
      else if (!firebaseUser && user) {
        console.log('🚪 Firebase signed out, clearing local state');
        setUser(null);
        setIsAuthenticated(false);
        setError(null);
      }
    });

    unsubscribeRef.current = unsubscribe;

    // Cleanup
    return () => {
      console.log('🔌 Cleaning up Firebase auth listener');
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []); // EMPTY DEPS - Only run once

  // Debug logger (development only)
  useEffect(() => {
    if (!loading && process.env.NODE_ENV === 'development') {
      console.log('📊 Current Auth State:', {
        isAuthenticated,
        userEmail: user?.email || 'none',
        userRole: user?.role || 'none',
        userStatus: user?.status || 'none',
        error: error || 'none'
      });
    }
  }, [loading, isAuthenticated, user, error]);

  // Update user function with validation
  const updateUser = (newUser) => {
    console.log('🔄 Updating user:', newUser?.email);
    setUser(newUser);
    setIsAuthenticated(!!newUser);
    if (newUser) setError(null);
  };

  const value = {
    user,
    setUser: updateUser,
    isAuthenticated,
    setIsAuthenticated,
    loading,
    error,
    debugAuth // Expose debug function
  };

  // Loading screen
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#000',
        flexDirection: 'column',
        gap: '20px'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #effe6d',
          borderTopColor: 'transparent',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <div style={{
          color: '#effe6d',
          fontSize: '1.5rem',
          fontWeight: 'bold'
        }}>
          Loading MatchDay...
        </div>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};