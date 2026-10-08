// ============================================================================
// FIXED API SERVICE - Prevents 401 Auto-Signout Loop
// client/src/services/api.js
// ============================================================================

import axios from 'axios';
import { auth } from './firebase';

// Create axios instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

console.log('🌐 API Base URL:', api.defaults.baseURL);

// Track if we're currently refreshing to prevent loops
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// ============================================================================
// REQUEST INTERCEPTOR - Add Firebase Auth Token
// ============================================================================

api.interceptors.request.use(
  async (config) => {
    console.log('🚀 API Request:', config.method.toUpperCase(), config.url);
    
    try {
      // Get current Firebase user
      const user = auth.currentUser;
      
      if (user) {
        // Get fresh Firebase ID token
        const token = await user.getIdToken(false); // false = don't force refresh
        config.headers.Authorization = `Bearer ${token}`;
        console.log('✅ Firebase token attached');
      } else {
        console.log('ℹ️ No Firebase user, making unauthenticated request');
      }
    } catch (error) {
      console.error('❌ Error getting Firebase token:', error);
      // Continue with request anyway
    }
    
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// ============================================================================
// RESPONSE INTERCEPTOR - Handle Errors WITHOUT Auto-Signout
// ============================================================================

api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', response.status, response.config.url);
    
    if (response.data) {
      console.log('📦 Response data:', response.data);
    }
    
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    console.error('❌ API Error:', {
      status: error.response?.status,
      url: originalRequest?.url,
      message: error.message
    });
    
    // If no response, it's a network error
    if (!error.response) {
      console.error('🌐 Network error - no response from server');
      return Promise.reject(error);
    }
    
    const { status } = error.response;
    
    // ========================================================================
    // 401 UNAUTHORIZED - Try to refresh Firebase token ONCE
    // ========================================================================
    
    if (status === 401 && !originalRequest._retry) {
      console.log('🔒 401 Unauthorized - attempting token refresh');
      
      // Prevent retry loop with flag
      originalRequest._retry = true;
      
      const user = auth.currentUser;
      
      if (!user) {
        console.log('❌ No Firebase user - cannot refresh token');
        console.log('⚠️ User should be redirected to login by auth context');
        // Don't call signOut here! Let AuthContext handle it
        return Promise.reject(error);
      }
      
      // If already refreshing, queue this request
      if (isRefreshing) {
        console.log('⏸️ Already refreshing token, queuing request...');
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => {
            return Promise.reject(err);
          });
      }
      
      isRefreshing = true;
      
      try {
        console.log('🔄 Forcing Firebase token refresh...');
        const newToken = await user.getIdToken(true); // true = force refresh
        console.log('✅ Token refreshed successfully');
        
        isRefreshing = false;
        processQueue(null, newToken);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        console.error('❌ Token refresh failed:', refreshError);
        
        isRefreshing = false;
        processQueue(refreshError, null);
        
        // Token refresh failed - user needs to re-login
        // Don't call signOut here! Let AuthContext handle it
        console.log('⚠️ Token refresh failed - user should be logged out by auth context');
        
        return Promise.reject(refreshError);
      }
    }
    
    // ========================================================================
    // 403 FORBIDDEN - Permission denied
    // ========================================================================
    
    if (status === 403) {
      console.error('🚫 403 Forbidden - insufficient permissions');
      // Don't sign out - user is authenticated but lacks permission
    }
    
    // ========================================================================
    // 404 NOT FOUND
    // ========================================================================
    
    if (status === 404) {
      console.error('🔍 404 Not Found:', originalRequest.url);
    }
    
    // ========================================================================
    // 500+ SERVER ERROR
    // ========================================================================
    
    if (status >= 500) {
      console.error('💥 Server error:', status);
    }
    
    return Promise.reject(error);
  }
);

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Extract error message from API error
 */
export const getErrorMessage = (error) => {
  if (error.response) {
    // Server responded with error
    const data = error.response.data;
    
    return (
      data?.message ||
      data?.error ||
      data?.errors?.[0]?.message ||
      `Error ${error.response.status}: ${error.response.statusText}`
    );
  } else if (error.request) {
    // Request made but no response
    return 'No response from server. Please check your connection.';
  } else {
    // Something else happened
    return error.message || 'An unexpected error occurred';
  }
};

/**
 * Check if error is authentication related
 */
export const isAuthError = (error) => {
  return error.response?.status === 401 || error.response?.status === 403;
};

/**
 * Check if error is network related
 */
export const isNetworkError = (error) => {
  return !error.response && error.request;
};

export default api;