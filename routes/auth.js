const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database/db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /auth/register
router.post('/register', async (req, res, next) => {
  try {
    const { username, password } = req.body;

    // Validation
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const cleanUsername = username.trim();

    // Check if username exists
    db.get('SELECT id FROM users WHERE username = ?', [cleanUsername], async (err, row) => {
      if (err) {
        next(err);
        return;
      }

      if (row) {
        return res.status(400).json({ error: 'Username already exists' });
      }

      try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        db.run(
          'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
          [cleanUsername, hashedPassword, 'user'],
          function(err) {
            if (err) {
              next(err);
              return;
            }

            res.status(201).json({
              message: 'User registered successfully',
              user: {
                id: this.lastID,
                username: cleanUsername,
                role: 'user'
              }
            });
          }
        );
      } catch (hashErr) {
        next(hashErr);
      }
    });
  } catch (err) {
    next(err);
  }
});

// POST /auth/login
router.post('/login', (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  db.get('SELECT * FROM users WHERE username = ?', [username.trim()], async (err, user) => {
    if (err) {
      next(err);
      return;
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    try {
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, username: user.username, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: '1h' }
      );

      res.json({
        message: 'Login successful',
        token,
        expiresIn: 3600,
        user: {
          id: user.id,
          username: user.username,
          role: user.role
        }
      });
    } catch (compareErr) {
      next(compareErr);
    }
  });
});

// GET /auth/me (Protected)
router.get('/me', authMiddleware, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      username: req.user.username,
      role: req.user.role
    }
  });
});

module.exports = router;
