const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const config = require('../config');

// Ensure data directory exists
const dbDir = path.dirname(config.dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new DatabaseSync(config.dbPath);

function initDb() {
  // 1. Inquiries Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      stage TEXT,
      problem TEXT,
      details TEXT,
      status TEXT DEFAULT 'NEW',
      lead_score INTEGER DEFAULT 0,
      notes TEXT,
      ip_address TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // 2. Consultation Requests & AI Scopes Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS consultation_requests (
      id TEXT PRIMARY KEY,
      client_name TEXT NOT NULL,
      email TEXT NOT NULL,
      company_name TEXT,
      domain TEXT,
      pain_points TEXT,
      budget TEXT,
      plan_json TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // 3. Newsletter Subscribers Table
  db.exec(`
    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );
  `);

  // 4. Workflow Simulation & Execution Audits
  db.exec(`
    CREATE TABLE IF NOT EXISTS workflow_audits (
      id TEXT PRIMARY KEY,
      workflow_name TEXT NOT NULL,
      status TEXT NOT NULL,
      input_data TEXT,
      output_data TEXT,
      execution_time_ms INTEGER,
      created_at TEXT NOT NULL
    );
  `);

  // 5. Admin Users
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      created_at TEXT NOT NULL
    );
  `);

  // Seed default admin if none exists
  const checkAdminStmt = db.prepare('SELECT id FROM admin_users WHERE email = ?');
  const existingAdmin = checkAdminStmt.get('admin@techkilla.com');
  if (!existingAdmin) {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync('admin123', salt);
    const insertAdmin = db.prepare(`
      INSERT INTO admin_users (id, email, password_hash, role, created_at)
      VALUES (?, ?, ?, ?, ?)
    `);
    insertAdmin.run(
      'admin-root-01',
      'admin@techkilla.com',
      hash,
      'superadmin',
      new Date().toISOString()
    );
    console.log('[Database] Default superadmin user created: admin@techkilla.com / admin123');
  }

  console.log('[Database] TechKilla SQLite Database schema verified and initialized.');
}

module.exports = {
  db,
  initDb,
};
