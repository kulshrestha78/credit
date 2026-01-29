import api from './api';

export const companyService = {
  postInternship: async (title, description) => {
    const response = await api.post('/company/internship', { title, description });
    return response.data;
  },
  getApplications: async () => {
    const response = await api.get('/company/applications');
    return response.data;
  },
  completeInternship: async (appId, hours, policy) => {
    const response = await api.post(`/company/application/${appId}/complete`, { hours, policy });
    return response.data;
  }
};
