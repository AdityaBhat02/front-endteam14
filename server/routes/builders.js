import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/builders
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT b.*, COUNT(p.project_id) AS total_projects
       FROM builders b
       LEFT JOIN projects p ON p.builder_id = b.builder_id
       GROUP BY b.builder_id
       ORDER BY b.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch builders' });
  }
});

// GET /api/builders/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM builders WHERE builder_id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Builder not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch builder' });
  }
});

export default router;
