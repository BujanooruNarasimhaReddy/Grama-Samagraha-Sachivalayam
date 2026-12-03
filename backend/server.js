const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const apiRoutes = require('./routes/apiRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Security & Parsing Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Rate Limiter for Auth endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  message: { success: false, message: 'Too many authentication attempts. Please try again shortly.' }
});

// Static uploads directory
app.use('/uploads', express.static(env.UPLOADS_DIR));

// Health check
app.get('/api/health-check', (_req, res) => {
  res.json({
    success: true,
    app: 'GRAMA SAMAGRAHA SACHIVALAYAM APP API',
    status: 'UP',
    dbMode: db.getMode(),
    timestamp: new Date().toISOString()
  });
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api', apiRoutes);

// 404 Handler
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

app.use(errorHandler);

async function startServer() {
  try {
    await db.initDatabase();
    app.listen(env.PORT, () => {
      console.log(`====================================================================`);
      console.log(`  GRAMA SAMAGRAHA SACHIVALAYAM APP - Backend API Running`);
      console.log(`  URL: http://localhost:${env.PORT}  |  Database Mode: ${db.getMode().toUpperCase()}`);
      console.log(`====================================================================`);
    });
  } catch (err) {
    console.error('Fatal startup error:', err);
    process.exit(1);
  }
}

startServer();
