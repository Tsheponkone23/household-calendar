import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import * as api from '../api';

function EventForm({ event, slot, onSave, onDelete, onClose }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [reminderMinutes, setReminderMinutes] = useState('');
  const [reminderEmail, setReminderEmail] = useState('');

  useEffect(() => {
    if (event) {
      setTitle(event.title || '');
      setDescription(event.description || '');
      setStartTime(formatDateTimeLocal(event.start_time));
      setEndTime(event.end_time ? formatDateTimeLocal(event.end_time) : '');
    } else if (slot) {
      setStartTime(formatDateTimeLocal(slot.start));
      setEndTime(formatDateTimeLocal(slot.end));
    }

    // Load saved notification email
    api.getNotificationEmail().then((email) => {
      if (email) setReminderEmail(email);
    });
  }, [event, slot]);

  function formatDateTimeLocal(date) {
    return format(new Date(date), "yyyy-MM-dd'T'HH:mm");
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    const eventData = {
      title,
      description,
      start_time: new Date(startTime).toISOString(),
      end_time: endTime ? new Date(endTime).toISOString() : null,
    };

    if (reminderMinutes && reminderEmail) {
      eventData.reminder_minutes = parseInt(reminderMinutes, 10);
      eventData.reminder_email = reminderEmail;
    }

    onSave(eventData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{event ? 'Edit Event' : 'New Event'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">Start Time</label>
            <input
              type="datetime-local"
              id="startTime"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">End Time</label>
            <input
              type="datetime-local"
              id="endTime"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>

          {!event && (
            <>
              <div className="form-group">
                <label htmlFor="reminderMinutes">Remind me before</label>
                <select
                  id="reminderMinutes"
                  value={reminderMinutes}
                  onChange={(e) => setReminderMinutes(e.target.value)}
                >
                  <option value="">No reminder</option>
                  <option value="5">5 minutes</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="1440">1 day</option>
                </select>
              </div>

              {reminderMinutes && (
                <div className="form-group">
                  <label htmlFor="reminderEmail">Reminder Email</label>
                  <input
                    type="email"
                    id="reminderEmail"
                    value={reminderEmail}
                    onChange={(e) => setReminderEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                  />
                </div>
              )}
            </>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              {event ? 'Update' : 'Create'}
            </button>
            {onDelete && (
              <button type="button" className="btn btn-danger" onClick={onDelete}>
                Delete
              </button>
            )}
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EventForm;
