const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db/database');

const router = express.Router();

router.post('/subscribe', (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, error: 'A valid email address is required.' });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check existing
    const existing = db.prepare('SELECT id, is_active FROM newsletter_subscribers WHERE email = ?').get(cleanEmail);
    if (existing) {
      if (!existing.is_active) {
        db.prepare('UPDATE newsletter_subscribers SET is_active = 1 WHERE email = ?').run(cleanEmail);
        return res.json({ success: true, message: 'Subscription reactivated!' });
      }
      return res.json({ success: true, message: 'You are already subscribed to TechKilla insights.' });
    }

    db.prepare(`
      INSERT INTO newsletter_subscribers (id, email, is_active, created_at)
      VALUES (?, ?, 1, ?)
    `).run(uuidv4(), cleanEmail, new Date().toISOString());

    return res.status(201).json({
      success: true,
      message: 'Successfully subscribed to TechKilla insights & automation briefs.',
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
