import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/transactions — ?user_id= or all (admin)
router.get('/', async (req, res) => {
  try {
    const { user_id, limit = 50 } = req.query;
    let query = `
      SELECT tl.*, u.name AS user_name, u.email AS user_email, u.role AS user_role
      FROM transaction_logs tl
      LEFT JOIN users u ON u.user_id = tl.user_id
      WHERE 1=1
    `;
    const params = [];
    if (user_id) { query += ' AND tl.user_id = ?'; params.push(user_id); }
    query += ` ORDER BY tl.created_at DESC LIMIT ${parseInt(limit)}`;

    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch transaction logs' });
  }
});

export default router;
