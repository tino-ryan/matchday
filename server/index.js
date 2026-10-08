// server/index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import Firebase config
const { admin, db } = require('./config/firebase');

// Import routes
const userRoutes = require('./routes/users');
const facilityRoutes = require('./routes/facilities');
const bookingRoutes = require('./routes/bookings');
const eventRoutes = require('./routes/events');
const maintenanceRoutes = require('./routes/maintenance');
const notificationRoutes = require('./routes/notifications');
const staffRoutes = require('./routes/staff');
const analyticsRoutes = require('./routes/analytics');
const roleRoutes = require('./routes/roleRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE
// ============================================

// Parse JSON bodies
app.use(express.json());

// CORS configuration
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://localhost:8000',
    'https://tinogozho.github.io',
    'https://pixelbub.github.io',
    'https://victorious-bush-007afa41e.6.azurestaticapps.net'
  ],
  credentials: true
}));

// Security headers
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// ROUTES
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Legacy test endpoint (keep for backward compatibility)
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from MatchDay backend!' });
});

app.get('/api/test-db', async (req, res) => {
  try {
    const snapshot = await db.collection('users').limit(1).get();
    if (snapshot.empty) {
      return res.json({ message: 'Database connected, but no users found' });
    }
    res.json({ message: 'Database connected successfully', userCount: snapshot.size });
  } catch (err) {
    console.error('Database connection error:', err);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

// Mount API routes with /api prefix

app.use('/api/users', userRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/roles', roleRoutes);

// Legacy routes (keep for backward compatibility during migration)
app.use('/users', userRoutes);
app.use('/facilities', facilityRoutes);
app.use('/bookings', bookingRoutes);
app.use('/allbookings', bookingRoutes);
app.use('/reports', maintenanceRoutes);
app.use('/events', eventRoutes);
app.use('/closures', eventRoutes);
app.use('/notifications', notificationRoutes);

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} does not exist`,
    availableRoutes: [
      '/api/health',
      '/api/users',
      '/api/facilities',
      '/api/bookings',
      '/api/events',
      '/api/maintenance',
      '/api/notifications',
      '/api/staff',
      '/api/analytics'
    ]
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error handler:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('=================================');
  console.log('🏀 MatchDay Backend Server');
  console.log('=================================');
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`✅ Health check: http://localhost:${PORT}/api/health`);
  console.log('=================================');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

module.exports = { app, db, admin };