import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/analytics/summary — platform-wide stats for admin
router.get('/summary', async (req, res) => {
  try {
    const [[plotStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_plots,
        SUM(status = 'AVAILABLE') AS available_plots,
        SUM(status = 'BLOCKED') AS blocked_plots,
        SUM(status = 'SOLD') AS sold_plots,
        AVG(price) AS avg_plot_price,
        MIN(price) AS min_price,
        MAX(price) AS max_price
      FROM plots
    `);

    const [[bookingStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_bookings,
        SUM(booking_status = 'CONFIRMED') AS confirmed_bookings,
        SUM(booking_status = 'PENDING') AS pending_bookings,
        SUM(booking_status = 'CANCELLED') AS cancelled_bookings
      FROM bookings
    `);

    const [[paymentStats]] = await pool.execute(`
      SELECT
        COALESCE(SUM(CASE WHEN payment_status = 'COMPLETED' THEN amount ELSE 0 END), 0) AS total_revenue,
        COUNT(CASE WHEN payment_status = 'COMPLETED' THEN 1 END) AS completed_payments,
        COUNT(CASE WHEN payment_status = 'PENDING' THEN 1 END) AS pending_payments,
        COUNT(CASE WHEN payment_status = 'FAILED' THEN 1 END) AS failed_payments
      FROM payments
    `);

    const [[userStats]] = await pool.execute(`
      SELECT
        COUNT(*) AS total_users,
        SUM(role = 'CUSTOMER') AS customers,
        SUM(role = 'BUILDER') AS builders,
        SUM(role = 'ADMIN') AS admins
      FROM users
    `);

    const [[projectStats]] = await pool.execute(`
      SELECT COUNT(*) AS total_projects FROM projects
    `);

    res.json({
      plots: plotStats,
      bookings: bookingStats,
      payments: paymentStats,
      users: userStats,
      projects: projectStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analytics summary' });
  }
});

// GET /api/analytics/projects — per-project breakdown
router.get('/projects', async (req, res) => {
  try {
    const [rows] = await pool.execute(`
      SELECT
        pr.project_id,
        pr.project_name,
        pr.location,
        b.builder_name,
        pr.total_plots,
        COUNT(pl.plot_id) AS actual_plots,
        SUM(pl.status = 'AVAILABLE') AS available,
        SUM(pl.status = 'BLOCKED') AS blocked,
        SUM(pl.status = 'SOLD') AS sold,
        COALESCE(AVG(pl.price), 0) AS avg_price,
        COALESCE(SUM(CASE WHEN pl.status = 'SOLD' THEN pl.price ELSE 0 END), 0) AS revenue,
        COALESCE(SUM(CASE WHEN pay.payment_status = 'COMPLETED' THEN pay.amount ELSE 0 END), 0) AS confirmed_revenue
      FROM projects pr
      LEFT JOIN builders b ON b.builder_id = pr.builder_id
      LEFT JOIN plots pl ON pl.project_id = pr.project_id
      LEFT JOIN bookings bk ON bk.plot_id = pl.plot_id
      LEFT JOIN payments pay ON pay.booking_id = bk.booking_id
      GROUP BY pr.project_id
      ORDER BY revenue DESC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch project analytics' });
  }
});

export default router;
