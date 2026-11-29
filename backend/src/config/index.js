const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../../.env') });

const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  
  // Security
  adminApiKey: process.env.ADMIN_API_KEY || 'techkilla-secret-admin-key-2026',
  jwtSecret: process.env.JWT_SECRET || 'techkilla-super-secret-jwt-key-2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  
  // Database
  dbPath: process.env.DB_PATH || path.resolve(__dirname, '../../data/techkilla.db'),
  
  // CORS
  corsOrigin: process.env.CORS_ORIGIN || '*',
  
  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 mins
  rateLimitMax: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  
  // AI Keys (Optional - Heuristic intelligence engine is built-in as reliable fallback)
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  
  // Notifications & Webhooks
  notificationEmail: process.env.NOTIFICATION_EMAIL || 'contact@techkilla.com',
  notificationWebhookUrl: process.env.NOTIFICATION_WEBHOOK_URL || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
};

module.exports = config;
