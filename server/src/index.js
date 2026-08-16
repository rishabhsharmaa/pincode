require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const healthRoutes = require('./routes/health');
const pincodeRoutes = require('./routes/pincodes');
const areaRoutes = require('./routes/areas');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/pincodes', pincodeRoutes);
app.use('/api/areas', areaRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    name: 'Bangalore Pincode Explorer API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      pincodes: '/api/pincodes',
      pincodeDetail: '/api/pincodes/:pincode',
      stats: '/api/pincodes/stats',
      areaSearch: '/api/areas?search=',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Bangalore Pincode Explorer API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
  console.log(`   Pincodes:     http://localhost:${PORT}/api/pincodes`);
  console.log(`   Area search:  http://localhost:${PORT}/api/areas?search=koramangala\n`);
});
