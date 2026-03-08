import axios from 'axios';
import authService from './auth';

// No baseURL - use full relative paths that will be proxied by nginx
const api = axios.create({
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const token = authService.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      authService.logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * API Service - All backend endpoints
 */
export const apiService = {
  // Health check
  health: () => api.get('/api/health'),

  // Spec Lists
  getSpecLists: (params = {}) => api.get('/api/spec-lists', { params }),
  getSpecList: (uid) => api.get(`/api/spec-lists/${uid}`),
  createSpecList: (data) => api.post('/api/spec-lists', data),
  updateSpecList: (uid, data) => api.put(`/api/spec-lists/${uid}`, data),
  copySpecList: (uid, data) => api.post(`/api/spec-lists/${uid}/copy`, data),

  // Specifications
  getSpecifications: (params) => api.get('/api/specifications', { params }),
  createSpecification: (data) => api.post('/api/specifications', data),
  updateSpecification: (uid, data) => api.put(`/api/specifications/${uid}`, data),
  getSpecification: (uid) => api.get(`/api/specifications/${uid}`),

  // Comments
  getComments: (uid) => api.get(`/api/specifications/${uid}/comments`),
  addComment: (uid, data) => api.post(`/api/specifications/${uid}/comments`, data),

  // Change History
  getChangeHistory: (entityType, entityUid, params = {}) =>
    api.get(`/api/history/${entityType}/${entityUid}`, { params })
};

export default api;
