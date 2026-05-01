import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  register: (fullName, email, password) =>
    api.post('/auth/register', { fullName, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
};

// Attendance Services
export const attendanceService = {
  markAttendance: (date, status, note) =>
    api.post('/attendance/mark', { date, status, note }),
  getMonthAttendance: (year, month) =>
    api.get(`/attendance/month/${year}/${month}`),
  getDateAttendance: (date) => api.get(`/attendance/date/${date}`),
  getSummary: (year, month) =>
    api.get(`/attendance/summary/${year}/${month}`),
  updateAttendance: (id, status, note) =>
    api.put(`/attendance/update/${id}`, { status, note }),
};

// User Services
export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (fullName) =>
    api.put('/users/update-profile', { fullName }),
  updateSalary: (dayRate, nightRate, halfDayRate) =>
    api.put('/users/update-salary', { dayRate, nightRate, halfDayRate }),
};

export default api;
