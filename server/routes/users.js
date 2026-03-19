import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/users — all users (admin)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT user_id, name, email, role, phone, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT user_id, name, email, role, phone, created_at FROM users WHERE user_id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// PATCH /api/users/:id — update profile
router.patch('/:id', async (req, res) => {
  try {
    const { name, phone } = req.body;
    await pool.execute(
      'UPDATE users SET name = ?, phone = ? WHERE user_id = ?',
      [name, phone, req.params.id]
    );
    const [rows] = await pool.execute(
      'SELECT user_id, name, email, role, phone, created_at FROM users WHERE user_id = ?',
      [req.params.id]
    );
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

export default router;
