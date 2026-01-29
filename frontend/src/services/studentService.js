import api from './api';

export const studentService = {
  getDashboard: async () => {
    const response = await api.get('/student/dashboard');
    return response.data;
  },
  getInternships: async () => {
    const response = await api.get('/student/internships');
    return response.data;
  },
  applyInternship: async (internshipId) => {
    const response = await api.post('/student/apply', { internship_id: internshipId });
    return response.data;
  }
};
