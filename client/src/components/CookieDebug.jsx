// ============================================================================
// COOKIE DEBUG COMPONENT - Test Cookie Persistence
// Create as: client/src/components/CookieDebug.jsx
// ============================================================================

import React, { useState, useEffect } from 'react';
import { 
  getCookie, 
  setCookie, 
  deleteCookie, 
  getAllCookies,
  restoreCookiesFromBackup,
  debugCookies 
} from '@/utils/cookies';

export default function CookieDebug() {
  const [cookies, setCookies] = useState({});
  const [backups, setBackups] = useState({});
  const [refreshKey, setRefreshKey] = useState(0);
  const [log, setLog] = useState([]);

  const addLog = (message) => {
    const timestamp = new Date().toLocaleTimeString();
    setLog(prev => [`[${timestamp}] ${message}`, ...prev.slice(0, 9)]);
  };

  useEffect(() => {
    addLog('Component mounted, checking storage...');
    refreshData();
    
    // Check localStorage on mount
    const lsKeys = Object.keys(localStorage);
    addLog(`Found ${lsKeys.length} localStorage keys`);
    
    const backupKeys = lsKeys.filter(k => k.startsWith('cookie_backup_'));
    if (backupKeys.length > 0) {
      addLog(`Found ${backupKeys.length} cookie backups`);
    } else {
      addLog('⚠️ NO cookie backups found!');
    }
  }, [refreshKey]);

  const refreshData = () => {
    // Get all cookies
    setCookies(getAllCookies());
    
    // Get all localStorage backups
    const allBackups = {};
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('cookie_backup_')) {
        allBackups[key] = localStorage.getItem(key);
      }
    });
    setBackups(allBackups);
  };

  const handleRestore = () => {
    console.log('🔄 Manual restore triggered');
    addLog('Manual restore triggered');
    const restored = restoreCookiesFromBackup();
    const msg = `Restored ${restored.length} cookies: ${restored.join(', ') || 'none'}`;
    addLog(msg);
    alert(msg);
    setRefreshKey(k => k + 1);
  };

  const handleDebug = () => {
    debugCookies();
    addLog('Debug info printed to console');
  };

  const handleCheckLS = () => {
    const allKeys = Object.keys(localStorage);
    const backupKeys = allKeys.filter(k => k.startsWith('cookie_backup_'));
    console.log('All localStorage keys:', allKeys);
    console.log('Backup keys:', backupKeys);
    backupKeys.forEach(key => {
      console.log(`  ${key} = ${localStorage.getItem(key)}`);
    });
    addLog(`Found ${allKeys.length} total keys, ${backupKeys.length} backups`);
  };

  const handleClearAll = () => {
    if (!confirm('Clear ALL cookies and backups?')) return;
    
    // Clear cookies
    Object.keys(cookies).forEach(name => {
      deleteCookie(name);
    });
    
    // Clear backups
    Object.keys(backups).forEach(key => {
      localStorage.removeItem(key);
    });
    
    setRefreshKey(k => k + 1);
  };

  const handleSetTest = () => {
    setCookie('test_cookie', 'test_value_123', 7);
    setRefreshKey(k => k + 1);
  };

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      backgroundColor: '#1a1a1a',
      color: '#effe6d',
      padding: '20px',
      borderRadius: '10px',
      border: '2px solid #effe6d',
      maxWidth: '500px',
      maxHeight: '600px',
      overflow: 'auto',
      zIndex: 9999,
      fontSize: '12px',
      fontFamily: 'monospace'
    }}>
      <h3 style={{ margin: '0 0 15px 0', color: '#effe6d' }}>
        🍪 Cookie Debug Panel
      </h3>

      {/* Action Buttons */}
      <div style={{ marginBottom: '15px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button 
          onClick={handleRestore}
          style={{
            padding: '6px 10px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          🔄 Restore
        </button>
        <button 
          onClick={handleDebug}
          style={{
            padding: '6px 10px',
            backgroundColor: '#2196F3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          🐛 Debug
        </button>
        <button 
          onClick={handleCheckLS}
          style={{
            padding: '6px 10px',
            backgroundColor: '#9C27B0',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          🔍 Check LS
        </button>
        <button 
          onClick={handleSetTest}
          style={{
            padding: '6px 10px',
            backgroundColor: '#FF9800',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          ➕ Test
        </button>
        <button 
          onClick={handleClearAll}
          style={{
            padding: '6px 10px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          🗑️ Clear
        </button>
        <button 
          onClick={() => setRefreshKey(k => k + 1)}
          style={{
            padding: '6px 10px',
            backgroundColor: '#607D8B',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '10px'
          }}
        >
          ♻️ Refresh
        </button>
      </div>

      {/* Activity Log */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#FF9800' }}>
          📋 Activity Log
        </h4>
        <div style={{ 
          backgroundColor: '#2a2a2a', 
          borderRadius: '5px', 
          padding: '10px',
          maxHeight: '120px',
          overflow: 'auto',
          fontSize: '10px'
        }}>
          {log.length === 0 ? (
            <div style={{ color: '#888' }}>No activity yet</div>
          ) : (
            log.map((entry, i) => (
              <div key={i} style={{ 
                marginBottom: '4px', 
                color: '#ccc',
                borderBottom: i < log.length - 1 ? '1px solid #444' : 'none',
                paddingBottom: '4px'
              }}>
                {entry}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Current Cookies */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ margin: '0 0 10px 0', color: '#4CAF50' }}>
          🍪 Current Cookies ({Object.keys(cookies).length})
        </h4>
        {Object.keys(cookies).length === 0 ? (
          <div style={{ padding: '10px', backgroundColor: '#333', borderRadius: '5px' }}>
            No cookies found
          </div>
        ) : (
          <div style={{ backgroundColor: '#333', borderRadius: '5px', padding: '10px' }}>
            {Object.entries(cookies).map(([name, value]) => (
              <div key={name} style={{ marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid #555' }}>
                <div style={{ color: '#4CAF50', fontWeight: 'bold' }}>{name}</div>
                <div style={{ color: '#ccc', wordBreak: 'break-all' }}>
                  {value.length > 50 ? value.substring(0, 50) + '...' : value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* LocalStorage Backups */}
      <div>
        <h4 style={{ margin: '0 0 10px 0', color: '#2196F3' }}>
          💾 LocalStorage Backups ({Object.keys(backups).length})
        </h4>
        {Object.keys(backups).length === 0 ? (
          <div style={{ padding: '10px', backgroundColor: '#333', borderRadius: '5px' }}>
            No backups found
          </div>
        ) : (
          <div style={{ backgroundColor: '#333', borderRadius: '5px', padding: '10px' }}>
            {Object.entries(backups).map(([key, value]) => (
              <div key={key} style={{ marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid #555' }}>
                <div style={{ color: '#2196F3', fontWeight: 'bold' }}>
                  {key.replace('cookie_backup_', '')}
                </div>
                <div style={{ color: '#ccc', wordBreak: 'break-all' }}>
                  {value.length > 50 ? value.substring(0, 50) + '...' : value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#444', borderRadius: '5px', fontSize: '10px' }}>
        <strong>💡 Tip:</strong> If cookies are missing but backups exist, click "Restore from Backup"
      </div>
    </div>
  );
}