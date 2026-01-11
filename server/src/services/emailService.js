const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendReminderEmail(to, eventTitle, eventTime) {
  const formattedTime = new Date(eventTime).toLocaleString();

  const mailOptions = {
    from: process.env.SMTP_USER,
    to,
    subject: `Reminder: ${eventTitle}`,
    text: `This is a reminder for your upcoming event:\n\n${eventTitle}\nScheduled for: ${formattedTime}`,
    html: `
      <h2>Event Reminder</h2>
      <p>This is a reminder for your upcoming event:</p>
      <h3>${eventTitle}</h3>
      <p><strong>Scheduled for:</strong> ${formattedTime}</p>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Reminder email sent to ${to} for event: ${eventTitle}`);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

module.exports = { sendReminderEmail };
