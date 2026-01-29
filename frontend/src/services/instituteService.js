import api from './api';

export const instituteService = {
  getPendingCredits: async () => {
    const response = await api.get('/institute/pending-credits');
    return response.data;
  },
  approveCredit: async (reqId) => {
    const response = await api.post(`/institute/credit/${reqId}/approve`);
    return response.data;
  },
  rejectCredit: async (reqId) => {
    const response = await api.post(`/institute/credit/${reqId}/reject`);
    return response.data;
  },
  getAnalytics: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/analytics/institute?${params}`);
    return response.data;
  },
  downloadCSV: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/analytics/export/csv?${params}`, { responseType: 'blob' });
    return response.data;
  },
  downloadPDF: async (filters = {}) => {
    const params = new URLSearchParams(filters).toString();
    const response = await api.get(`/analytics/export/pdf?${params}`, { responseType: 'blob' });
    return response.data;
  }
};
