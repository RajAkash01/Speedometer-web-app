import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

router.get('/history', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);
    const result = await pool.query(
      'SELECT id, speed, timestamp FROM speed_data ORDER BY timestamp DESC LIMIT $1',
      [limit]
    );
    res.json(result.rows.reverse());
  } catch (err) {
    console.error('[API] Error fetching history:', err.message);
    res.status(500).json({ error: 'Failed to fetch speed history' });
  }
});

router.get('/latest', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, speed, timestamp FROM speed_data ORDER BY timestamp DESC LIMIT 1'
    );
    res.json(result.rows[0] || null);
  } catch (err) {
    console.error('[API] Error fetching latest:', err.message);
    res.status(500).json({ error: 'Failed to fetch latest speed' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { speed } = req.body;
    if (speed === undefined || speed < 0 || speed > 240) {
      return res.status(400).json({ error: 'Speed must be between 0 and 240' });
    }
    const result = await pool.query(
      'INSERT INTO speed_data (speed) VALUES ($1) RETURNING id, speed, timestamp',
      [speed]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('[API] Error inserting speed:', err.message);
    res.status(500).json({ error: 'Failed to insert speed data' });
  }
});

export default router;
