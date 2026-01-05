const express = require('express');
const { db } = require('../database/db');
const authMiddleware = require('../middleware/auth');
const { checkRole } = require('../middleware/role');

const router = express.Router();

// GET /users (Admin Only)
router.get('/', authMiddleware, checkRole('admin'), (req, res, next) => {
  db.all(
    'SELECT id, username, role, created_at FROM users ORDER BY id',
    [],
    (err, users) => {
      if (err) {
        next(err);
        return;
      }
      res.json({ users });
    }
  );
});

// DELETE /users/:id (Admin Only)
router.delete('/:id', authMiddleware, checkRole('admin'), (req, res, next) => {
  const userId = parseInt(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({ error: 'Invalid user ID' });
  }

  // Prevent admin from deleting themselves
  if (userId === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  db.run('DELETE FROM users WHERE id = ?', [userId], function(err) {
    if (err) {
      next(err);
      return;
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(204).end();
  });
});

module.exports = router;
