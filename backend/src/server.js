const app = require('./app');
const config = require('./config');
const { initDb } = require('./db/database');

// Initialize database schema and seed defaults
initDb();

const server = app.listen(config.port, () => {
  console.log('====================================================');
  console.log(`⚡ TechKilla Backend Engine running on port ${config.port}`);
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Health Check: http://localhost:${config.port}/api/v1/health`);
  console.log(`   API Index:    http://localhost:${config.port}/api`);
  console.log(`   Landing Page: http://localhost:${config.port}/`);
  console.log('====================================================');
});

// Graceful Shutdown
function handleShutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Gracefully closing HTTP server...`);
  server.close(() => {
    console.log('[Server] HTTP connections closed. Process terminating safely.');
    process.exit(0);
  });

  // Force close if open connections take too long
  setTimeout(() => {
    console.error('[Server] Forcing shutdown after timeout.');
    process.exit(1);
  }, 5000);
}

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));
