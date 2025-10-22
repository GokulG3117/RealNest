import axios from 'axios';

const API_URL = 'http://localhost:8081/api';

// Create axios instance with base URL
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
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

// Add response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API Methods
const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
};

// Export all API methods
export { authAPI };

// Export individual functions for easier imports
export const login = authAPI.login;
export const register = authAPI.register;
export const getCurrentUser = authAPI.getCurrentUser;

// Property API
export const propertyAPI = {
  getAll: () => api.get('/properties'),
  search: (params) => api.get('/properties/search', { params }),
  searchPaged: (params) => api.get('/properties/search-paged', { params }),
  getById: (id) => api.get(`/properties/${id}`),
  getByOwner: (ownerId) => api.get(`/properties/owner/${ownerId}`),
  create: (propertyData) => api.post('/properties', propertyData),
  update: (id, propertyData) => api.put(`/properties/${id}`, propertyData),
  delete: (id) => api.delete(`/properties/${id}`),
};

// Admin Property API
export const adminPropertyAPI = {
  approve: (id) => api.put(`/admin/properties/${id}/approve`),
  reject: (id) => api.put(`/admin/properties/${id}/reject`),
  delete: (id) => api.delete(`/admin/properties/${id}`),
};

// Admin User API
export const adminUserAPI = {
  list: () => api.get('/admin/users'),
  update: (id, body) => api.put(`/admin/users/${id}`, body),
  delete: (id) => api.delete(`/admin/users/${id}`),
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (userData) => api.put('/users/profile', userData),
  changePassword: (passwords) => api.put('/users/password', passwords),
};

// Export the axios instance in case it's needed directly
export default api;
