import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/plots — support ?project_id=&status=&facing=&minPrice=&maxPrice=&minArea=&maxArea=
router.get('/', async (req, res) => {
  try {
    const { project_id, status, facing, minPrice, maxPrice, minArea, maxArea } = req.query;

    let query = `
      SELECT pl.*,
             pr.project_name,
             pr.location AS project_location,
             b.builder_name,
             li.katha_type,
             li.rera_status,
             li.dc_conversion,
             li.document_url
      FROM plots pl
      LEFT JOIN projects pr ON pr.project_id = pl.project_id
      LEFT JOIN builders b ON b.builder_id = pr.builder_id
      LEFT JOIN legal_information li ON li.plot_id = pl.plot_id
      WHERE 1=1
    `;
    const params = [];

    if (project_id) { query += ' AND pl.project_id = ?'; params.push(project_id); }
    if (status)     { query += ' AND pl.status = ?';     params.push(status); }
    if (facing)     { query += ' AND pl.facing = ?';     params.push(facing); }
    if (minPrice)   { query += ' AND pl.price >= ?';     params.push(minPrice); }
    if (maxPrice)   { query += ' AND pl.price <= ?';     params.push(maxPrice); }
    if (minArea)    { query += ' AND pl.area_sqft >= ?'; params.push(minArea); }
    if (maxArea)    { query += ' AND pl.area_sqft <= ?'; params.push(maxArea); }

    query += ' ORDER BY pl.created_at DESC';

    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch plots' });
  }
});

// GET /api/plots/:id — single plot with legal info
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT pl.*,
              pr.project_name,
              pr.location AS project_location,
              b.builder_name,
              li.legal_id,
              li.katha_type,
              li.rera_status,
              li.dc_conversion,
              li.document_url
       FROM plots pl
       LEFT JOIN projects pr ON pr.project_id = pl.project_id
       LEFT JOIN builders b ON b.builder_id = pr.builder_id
       LEFT JOIN legal_information li ON li.plot_id = pl.plot_id
       WHERE pl.plot_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Plot not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch plot' });
  }
});

// PATCH /api/plots/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['AVAILABLE', 'BLOCKED', 'SOLD'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Use AVAILABLE, BLOCKED, or SOLD' });
    }
    await pool.execute('UPDATE plots SET status = ? WHERE plot_id = ?', [status, req.params.id]);
    const [rows] = await pool.execute('SELECT * FROM plots WHERE plot_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update plot status' });
  }
});

// POST /api/plots — add new plot
router.post('/', async (req, res) => {
  try {
    const { project_id, plot_number, area_sqft, facing, price } = req.body;
    if (!project_id || !plot_number) {
      return res.status(400).json({ error: 'project_id and plot_number are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO plots (project_id, plot_number, area_sqft, facing, price) VALUES (?, ?, ?, ?, ?)',
      [project_id, plot_number, area_sqft || null, facing || null, price || null]
    );
    const [rows] = await pool.execute('SELECT * FROM plots WHERE plot_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create plot' });
  }
});

export default router;
