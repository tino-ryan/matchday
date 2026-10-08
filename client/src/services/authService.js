// ============================================================================
// BULLETPROOF AUTH SERVICE - Compatible Enhanced Version
// client/src/services/authService.js
// ============================================================================

import { 
  GoogleAuthProvider, 
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";
import { auth } from './firebase';
import api from './api';

const STORAGE_KEYS = {
  UID: 'matchday_uid',
  EMAIL: 'matchday_email',
  SESSION: 'matchday_session',
  REMEMBER: 'matchday_remember',
  USER_DATA: 'matchday_user_data',
  
  // Session storage
  SESSION_UID: 'session_uid',
  SESSION_EMAIL: 'session_email',
  SESSION_DATA: 'session_user_data'
};

// ============================================================================
// ENHANCED STORAGE FUNCTIONS
// ============================================================================

/**
 * Set cookie with enhanced verification
 */
const setCookie = (name, value, days = 7) => {
  try {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    const encodedValue = encodeURIComponent(value);
    
    const isSecure = window.location.protocol === 'https:';
    const secureFlag = isSecure ? '; Secure' : '';
    
    document.cookie = `${name}=${encodedValue}; ${expires}; path=/${secureFlag}; SameSite=Lax`;
    
    // Verify
    const verification = getCookie(name);
    if (verification !== value) {
      console.warn(`⚠️ Cookie verification failed for: ${name}`);
    }
    
    return true;
  } catch (error) {
    console.error('❌ Cookie set error:', error);
    return false;
  }
};

/**
 * Get cookie value
 */
const getCookie = (name) => {
  try {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      let cookie = cookies[i].trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
  } catch (error) {
    console.error('Error reading cookie:', error);
  }
  return null;
};

/**
 * Delete cookie
 */
const deleteCookie = (name) => {
  try {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    document.cookie = `${name}=; Max-Age=0; path=/;`;
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;`;
  } catch (e) {
    console.error('Error deleting cookie:', e);
  }
};

/**
 * Enhanced storage - tries all layers
 */
const setEnhancedStorage = (key, value, days = 7) => {
  console.log(`💾 Setting storage: ${key}`);
  
  // Cookie
  setCookie(key, value, days);
  
  // localStorage
  try {
    localStorage.setItem(key, value);
    localStorage.setItem(`backup_${key}`, value);
    localStorage.setItem(`${key}_timestamp`, Date.now().toString());
  } catch (e) {
    console.error('localStorage error:', e);
  }
  
  // sessionStorage
  try {
    sessionStorage.setItem(key, value);
    sessionStorage.setItem(`${key}_timestamp`, Date.now().toString());
  } catch (e) {
    console.error('sessionStorage error:', e);
  }
};

/**
 * Get from enhanced storage with auto-restore
 */
const getEnhancedStorage = (key) => {
  let value = null;
  let source = null;
  
  // Try cookie
  value = getCookie(key);
  if (value) {
    source = 'cookie';
  }
  
  // Try sessionStorage
  if (!value) {
    try {
      value = sessionStorage.getItem(key);
      if (value) source = 'sessionStorage';
    } catch (e) {}
  }
  
  // Try localStorage
  if (!value) {
    try {
      value = localStorage.getItem(key);
      if (value) source = 'localStorage';
    } catch (e) {}
  }
  
  // Try backup
  if (!value) {
    try {
      value = localStorage.getItem(`backup_${key}`);
      if (value) source = 'backup';
    } catch (e) {}
  }
  
  // Restore to cookie if found elsewhere
  if (value && source !== 'cookie') {
    console.log(`🔄 Restoring ${key} to cookie from ${source}`);
    setCookie(key, value, 7);
  }
  
  return value;
};

/**
 * Clear from all storage
 */
const clearEnhancedStorage = (key) => {
  deleteCookie(key);
  
  try {
    localStorage.removeItem(key);
    localStorage.removeItem(`backup_${key}`);
    localStorage.removeItem(`${key}_timestamp`);
  } catch (e) {}
  
  try {
    sessionStorage.removeItem(key);
    sessionStorage.removeItem(`${key}_timestamp`);
  } catch (e) {}
};

// ============================================================================
// SESSION MANAGEMENT
// ============================================================================

/**
 * Save user session
 */
const saveUserSession = (user, userData, rememberMe = false) => {
  console.log('💾 Saving user session...');
  
  const days = rememberMe ? 30 : 7;
  
  setEnhancedStorage(STORAGE_KEYS.UID, user.uid, days);
  setEnhancedStorage(STORAGE_KEYS.EMAIL, user.email, days);
  setEnhancedStorage(STORAGE_KEYS.SESSION, `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`, days);
  
  // Store full user data
  try {
    const userDataStr = JSON.stringify(userData);
    setEnhancedStorage(STORAGE_KEYS.USER_DATA, userDataStr, days);
  } catch (e) {
    console.error('Failed to store user data:', e);
  }
  
  if (rememberMe) {
    setEnhancedStorage(STORAGE_KEYS.REMEMBER, 'true', days);
  }
  
  // Quick access fields
  try {
    localStorage.setItem('user_uid', user.uid);
    localStorage.setItem('first_name', userData.first_name || '');
    localStorage.setItem('last_name', userData.last_name || '');
    localStorage.setItem('user_role', userData.role || '');
    localStorage.setItem('user_status', userData.status || '');
  } catch (e) {}
  
  console.log('✅ Session saved');
  return true;
};

/**
 * Clear user session
 */
const clearUserSession = () => {
  console.log('🗑️ Clearing user session...');
  
  clearEnhancedStorage(STORAGE_KEYS.UID);
  clearEnhancedStorage(STORAGE_KEYS.EMAIL);
  clearEnhancedStorage(STORAGE_KEYS.SESSION);
  clearEnhancedStorage(STORAGE_KEYS.REMEMBER);
  clearEnhancedStorage(STORAGE_KEYS.USER_DATA);
  
  // Clear quick access
  ['user_uid', 'first_name', 'last_name', 'user_role', 'user_status', 'session_id'].forEach(key => {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  });
  
  console.log('✅ Session cleared');
};

// ============================================================================
// EXPORTED FUNCTIONS
// ============================================================================

/**
 * Check if user has active session
 */
export const hasActiveSession = () => {
  const uid = getEnhancedStorage(STORAGE_KEYS.UID);
  const sessionId = getEnhancedStorage(STORAGE_KEYS.SESSION);
  
  const hasSession = !!(uid && sessionId);
  
  console.log('🔍 Session check:', { 
    hasSession,
    uid: uid ? '✅' : '❌',
    sessionId: sessionId ? '✅' : '❌'
  });
  
  return hasSession;
};

/**
 * Get saved email
 */
export const getSavedEmail = () => {
  return getEnhancedStorage(STORAGE_KEYS.EMAIL) || '';
};

/**
 * Get user data from backend
 */
export const getUserData = async (uid) => {
  if (!uid) {
    return { success: false, error: 'No UID provided' };
  }
  
  try {
    console.log('📞 Fetching user data for UID:', uid);
    const response = await api.get(`/users/${uid}`);
    
    const actualUser = response.data.data || response.data.message;
    
    if (!actualUser) {
      throw new Error('No user data in response');
    }
    
    console.log('✅ User data fetched:', actualUser.email);
    return { success: true, data: actualUser };
  } catch (error) {
    console.error('❌ Failed to fetch user data:', error);
    return { 
      success: false, 
      error: error.response?.data?.error || error.message 
    };
  }
};

/**
 * Restore session from storage
 */
export const restoreSession = async () => {
  console.log('🔄 Attempting to restore session...');
  
  const uid = getEnhancedStorage(STORAGE_KEYS.UID);
  const sessionId = getEnhancedStorage(STORAGE_KEYS.SESSION);
  
  if (!uid) {
    console.log('❌ No UID found');
    return { success: false, error: 'No active session' };
  }
  
  if (!sessionId) {
    console.log('⚠️ No session ID - clearing stale session');
    clearUserSession();
    return { success: false, error: 'Invalid session' };
  }
  
  try {
    // Try cached data first
    const cachedData = getEnhancedStorage(STORAGE_KEYS.USER_DATA);
    if (cachedData) {
      try {
        const userData = JSON.parse(cachedData);
        const timestamp = sessionStorage.getItem(`${STORAGE_KEYS.USER_DATA}_timestamp`) || '0';
        const cacheAge = Date.now() - parseInt(timestamp);
        
        // Use cache if less than 5 minutes old
        if (cacheAge < 5 * 60 * 1000) {
          console.log('✅ Using cached user data');
          return { success: true, user: userData };
        }
      } catch (e) {
        console.log('Cache parse error, fetching fresh data');
      }
    }
    
    console.log('📞 Fetching fresh user data...');
    const result = await getUserData(uid);
    
    if (result.success) {
      // Update cache
      try {
        const userDataStr = JSON.stringify(result.data);
        setEnhancedStorage(STORAGE_KEYS.USER_DATA, userDataStr, 7);
      } catch (e) {}
      
      // Update quick access
      localStorage.setItem('user_uid', uid);
      localStorage.setItem('first_name', result.data.first_name || '');
      localStorage.setItem('last_name', result.data.last_name || '');
      localStorage.setItem('user_role', result.data.role || '');
      localStorage.setItem('user_status', result.data.status || '');
      
      console.log('✅ Session restored successfully');
      return { success: true, user: result.data };
    }
    
    console.log('❌ Failed to fetch user data');
    clearUserSession();
    return { success: false, error: 'Invalid session' };
  } catch (error) {
    console.error('❌ Session restore error:', error);
    clearUserSession();
    return { success: false, error: error.message };
  }
};

/**
 * Login with email and password
 */
export const loginWithEmail = async (email, password, rememberMe = false) => {
  console.log('🔐 Email login:', email);
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('✅ Firebase auth success');
    
    const result = await getUserData(user.uid);
    
    if (!result.success) {
      throw new Error(result.error || 'Failed to fetch user data');
    }
    
    saveUserSession(user, result.data, rememberMe);
    
    console.log('✅ Login successful');
    return { 
      success: true, 
      user: result.data 
    };
  } catch (error) {
    console.error('❌ Login failed:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Login with Google
 */
export const loginWithGoogle = async () => {
  console.log('🔐 Google login');
  
  try {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;
    
    console.log('✅ Google auth success');
    
    const result = await getUserData(user.uid);
    
    if (!result.success) {
      return { 
        success: false, 
        error: 'User not found. Please sign up first.',
        needsSignup: true
      };
    }
    
    saveUserSession(user, result.data, false);
    
    console.log('✅ Google login successful');
    return { 
      success: true, 
      user: result.data 
    };
  } catch (error) {
    console.error('❌ Google login failed:', error);
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Sign up with email and password
 */
export const signupWithEmail = async (userData) => {
  const { email, password, firstName, lastName, role } = userData;
  
  console.log('📝 Email signup:', email);
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    console.log('✅ Firebase user created');
    
    const response = await api.post('/users', {
      uid: user.uid,
      email: user.email,
      first_name: firstName,
      last_name: lastName,
      role: role
    });
    
    const actualUser = response.data.data || response.data.message;
    
    if (!actualUser) {
      throw new Error('Failed to create user in database');
    }

    saveUserSession(user, actualUser, false);
    
    console.log('✅ Signup successful');
    return { 
      success: true, 
      user: actualUser 
    };
  } catch (error) {
    console.error('❌ Signup failed:', error);
    return { 
      success: false, 
      error: error.response?.data?.error || error.message 
    };
  }
};

/**
 * Sign up with Google
 */
export const signupWithGoogle = async (userData) => {
  const { firstName, lastName, role } = userData;
  
  console.log('📝 Google signup');
  
  try {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;
    
    const response = await api.post('/users', {
      uid: user.uid,
      email: user.email,
      first_name: firstName,
      last_name: lastName,
      role: role
    });
    
    const actualUser = response.data.data || response.data.message;

    saveUserSession(user, actualUser, false);
    
    console.log('✅ Google signup successful');
    return { 
      success: true, 
      user: actualUser 
    };
  } catch (error) {
    console.error('❌ Google signup failed:', error);
    return { 
      success: false, 
      error: error.response?.data?.error || error.message 
    };
  }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Sign out user
 */
export const signOut = async () => {
  console.log('👋 Signing out...');
  
  try {
    await firebaseSignOut(auth);
    clearUserSession();
    console.log('✅ Sign out successful');
    return { success: true };
  } catch (error) {
    console.error('❌ Sign out error:', error);
    clearUserSession();
    return { 
      success: false, 
      error: error.message 
    };
  }
};

/**
 * Listen to auth state changes
 */
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Debug function
 */
export const debugAuth = () => {
  console.log('=== AUTH DEBUG ===');
  console.log('Cookie:', document.cookie);
  console.log('localStorage:', Object.keys(localStorage).filter(k => k.includes('matchday') || k.includes('user')));
  console.log('sessionStorage:', Object.keys(sessionStorage).filter(k => k.includes('matchday') || k.includes('user')));
  console.log('UID:', getEnhancedStorage(STORAGE_KEYS.UID));
  console.log('Session:', getEnhancedStorage(STORAGE_KEYS.SESSION));
  console.log('User Data:', getEnhancedStorage(STORAGE_KEYS.USER_DATA));
  console.log('hasActiveSession:', hasActiveSession());
  console.log('==================');
};