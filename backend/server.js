/**
 * Lab Harmony Backend Server
 * Node.js + Express + SQL Server
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const { initializePool, getConnectionStatus, testConnection, closePool } = require('./config/db');

// Import routes
const settingsRoutes = require('./routes/settings');
const patientsRoutes = require('./routes/patients');
const visitsRoutes = require('./routes/visits');
const testsRoutes = require('./routes/tests');
const categoriesRoutes = require('./routes/categories');
const doctorsRoutes = require('./routes/doctors');
const labsRoutes = require('./routes/labs');
const inventoryRoutes = require('./routes/inventory');
const usersRoutes = require('./routes/users');
const shiftsRoutes = require('./routes/shifts');
const logsRoutes = require('./routes/logs');
const syncRoutes = require('./routes/sync');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Compression
app.use(compression());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000 // limit each IP to 1000 requests per windowMs
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', async (req, res) => {
  const dbStatus = getConnectionStatus();
  const dbTest = await testConnection();
  
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      connected: dbTest.success,
      serverTime: dbTest.serverTime,
      databaseName: dbTest.databaseName
    }
  });
});

// Connection status endpoint (for real-time monitoring)
app.get('/api/connection-status', async (req, res) => {
  try {
    const status = getConnectionStatus();
    const test = await testConnection();
    
    res.json({
      success: test.success,
      status: status,
      serverTime: test.serverTime,
      databaseName: test.databaseName,
      error: test.error || null
    });
  } catch (error) {
    res.json({
      success: false,
      status: 'error',
      error: error.message
    });
  }
});

// Detect SQL Server instances on the network
app.get('/api/detect-servers', async (req, res) => {
  try {
    // This would typically use SQL Server Browser service
    // For now, return a message explaining manual configuration
    res.json({
      success: true,
      message: 'SQL Server auto-detection requires SQL Server Browser service to be running.',
      hint: 'Enter server address manually (e.g., localhost\\SQLEXPRESS or 192.168.1.100,1433)',
      commonInstances: [
        'localhost\\SQLEXPRESS',
        'localhost',
        '.\\SQLEXPRESS',
        '(local)\\SQLEXPRESS'
      ]
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API routes
app.use('/api/settings', settingsRoutes);
app.use('/api/patients', patientsRoutes);
app.use('/api/visits', visitsRoutes);
app.use('/api/tests', testsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/doctors', doctorsRoutes);
app.use('/api/labs', labsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/shifts', shiftsRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/sync', syncRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  await closePool();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully...');
  await closePool();
  process.exit(0);
});

// Start server
async function startServer() {
  try {
    // Initialize database connection
    console.log('🔄 Initializing database connection...');
    await initializePool();
    
    // Start listening
    app.listen(PORT, () => {
      console.log(`✅ Lab Harmony API server running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`🔗 API endpoint: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    console.log('⚠️ Server starting without database connection. Will retry on requests.');
    
    // Start anyway - connection will be retried on requests
    app.listen(PORT, () => {
      console.log(`⚠️ Lab Harmony API server running on port ${PORT} (no DB connection)`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
    });
  }
}

startServer();