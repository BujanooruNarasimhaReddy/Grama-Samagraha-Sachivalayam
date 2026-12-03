const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

module.exports = {
  PORT: Number(process.env.PORT || 5000),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: Number(process.env.DB_PORT || 3306),
  DB_USER: process.env.DB_USER || 'root',
  DB_PASSWORD: process.env.DB_PASSWORD || '',
  DB_NAME: process.env.DB_NAME || 'grama_samagra_sachivalayam',
  DB_FALLBACK_SQLITE: process.env.DB_FALLBACK_SQLITE !== 'false',
  JWT_SECRET: process.env.JWT_SECRET || 'grama-samagra-sachivalayam-secret-2026',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  DATA_ENCRYPTION_KEY: process.env.DATA_ENCRYPTION_KEY || 'gss-32-byte-aes-256-gcm-secret!',
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',
  UPLOADS_DIR: path.join(__dirname, '../../uploads')
};
