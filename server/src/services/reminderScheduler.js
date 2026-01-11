const cron = require('node-cron');
const { pool } = require('../db');
const { sendReminderEmail } = require('./emailService');

function startReminderScheduler() {
  // Run every minute to check for due reminders
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();

      // Find unsent reminders that are due
      const result = await pool.query(
        `SELECT r.id, r.email, e.title, e.start_time
         FROM reminders r
         JOIN events e ON r.event_id = e.id
         WHERE r.sent = FALSE AND r.reminder_time <= $1`,
        [now]
      );

      for (const reminder of result.rows) {
        const success = await sendReminderEmail(
          reminder.email,
          reminder.title,
          reminder.start_time
        );

        if (success) {
          // Mark reminder as sent
          await pool.query(
            'UPDATE reminders SET sent = TRUE WHERE id = $1',
            [reminder.id]
          );
        }
      }

      if (result.rows.length > 0) {
        console.log(`Processed ${result.rows.length} reminder(s)`);
      }
    } catch (error) {
      console.error('Error processing reminders:', error);
    }
  });

  console.log('Reminder scheduler started');
}

module.exports = { startReminderScheduler };
