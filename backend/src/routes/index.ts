import express from 'express';
import authRoutes from './auth';
import adminRoutes from './admin';
import customerRoutes from './customer';
import sdkRoutes from './sdk';

const router = express.Router();

// Frontend API routes
router.use('/api', authRoutes);
router.use('/api/v1/admin', adminRoutes);
router.use('/api/v1/customer', customerRoutes);

// SDK API routes
router.use('/sdk', sdkRoutes);

// Root route
router.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'License Management API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      api_docs: '/api-docs',
      auth: '/api/auth',
      admin: '/api/v1/admin',
      customer: '/api/v1/customer',
      sdk: '/sdk'
    },
    timestamp: new Date().toISOString()
  });
});

// Health check
router.get('/health', async (req, res) => {
  try {
    // Check for maintenance mode
    const maintenanceMode = process.env.MAINTENANCE_MODE === 'true';
    if (maintenanceMode) {
      return res.status(503).json({
        success: false,
        status: 'maintenance',
        message: 'Scheduled maintenance in progress',
        timestamp: new Date().toISOString(),
        services: {
          database: 'operational',
          api: 'operational'
        }
      });
    }

    // Check database connection
    const sequelize = require('../config/database').default;
    await sequelize.authenticate();
    
    // Check if we can query a simple table
    const { User } = require('../models');
    await User.findOne({ limit: 1 });
    
    res.json({
      success: true,
      status: 'operational',
      message: 'All systems operational',
      timestamp: new Date().toISOString(),
      services: {
        database: 'operational',
        api: 'operational'
      }
    });
  } catch (error) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      message: 'Some services are experiencing issues',
      timestamp: new Date().toISOString(),
      services: {
        database: 'error',
        api: 'operational'
      },
      error: error.message
    });
  }
});

// Toggle maintenance mode (for testing)
router.post('/health/maintenance', (req, res) => {
  const { enabled } = req.body;
  process.env.MAINTENANCE_MODE = enabled ? 'true' : 'false';
  
  res.json({
    success: true,
    message: `Maintenance mode ${enabled ? 'enabled' : 'disabled'}`,
    maintenanceMode: enabled
  });
});

export default router;


