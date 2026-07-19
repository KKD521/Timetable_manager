// src/services/timetableService.js
import api from './api';

export const timetableService = {
  getAll: () => api.get('/timetable'),
  getBySection: (sectionId) => api.get(`/timetable/section/${sectionId}`),
  getByTeacher: (teacherId) => api.get(`/timetable/faculty/${teacherId}`),
  generate: (data) => api.post('/timetable/generate', data),
  getWorkingHours: () => api.get('/working-hours'),
  updateWorkingHours: (data) => api.put('/working-hours', data),
};
