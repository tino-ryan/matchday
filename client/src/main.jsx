// ============================================================================
// MAIN ENTRY POINT
// client/src/main.jsx
// ============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Import global styles
import './styles/variables.css';
import './styles/global.css';
import './index.css';

console.log('🚀 MatchDay App Starting...');
console.log('🌐 API Base URL:', import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);