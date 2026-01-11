import { useState, useEffect, useCallback } from 'react';
import { Calendar as BigCalendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import EventForm from './components/EventForm';
import Settings from './components/Settings';
import * as api from './api';

const locales = { 'en-US': enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

function App() {
  const [events, setEvents] = useState([]);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);

  const loadEvents = useCallback(async () => {
    try {
      const data = await api.getEvents();
      const calendarEvents = data.map((event) => ({
        ...event,
        start: new Date(event.start_time),
        end: event.end_time ? new Date(event.end_time) : new Date(event.start_time),
      }));
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Failed to load events:', error);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSelectSlot = ({ start, end }) => {
    setSelectedSlot({ start, end });
    setSelectedEvent(null);
    setShowEventForm(true);
  };

  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setSelectedSlot(null);
    setShowEventForm(true);
  };

  const handleSaveEvent = async (eventData) => {
    try {
      if (selectedEvent) {
        await api.updateEvent(selectedEvent.id, eventData);
      } else {
        await api.createEvent(eventData);
      }
      await loadEvents();
      setShowEventForm(false);
      setSelectedEvent(null);
      setSelectedSlot(null);
    } catch (error) {
      console.error('Failed to save event:', error);
      alert('Failed to save event');
    }
  };

  const handleDeleteEvent = async () => {
    if (!selectedEvent) return;
    if (!confirm('Are you sure you want to delete this event?')) return;

    try {
      await api.deleteEvent(selectedEvent.id);
      await loadEvents();
      setShowEventForm(false);
      setSelectedEvent(null);
    } catch (error) {
      console.error('Failed to delete event:', error);
      alert('Failed to delete event');
    }
  };

  const handleCloseForm = () => {
    setShowEventForm(false);
    setSelectedEvent(null);
    setSelectedSlot(null);
  };

  return (
    <div className="app">
      <header>
        <h1>Household Calendar</h1>
        <div>
          <span className="settings-link" onClick={() => setShowSettings(true)}>
            Settings
          </span>
        </div>
      </header>

      <div className="calendar-container">
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          selectable
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          defaultView="month"
          views={['month', 'week', 'day']}
        />
      </div>

      {showEventForm && (
        <EventForm
          event={selectedEvent}
          slot={selectedSlot}
          onSave={handleSaveEvent}
          onDelete={selectedEvent ? handleDeleteEvent : null}
          onClose={handleCloseForm}
        />
      )}

      {showSettings && <Settings onClose={() => setShowSettings(false)} />}
    </div>
  );
}

export default App;
