import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle auth errors globally
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  createUser: (data) => API.post('/auth/create-user', data),
  getMe: () => API.get('/auth/me'),
};

// Users
export const usersAPI = {
  getAll: () => API.get('/users'),
  getOne: (id) => API.get(`/users/${id}`),
  update: (id, data) => API.put(`/users/${id}`, data),
  delete: (id) => API.delete(`/users/${id}`),
};

// Attendance
export const attendanceAPI = {
  checkIn: () => API.post('/attendance/checkin'),
  checkOut: () => API.post('/attendance/checkout'),
  getToday: () => API.get('/attendance/today'),
  getHistory: (params) => API.get('/attendance', { params }),
  getReport: (params) => API.get('/attendance/report', { params }),
};

export default API;
