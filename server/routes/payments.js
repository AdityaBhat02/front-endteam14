import express from 'express';
import pool from '../db.js';

const router = express.Router();

// GET /api/payments — ?booking_id= or all
router.get('/', async (req, res) => {
  try {
    const { booking_id } = req.query;
    let query = `
      SELECT pay.*,
             bk.booking_status, bk.booking_date,
             u.name AS user_name, u.email AS user_email,
             pl.plot_number, pl.price AS plot_price,
             pr.project_name
      FROM payments pay
      LEFT JOIN bookings bk ON bk.booking_id = pay.booking_id
      LEFT JOIN users u ON u.user_id = bk.user_id
      LEFT JOIN plots pl ON pl.plot_id = bk.plot_id
      LEFT JOIN projects pr ON pr.project_id = pl.project_id
      WHERE 1=1
    `;
    const params = [];
    if (booking_id) { query += ' AND pay.booking_id = ?'; params.push(booking_id); }
    query += ' ORDER BY pay.payment_date DESC';

    const [rows] = await pool.execute(query, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
});

// POST /api/payments — create payment record
router.post('/', async (req, res) => {
  try {
    const { booking_id, amount, payment_method } = req.body;
    if (!booking_id || !amount || !payment_method) {
      return res.status(400).json({ error: 'booking_id, amount, and payment_method are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO payments (booking_id, amount, payment_method, payment_status) VALUES (?, ?, ?, ?)',
      [booking_id, amount, payment_method, 'PENDING']
    );
    const [rows] = await pool.execute('SELECT * FROM payments WHERE payment_id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create payment' });
  }
});

// PATCH /api/payments/:id/status — COMPLETED → plot=SOLD + booking=CONFIRMED, FAILED → plot=AVAILABLE
router.patch('/:id/status', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { status, user_id } = req.body;
    if (!['PENDING', 'COMPLETED', 'FAILED'].includes(status)) {
      return res.status(400).json({ error: 'Invalid payment status' });
    }

    await conn.beginTransaction();

    const [payments] = await conn.execute(
      'SELECT pay.*, bk.plot_id, bk.user_id AS booking_user_id FROM payments pay JOIN bookings bk ON bk.booking_id = pay.booking_id WHERE pay.payment_id = ?',
      [req.params.id]
    );
    if (payments.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: 'Payment not found' });
    }

    const payment = payments[0];
    await conn.execute('UPDATE payments SET payment_status = ? WHERE payment_id = ?', [status, req.params.id]);

    if (status === 'COMPLETED') {
      await conn.execute('UPDATE plots SET status = ? WHERE plot_id = ?', ['SOLD', payment.plot_id]);
      await conn.execute('UPDATE bookings SET booking_status = ? WHERE booking_id = ?', ['CONFIRMED', payment.booking_id]);
      await conn.execute(
        'INSERT INTO transaction_logs (user_id, action) VALUES (?, ?)',
        [payment.booking_user_id, `Payment COMPLETED for booking #${payment.booking_id} — plot #${payment.plot_id} SOLD`]
      );
    } else if (status === 'FAILED') {
      await conn.execute('UPDATE plots SET status = ? WHERE plot_id = ?', ['AVAILABLE', payment.plot_id]);
      await conn.execute('UPDATE bookings SET booking_status = ? WHERE booking_id = ?', ['CANCELLED', payment.booking_id]);
      await conn.execute(
        'INSERT INTO transaction_logs (user_id, action) VALUES (?, ?)',
        [payment.booking_user_id, `Payment FAILED for booking #${payment.booking_id} — plot #${payment.plot_id} released`]
      );
    }

    await conn.commit();
    const [rows] = await pool.execute('SELECT * FROM payments WHERE payment_id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to update payment status' });
  } finally {
    conn.release();
  }
});

export default router;
