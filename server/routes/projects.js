import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/projects — all with builder name + plot stats
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT pr.*,
              b.builder_name,
              b.email AS builder_email,
              b.phone AS builder_phone,
              COUNT(pl.plot_id) AS actual_plot_count,
              SUM(pl.status = 'AVAILABLE') AS available_plots,
              SUM(pl.status = 'BLOCKED') AS blocked_plots,
              SUM(pl.status = 'SOLD') AS sold_plots
       FROM projects pr
       LEFT JOIN builders b ON b.builder_id = pr.builder_id
       LEFT JOIN plots pl ON pl.project_id = pr.project_id
       GROUP BY pr.project_id
       ORDER BY pr.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// GET /api/projects/:id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT pr.*,
              b.builder_name,
              b.email AS builder_email,
              b.phone AS builder_phone,
              COUNT(pl.plot_id) AS actual_plot_count,
              SUM(pl.status = 'AVAILABLE') AS available_plots,
              SUM(pl.status = 'BLOCKED') AS blocked_plots,
              SUM(pl.status = 'SOLD') AS sold_plots
       FROM projects pr
       LEFT JOIN builders b ON b.builder_id = pr.builder_id
       LEFT JOIN plots pl ON pl.project_id = pr.project_id
       WHERE pr.project_id = ?
       GROUP BY pr.project_id`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Project not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project' });
  }
});

// POST /api/projects — create new project
router.post('/', async (req, res) => {
  try {
    const { builder_id, project_name, location, total_plots } = req.body;
    if (!builder_id || !project_name) {
      return res.status(400).json({ error: 'builder_id and project_name are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO projects (builder_id, project_name, location, total_plots) VALUES (?, ?, ?, ?)',
      [builder_id, project_name, location || null, total_plots || null]
    );
    const [rows] = await pool.execute('SELECT * FROM projects WHERE project_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create project' });
  }
});

// PUT /api/projects/:id — update project
router.put('/:id', async (req, res) => {
  try {
    const { project_name, location, total_plots } = req.body;
    await pool.execute(
      'UPDATE projects SET project_name = ?, location = ?, total_plots = ? WHERE project_id = ?',
      [project_name, location, total_plots, req.params.id]
    );
    const [rows] = await pool.execute('SELECT * FROM projects WHERE project_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update project' });
  }
});

export default router;
