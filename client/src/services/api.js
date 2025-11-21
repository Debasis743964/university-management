import axios from 'axios';

const API_URL = '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  logout: () => api.get('/auth/logout'),
};

// Users API
export const usersAPI = {
  getUsers: (params) => api.get('/users', { params }),
  createUser: (userData) => api.post('/users', userData),
  updateUser: (id, userData) => api.put(`/users/${id}`, userData),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getTeachers: () => api.get('/users/teachers'),
  getStudents: () => api.get('/users/students'),
};

// Departments API
export const departmentsAPI = {
  getDepartments: () => api.get('/departments'),
  createDepartment: (data) => api.post('/departments', data),
  updateDepartment: (id, data) => api.put(`/departments/${id}`, data),
  deleteDepartment: (id) => api.delete(`/departments/${id}`),
};

// Subjects API
export const subjectsAPI = {
  getSubjects: (params) => api.get('/subjects', { params }),
  createSubject: (data) => api.post('/subjects', data),
  updateSubject: (id, data) => api.put(`/subjects/${id}`, data),
  deleteSubject: (id) => api.delete(`/subjects/${id}`),
};

// Sections API
export const sectionsAPI = {
  getSections: (params) => api.get('/sections', { params }),
  getSection: (id) => api.get(`/sections/${id}`),
  createSection: (data) => api.post('/sections', data),
  updateSection: (id, data) => api.put(`/sections/${id}`, data),
  deleteSection: (id) => api.delete(`/sections/${id}`),
  getTeacherSections: (teacherId) => api.get(`/sections/teacher/${teacherId}`),
  getStudentSections: (studentId) => api.get(`/sections/student/${studentId}`),
};

// Announcements API
export const announcementsAPI = {
  getAnnouncements: (params) => api.get('/announcements', { params }),
  getAnnouncement: (id) => api.get(`/announcements/${id}`),
  createAnnouncement: (data) => api.post('/announcements', data),
  updateAnnouncement: (id, data) => api.put(`/announcements/${id}`, data),
  deleteAnnouncement: (id) => api.delete(`/announcements/${id}`),
  getMyAnnouncements: () => api.get('/announcements/my'),
};

// Attendance API
export const attendanceAPI = {
  markAttendance: (data) => api.post('/attendance/mark', data),
  getSectionAttendance: (sectionId, params) => 
    api.get(`/attendance/section/${sectionId}`, { params }),
  getStudentAttendance: (params) => 
    api.get('/attendance/student', { params }),
  getAttendanceSummary: (sectionId, params) =>
    api.get(`/attendance/summary/${sectionId}`, { params }),
  updateAttendance: (id, data) => api.put(`/attendance/${id}`, data),
};

// Marks API
export const marksAPI = {
  uploadMarks: (data) => api.post('/marks/upload', data),
  getStudentMarks: (params) => api.get('/marks/student', { params }),
  getSectionMarks: (sectionId, params) => 
    api.get(`/marks/section/${sectionId}`, { params }),
  updateMarks: (id, data) => api.put(`/marks/${id}`, data),
  deleteMarks: (id) => api.delete(`/marks/${id}`),
  getMarksByAssessment: (assessmentId) => api.get(`/marks/assessment/${assessmentId}`),
};

// Resources API
export const resourcesAPI = {
  uploadResource: (formData) => api.post('/resources/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getStudentResources: (params) => api.get('/resources/student', { params }),
  getTeacherResources: (params) => api.get('/resources/teacher', { params }),
  getResource: (id) => api.get(`/resources/${id}`),
  updateResource: (id, data) => api.put(`/resources/${id}`, data),
  deleteResource: (id) => api.delete(`/resources/${id}`),
  downloadResource: (id) => api.get(`/resources/${id}/download`, {
    responseType: 'blob'
  }),
};

// Dashboard API
export const dashboardAPI = {
  getAdminStats: () => api.get('/dashboard/admin'),
  getTeacherStats: () => api.get('/dashboard/teacher'),
  getStudentStats: () => api.get('/dashboard/student'),
};

// Add to api.js
// Lecture Plan API
export const lecturePlanAPI = {
  getStudentLecturePlan: (params) => api.get('/lecture-plan/student', { params }),
  getTeacherLecturePlan: (params) => api.get('/lecture-plan/teacher', { params }),
  addLectureMaterials: (data) => api.post('/lecture-plan/materials', data),
  updateLectureMaterials: (id, data) => api.put(`/lecture-plan/materials/${id}`, data),
};

export default api;