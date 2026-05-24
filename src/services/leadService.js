import api from './api';

export const getLeads = (params) => api.get('/leads', { params });
export const getLead = (id) => api.get(`/leads/${id}`);
export const createLead = (data) => api.post('/leads', data);
export const updateLead = (id, data) => api.put(`/leads/${id}`, data);
export const deleteLead = (id) => api.delete(`/leads/${id}`);
export const addNote = (id, content) => api.post(`/leads/${id}/notes`, { content });
export const addMeeting = (id, data) => api.post(`/leads/${id}/meetings`, data);
export const updateFollowUp = (id, followUpDate) => api.put(`/leads/${id}/followup`, { followUpDate });
