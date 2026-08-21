import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Authorization Bearer token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('callpulse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Handle 401 unauthorized gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // If not on login page, can clear token
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('callpulse_token');
        localStorage.removeItem('callpulse_user');
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
  getSalespeople: () => api.get('/auth/salespeople'),
};

export const leadsApi = {
  getLeads: (params) => api.get('/leads', { params }),
  getLead: (id) => api.get(`/leads/${id}`),
  createLead: (data) => api.post('/leads', data),
  updateLead: (id, data) => api.put(`/leads/${id}`, data),
  deleteLead: (id) => api.delete(`/leads/${id}`),
  assignLeads: (lead_ids, assigned_to_id) => api.post('/leads/assign', { lead_ids, assigned_to_id }),
  importCsv: (formData) => api.post('/leads/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  exportCsv: () => api.get('/leads/export/csv', { responseType: 'blob' }),
};

export const callsApi = {
  startCall: (lead_id) => api.post('/calls/start', { lead_id }),
  endCall: (data) => api.post('/calls/end', data),
  getCalls: (params) => api.get('/calls', { params }),
  getCall: (id) => api.get(`/calls/${id}`),
  analyzeCall: (callId, data) => api.post(`/calls/${callId}/analyze`, data || {}),
  triggerTwilioCall: (data) => api.post('/calls/twilio/outbound', data),
};

export const followupsApi = {
  getFollowups: (params) => api.get('/followups', { params }),
  createFollowup: (data) => api.post('/followups', data),
  updateFollowup: (id, data) => api.put(`/followups/${id}`, data),
  deleteFollowup: (id) => api.delete(`/followups/${id}`),
};

export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSalespeople: () => api.get('/analytics/salespeople'),
  getAiInsights: () => api.get('/analytics/ai-insights'),
};

export const activitiesApi = {
  getActivities: (limit = 30) => api.get('/activities', { params: { limit } }),
  getNotifications: (limit = 20) => api.get('/notifications', { params: { limit } }),
  markNotificationRead: (id) => api.put(`/notifications/${id}/read`),
  markAllNotificationsRead: () => api.put('/notifications/read-all'),
};

export const systemApi = {
  resetDemoData: () => api.post('/seed-reset'),
};

export default api;
