import axios from 'axios';

const API_BASE = '/api';

export async function getEvents() {
  const response = await axios.get(`${API_BASE}/events`);
  return response.data;
}

export async function getEvent(id) {
  const response = await axios.get(`${API_BASE}/events/${id}`);
  return response.data;
}

export async function createEvent(eventData) {
  const response = await axios.post(`${API_BASE}/events`, eventData);
  return response.data;
}

export async function updateEvent(id, eventData) {
  const response = await axios.put(`${API_BASE}/events/${id}`, eventData);
  return response.data;
}

export async function deleteEvent(id) {
  const response = await axios.delete(`${API_BASE}/events/${id}`);
  return response.data;
}

export async function getNotificationEmail() {
  const response = await axios.get(`${API_BASE}/events/settings/email`);
  return response.data.email;
}

export async function setNotificationEmail(email) {
  const response = await axios.put(`${API_BASE}/events/settings/email`, { email });
  return response.data;
}
