const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db/database');
const { inquiryLimiter } = require('../middleware/rateLimiter');
const { requireAdminAuth } = require('../middleware/auth');
const { calculateLeadScore } = require('../services/leadScoringService');
const { notifyNewInquiry } = require('../services/notificationService');

const router = express.Router();

// POST /api/v1/inquiries (Public landing page contact form)
router.post('/', inquiryLimiter, async (req, res, next) => {
  try {
    const { name, email, company, stage, problem, details } = req.body;

    // Validation
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ success: false, error: 'Full name is required.' });
    }
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'A valid email address is required.' });
    }

    const inquiryId = uuidv4();
    const now = new Date().toISOString();
    const cleanInquiry = {
      id: inquiryId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      company: (company || '').trim(),
      stage: (stage || 'Exploring an idea').trim(),
      problem: (problem || 'General Consultation').trim(),
      details: (details || '').trim(),
    };

    // Calculate lead score & factor breakdown
    const leadAnalysis = calculateLeadScore(cleanInquiry);

    // Get client IP
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';

    // Insert into SQLite
    const insertStmt = db.prepare(`
      INSERT INTO inquiries (
        id, name, email, company, stage, problem, details,
        status, lead_score, notes, ip_address, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertStmt.run(
      cleanInquiry.id,
      cleanInquiry.name,
      cleanInquiry.email,
      cleanInquiry.company,
      cleanInquiry.stage,
      cleanInquiry.problem,
      cleanInquiry.details,
      'NEW',
      leadAnalysis.score,
      `Priority: ${leadAnalysis.priority}. Factors: ${leadAnalysis.factors.join(', ')}`,
      ip.toString(),
      now,
      now
    );

    // Asynchronously dispatch notification
    notifyNewInquiry(cleanInquiry, leadAnalysis).catch(err => {
      console.error('[Inquiry Route] Notification error:', err.message);
    });

    return res.status(201).json({
      success: true,
      message: 'Thank you. Your message has been received and our engineering team will follow up within 24 hours.',
      inquiryId: cleanInquiry.id,
      priority: leadAnalysis.priority,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/inquiries (Admin listing with filters & pagination)
router.get('/', requireAdminAuth, (req, res, next) => {
  try {
    const { status, problem, stage, search, limit = 50, offset = 0 } = req.query;

    let query = 'SELECT * FROM inquiries WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (problem) {
      query += ' AND problem = ?';
      params.push(problem);
    }
    if (stage) {
      query += ' AND stage = ?';
      params.push(stage);
    }
    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ? OR company LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const rows = db.prepare(query).all(...params);
    const totalCount = db.prepare('SELECT COUNT(*) as count FROM inquiries').get().count;

    return res.json({
      success: true,
      data: rows,
      meta: {
        total: totalCount,
        limit: parseInt(limit, 10),
        offset: parseInt(offset, 10),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/inquiries/:id (Admin get single inquiry)
router.get('/:id', requireAdminAuth, (req, res, next) => {
  try {
    const inquiry = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id);
    if (!inquiry) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }
    return res.json({ success: true, data: inquiry });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/inquiries/:id (Admin update status or notes)
router.patch('/:id', requireAdminAuth, (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const existing = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }

    const updates = [];
    const params = [];

    if (status) {
      updates.push('status = ?');
      params.push(status);
    }
    if (notes !== undefined) {
      updates.push('notes = ?');
      params.push(notes);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, error: 'No fields provided to update.' });
    }

    updates.push('updated_at = ?');
    params.push(new Date().toISOString());
    params.push(req.params.id);

    db.prepare(`UPDATE inquiries SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(req.params.id);
    return res.json({ success: true, message: 'Inquiry updated successfully', data: updated });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/inquiries/:id (Admin delete inquiry)
router.delete('/:id', requireAdminAuth, (req, res, next) => {
  try {
    const existing = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inquiry not found.' });
    }

    db.prepare('DELETE FROM inquiries WHERE id = ?').run(req.params.id);
    return res.json({ success: true, message: 'Inquiry deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
