import { useState, useEffect } from 'react';
import * as api from '../api';

function Settings({ onClose }) {
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getNotificationEmail().then((savedEmail) => {
      if (savedEmail) setEmail(savedEmail);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.setNotificationEmail(email);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Failed to save settings');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Settings</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Default Notification Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
            />
            <small style={{ color: '#666', marginTop: '5px', display: 'block' }}>
              This email will be pre-filled when creating new events with reminders.
            </small>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {saved ? 'Saved!' : 'Save'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Settings;
