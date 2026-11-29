const express = require('express');
const { db } = require('../db/database');
const config = require('../config');

const router = express.Router();

router.get('/', (req, res) => {
  let dbStatus = 'connected';
  try {
    const test = db.prepare('SELECT 1 as alive').get();
    if (!test || test.alive !== 1) {
      dbStatus = 'degraded';
    }
  } catch (err) {
    dbStatus = `error: ${err.message}`;
  }

  const memory = process.memoryUsage();

  res.json({
    success: true,
    service: 'TechKilla AI Automation Engine',
    version: '1.0.0',
    environment: config.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    database: {
      status: dbStatus,
      type: 'SQLite (Native Node 22 Engine)',
      path: config.dbPath,
    },
    system: {
      nodeVersion: process.version,
      platform: process.platform,
      memoryUsageMb: {
        rss: Math.round(memory.rss / 1024 / 1024),
        heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
      },
    },
  });
});

module.exports = router;
