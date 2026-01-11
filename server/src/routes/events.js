const express = require('express');
const { pool } = require('../db');

const router = express.Router();

// Get all events
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM events ORDER BY start_time ASC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Get single event
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching event:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
});

// Create event with optional reminder
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { title, description, start_time, end_time, reminder_minutes, reminder_email } = req.body;

    await client.query('BEGIN');

    const eventResult = await client.query(
      `INSERT INTO events (title, description, start_time, end_time)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [title, description, start_time, end_time]
    );
    const event = eventResult.rows[0];

    // Create reminder if specified
    if (reminder_minutes && reminder_email) {
      const reminderTime = new Date(new Date(start_time).getTime() - reminder_minutes * 60 * 1000);
      await client.query(
        `INSERT INTO reminders (event_id, reminder_time, email)
         VALUES ($1, $2, $3)`,
        [event.id, reminderTime, reminder_email]
      );
    }

    await client.query('COMMIT');
    res.status(201).json(event);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating event:', error);
    res.status(500).json({ error: 'Failed to create event' });
  } finally {
    client.release();
  }
});

// Update event
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, start_time, end_time } = req.body;

    const result = await pool.query(
      `UPDATE events
       SET title = $1, description = $2, start_time = $3, end_time = $4
       WHERE id = $5
       RETURNING *`,
      [title, description, start_time, end_time, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
});

// Delete event
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      'DELETE FROM events WHERE id = $1 RETURNING *',
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ message: 'Event deleted' });
  } catch (error) {
    console.error('Error deleting event:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

// Get settings
router.get('/settings/email', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT value FROM settings WHERE key = 'notification_email'"
    );
    res.json({ email: result.rows[0]?.value || '' });
  } catch (error) {
    console.error('Error fetching settings:', error);
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

// Update settings
router.put('/settings/email', async (req, res) => {
  try {
    const { email } = req.body;
    await pool.query(
      `INSERT INTO settings (key, value) VALUES ('notification_email', $1)
       ON CONFLICT (key) DO UPDATE SET value = $1`,
      [email]
    );
    res.json({ email });
  } catch (error) {
    console.error('Error updating settings:', error);
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

module.exports = router;
