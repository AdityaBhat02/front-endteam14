import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/bookings — ?user_id= for customer view, no param = all (admin)
router.get('/', async (req, res) => {
  try {
    const { user_id } = req.query;
    let query = `
      SELECT bk.*,
             u.name AS user_name, u.email AS user_email, u.phone AS user_phone,
             pl.plot_number, pl.area_sqft, pl.facing, pl.price,
             pr.project_name, pr.location AS project_location,
             pay.payment_id, pay.amount AS payment_amount,
             pay.payment_method, pay.payment_status, pay.payment_date
      FROM bookings bk
      LEFT JOIN users u ON u.user_id = bk.user_id
      LEFT JOIN plots pl ON pl.plot_id = bk.plot_id
      LEFT JOIN projects pr ON pr.project_id = pl.project_id
      LEFT JOIN payments pay ON pay.booking_id = bk.booking_id
      WHERE 1=1
    `;
    const params = [];
    if (user_id) { query += ' AND bk.user_id = ?'; params.push(user_id); }
    query += ' ORDER BY bk.booking_date DESC';

    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// GET /api/bookings/builder/:project_id — bookings for a builder's project
router.get('/builder/:project_id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT bk.*,
              u.name AS user_name, u.email AS user_email, u.phone AS user_phone,
              pl.plot_number, pl.area_sqft, pl.facing, pl.price,
              pay.payment_status, pay.amount AS payment_amount
       FROM bookings bk
       LEFT JOIN users u ON u.user_id = bk.user_id
       LEFT JOIN plots pl ON pl.plot_id = bk.plot_id
       LEFT JOIN payments pay ON pay.booking_id = bk.booking_id
       WHERE pl.project_id = ?
       ORDER BY bk.booking_date DESC`,
      [req.params.project_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch builder bookings' });
  }
});

// POST /api/bookings — create booking, set plot to BLOCKED, log action
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { user_id, plot_id } = req.body;
    if (!user_id || !plot_id) {
      return res.status(400).json({ error: 'user_id and plot_id are required' });
    }

    await conn.beginTransaction();

    // Check plot is still AVAILABLE
    const [plots] = await conn.execute('SELECT * FROM plots WHERE plot_id = ? FOR UPDATE', [plot_id]);
    if (plots.length === 0) throw new Error('Plot not found');
    if (plots[0].status !== 'AVAILABLE') {
      await conn.rollback();
      return res.status(409).json({ error: 'Plot is no longer available' });
    }

    const today = new Date().toISOString().split('T')[0];
    const [bookResult] = await conn.execute(
      'INSERT INTO bookings (user_id, plot_id, booking_date, booking_status) VALUES (?, ?, ?, ?)',
      [user_id, plot_id, today, 'PENDING']
    );

    // Set plot to BLOCKED
    await conn.execute('UPDATE plots SET status = ? WHERE plot_id = ?', ['BLOCKED', plot_id]);

    // Log action
    await conn.execute(
      'INSERT INTO transaction_logs (user_id, action) VALUES (?, ?)',
      [user_id, `Booked plot #${plot_id} (booking #${bookResult.insertId})`]
    );

    await conn.commit();

    const [rows] = await pool.execute('SELECT * FROM bookings WHERE booking_id = ?', [bookResult.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: err.message || 'Failed to create booking' });
  } finally {
    conn.release();
  }
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['PENDING', 'CONFIRMED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status' });
    }
    // If cancelling, release the plot back to AVAILABLE
    if (status === 'CANCELLED') {
      const [booking] = await pool.execute('SELECT plot_id FROM bookings WHERE booking_id = ?', [req.params.id]);
      if (booking.length > 0) {
        await pool.execute('UPDATE plots SET status = ? WHERE plot_id = ?', ['AVAILABLE', booking[0].plot_id]);
      }
    }
    await pool.execute('UPDATE bookings SET booking_status = ? WHERE booking_id = ?', [status, req.params.id]);
    const [rows] = await pool.execute('SELECT * FROM bookings WHERE booking_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update booking status' });
  }
});

export default router;
