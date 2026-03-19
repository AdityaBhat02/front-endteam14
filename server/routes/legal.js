import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/legal/:plot_id
router.get('/:plot_id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM legal_information WHERE plot_id = ?',
      [req.params.plot_id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'No legal information found for this plot' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch legal info' });
  }
});

// POST /api/legal — add legal info for a plot
router.post('/', async (req, res) => {
  try {
    const { plot_id, katha_type, rera_status, dc_conversion, document_url } = req.body;
    if (!plot_id) return res.status(400).json({ error: 'plot_id is required' });

    const [result] = await pool.execute(
      'INSERT INTO legal_information (plot_id, katha_type, rera_status, dc_conversion, document_url) VALUES (?, ?, ?, ?, ?)',
      [plot_id, katha_type || null, rera_status || null, dc_conversion || null, document_url || null]
    );
    const [rows] = await pool.execute('SELECT * FROM legal_information WHERE legal_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add legal info' });
  }
});

// PUT /api/legal/:id — update legal info
router.put('/:id', async (req, res) => {
  try {
    const { katha_type, rera_status, dc_conversion, document_url } = req.body;
    await pool.execute(
      'UPDATE legal_information SET katha_type = ?, rera_status = ?, dc_conversion = ?, document_url = ? WHERE legal_id = ?',
      [katha_type || null, rera_status || null, dc_conversion || null, document_url || null, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM legal_information WHERE legal_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update legal info' });
  }
});

export default router;
