// ============================================================================
// ROBUST COOKIE UTILITIES - Enhanced Persistence
// client/src/utils/cookies.js
// ============================================================================

const DEBUG = true; // Set to false in production

/**
 * Set a cookie with enhanced configuration
 */
export const setCookie = (name, value, days = 7) => {
  try {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    
    // Encode the value to handle special characters
    const encodedValue = encodeURIComponent(value);
    
    // CRITICAL: Set cookie for entire domain, not just specific path
    // This ensures cookies persist across all pages
    const isSecure = window.location.protocol === 'https:';
    const secureFlag = isSecure ? '; Secure' : '';
    
    // Use root path and Lax SameSite for maximum compatibility
    const cookie = `${name}=${encodedValue}; ${expires}; path=/${secureFlag}; SameSite=Lax`;
    
    document.cookie = cookie;
    
    if (DEBUG) {
      console.log(`🍪 Cookie set attempt: ${name}`);
      console.log(`   Value: ${value}`);
      console.log(`   Days: ${days}`);
      console.log(`   Cookie string: ${cookie}`);
    }
    
    // Immediate verification
    const verification = getCookie(name);
    if (verification === value) {
      if (DEBUG) console.log(`✅ Cookie verified immediately: ${name}`);
      
      // Also save to localStorage as backup
      try {
        localStorage.setItem(`cookie_backup_${name}`, value);
        if (DEBUG) console.log(`💾 Backup saved to localStorage: ${name}`);
      } catch (e) {
        console.warn('⚠️ Could not backup to localStorage:', e);
      }
      
      return true;
    } else {
      console.error(`❌ Cookie verification FAILED: ${name}`);
      console.error(`   Expected: ${value}`);
      console.error(`   Got: ${verification}`);
      console.error(`   All cookies:`, document.cookie);
      return false;
    }
  } catch (error) {
    console.error('❌ Error setting cookie:', error);
    return false;
  }
};

/**
 * Get a cookie value with localStorage fallback
 */
export const getCookie = (name) => {
  try {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    
    for (let i = 0; i < cookies.length; i++) {
      let cookie = cookies[i].trim();
      if (cookie.indexOf(nameEQ) === 0) {
        const value = decodeURIComponent(cookie.substring(nameEQ.length));
        if (DEBUG) console.log(`🍪 Cookie read: ${name} = ${value}`);
        return value;
      }
    }
    
    // Cookie not found in document.cookie
    if (DEBUG) console.log(`⚠️ Cookie not found in document.cookie: ${name}`);
    
    // Fallback to localStorage backup
    try {
      const backup = localStorage.getItem(`cookie_backup_${name}`);
      if (backup) {
        console.warn(`📦 Cookie "${name}" not found, but backup exists. Restoring now...`);
        // Restore the cookie from backup
        const restored = setCookieWithoutLog(name, backup, 7);
        if (restored) {
          console.log(`✅ Cookie "${name}" restored from backup successfully`);
          return backup;
        } else {
          console.error(`❌ Failed to restore cookie "${name}" from backup`);
        }
      } else {
        if (DEBUG) console.log(`ℹ️ No backup found for: ${name}`);
      }
    } catch (e) {
      console.error('❌ Error accessing localStorage:', e);
    }
    
    if (DEBUG) console.log(`🍪 Cookie not found: ${name}`);
    return '';
  } catch (error) {
    console.error('❌ Error reading cookie:', error);
    return '';
  }
};

/**
 * Delete a cookie and its backup
 */
export const deleteCookie = (name) => {
  try {
    // Delete with multiple strategies to ensure removal
    const deletionStrings = [
      `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`,
      `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax;`,
      `${name}=; Max-Age=0; path=/;`,
      `${name}=; Max-Age=0; path=/; SameSite=Lax;`
    ];
    
    deletionStrings.forEach(str => {
      document.cookie = str;
    });
    
    // Delete localStorage backup
    try {
      localStorage.removeItem(`cookie_backup_${name}`);
    } catch (e) {
      // Ignore
    }
    
    if (DEBUG) console.log(`🗑️ Cookie deleted: ${name}`);
    
    // Verify deletion
    setTimeout(() => {
      const stillExists = getCookie(name);
      if (stillExists) {
        console.warn(`⚠️ Cookie may not be fully deleted: ${name}`);
      }
    }, 100);
    
    return true;
  } catch (error) {
    console.error('❌ Error deleting cookie:', error);
    return false;
  }
};

/**
 * Check if cookies are enabled
 */
export const areCookiesEnabled = () => {
  try {
    const testName = 'cookietest';
    const testValue = '1';
    document.cookie = `${testName}=${testValue}; path=/;`;
    const enabled = document.cookie.indexOf(`${testName}=`) !== -1;
    
    // Clean up
    document.cookie = `${testName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
    
    if (!enabled) {
      console.warn('⚠️ Cookies are DISABLED in this browser!');
      console.warn('   Please enable cookies to use this application.');
      console.warn('   Falling back to localStorage for session management.');
    } else {
      if (DEBUG) console.log('✅ Cookies are enabled');
    }
    
    return enabled;
  } catch (error) {
    console.error('❌ Error checking cookies:', error);
    return false;
  }
};

/**
 * Get all cookies as an object
 */
export const getAllCookies = () => {
  try {
    const cookies = {};
    const cookieStrings = document.cookie.split(';');
    
    cookieStrings.forEach(cookie => {
      const [name, value] = cookie.trim().split('=');
      if (name && value) {
        cookies[name] = decodeURIComponent(value);
      }
    });
    
    if (DEBUG) console.log('🍪 All cookies:', cookies);
    return cookies;
  } catch (error) {
    console.error('❌ Error getting all cookies:', error);
    return {};
  }
};

/**
 * Clear all matchday cookies and backups
 */
export const clearAllMatchdayCookies = () => {
  try {
    const cookies = document.cookie.split(';');
    const cleared = [];
    
    cookies.forEach(cookie => {
      const name = cookie.split('=')[0].trim();
      if (name.startsWith('matchday_')) {
        deleteCookie(name);
        cleared.push(name);
      }
    });
    
    // Clear localStorage backups
    const localStorageKeys = Object.keys(localStorage);
    localStorageKeys.forEach(key => {
      if (key.startsWith('cookie_backup_matchday_')) {
        localStorage.removeItem(key);
        cleared.push(key);
      }
    });
    
    console.log('🗑️ Cleared MatchDay cookies and backups:', cleared);
    return cleared;
  } catch (error) {
    console.error('❌ Error clearing cookies:', error);
    return [];
  }
};

/**
 * Restore cookies from localStorage backups
 */
export const restoreCookiesFromBackup = () => {
  try {
    console.log('🔄 Attempting to restore cookies from localStorage backup...');
    const restored = [];
    const localStorageKeys = Object.keys(localStorage);
    
    localStorageKeys.forEach(key => {
      if (key.startsWith('cookie_backup_')) {
        const cookieName = key.replace('cookie_backup_', '');
        const value = localStorage.getItem(key);
        const currentCookie = getCookieWithoutLog(cookieName);
        
        if (value && !currentCookie) {
          console.log(`📦 Restoring ${cookieName} from backup...`);
          const success = setCookieWithoutLog(cookieName, value, 7);
          if (success) {
            restored.push(cookieName);
            console.log(`✅ Restored: ${cookieName}`);
          }
        } else if (currentCookie) {
          console.log(`ℹ️ Cookie ${cookieName} already exists, skipping restore`);
        }
      }
    });
    
    if (restored.length > 0) {
      console.log('✅ Restored cookies from backup:', restored);
    } else {
      console.log('ℹ️ No cookies needed restoration');
    }
    
    return restored;
  } catch (error) {
    console.error('❌ Error restoring cookies:', error);
    return [];
  }
};

/**
 * Internal: Get cookie without debug logging
 */
const getCookieWithoutLog = (name) => {
  try {
    const nameEQ = name + "=";
    const cookies = document.cookie.split(';');
    
    for (let i = 0; i < cookies.length; i++) {
      let cookie = cookies[i].trim();
      if (cookie.indexOf(nameEQ) === 0) {
        return decodeURIComponent(cookie.substring(nameEQ.length));
      }
    }
    return '';
  } catch (error) {
    return '';
  }
};

/**
 * Internal: Set cookie without debug logging
 */
const setCookieWithoutLog = (name, value, days = 7) => {
  try {
    const date = new Date();
    date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = `expires=${date.toUTCString()}`;
    const encodedValue = encodeURIComponent(value);
    const cookie = `${name}=${encodedValue}; ${expires}; path=/; SameSite=Lax`;
    document.cookie = cookie;
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Debug: Print all cookie information
 */
export const debugCookies = () => {
  console.log('=== COOKIE DEBUG INFO ===');
  console.log('Cookies enabled:', areCookiesEnabled());
  console.log('All cookies:', getAllCookies());
  console.log('Raw cookie string:', document.cookie);
  console.log('Protocol:', window.location.protocol);
  console.log('Hostname:', window.location.hostname);
  console.log('Pathname:', window.location.pathname);
  
  // Check localStorage backups
  console.log('--- LocalStorage Backups ---');
  const backups = {};
  Object.keys(localStorage).forEach(key => {
    if (key.startsWith('cookie_backup_')) {
      backups[key] = localStorage.getItem(key);
    }
  });
  console.log('Backups:', backups);
  console.log('========================');
};