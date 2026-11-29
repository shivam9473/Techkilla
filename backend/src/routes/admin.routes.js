const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../db/database');
const { requireAdminAuth } = require('../middleware/auth');
const config = require('../config');

const router = express.Router();

// POST /api/v1/admin/login
router.post('/login', (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password required.' });
    }

    const user = db.prepare('SELECT * FROM admin_users WHERE email = ?').get(email.trim().toLowerCase());
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }

    const isValid = bcrypt.compareSync(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials.' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/admin/stats
router.get('/stats', requireAdminAuth, (req, res, next) => {
  try {
    const totalInquiries = db.prepare('SELECT COUNT(*) as count FROM inquiries').get().count;
    const newInquiries = db.prepare("SELECT COUNT(*) as count FROM inquiries WHERE status = 'NEW'").get().count;
    const avgScore = db.prepare('SELECT AVG(lead_score) as avg FROM inquiries').get().avg || 0;
    
    const problemBreakdown = db.prepare(`
      SELECT problem, COUNT(*) as count FROM inquiries GROUP BY problem
    `).all();

    const stageBreakdown = db.prepare(`
      SELECT stage, COUNT(*) as count FROM inquiries GROUP BY stage
    `).all();

    const statusBreakdown = db.prepare(`
      SELECT status, COUNT(*) as count FROM inquiries GROUP BY status
    `).all();

    const totalConsultations = db.prepare('SELECT COUNT(*) as count FROM consultation_requests').get().count;
    const totalSubscribers = db.prepare('SELECT COUNT(*) as count FROM newsletter_subscribers WHERE is_active = 1').get().count;
    const totalWorkflowsRun = db.prepare('SELECT COUNT(*) as count FROM workflow_audits').get().count;

    return res.json({
      success: true,
      data: {
        totalInquiries,
        newInquiries,
        avgLeadScore: Math.round(avgScore),
        totalConsultations,
        totalSubscribers,
        totalWorkflowsRun,
        breakdown: {
          byProblem: problemBreakdown,
          byStage: stageBreakdown,
          byStatus: statusBreakdown,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
