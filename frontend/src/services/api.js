import axios from 'axios';

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api",
  headers: { 'Content-Type': 'application/json' },
});
// api.interceptors.request.use((req) => {
//   const token = localStorage.getItem("token");
//   if (token) {
//     req.headers.Authorization = `Bearer ${token}`;
//   }
//   return req;
// });
// Request interceptor — attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('swachhata_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('swachhata_refresh');
      if (refresh) {
        try {
          const { data } = await axios.post(
            `${api.defaults.baseURL}/auth/token/refresh/`,
            { refresh }
          );
          localStorage.setItem('swachhata_token', data.access);
          api.defaults.headers.common['Authorization'] = `Bearer ${data.access}`;
          original.headers['Authorization'] = `Bearer ${data.access}`;
          return api(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register/', data),
  login: (data) => api.post('/auth/login/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => api.post('/auth/change-password/', data),
  getLeaderboard: () => api.get('/auth/leaderboard/'),
  getAllUsers: () => api.get('/auth/users/'),
};

// Reports
export const reportsAPI = {
  list: (params) => api.get('/reports/', { params }),
  create: (data) => api.post('/reports/', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  get: (id) => api.get(`/reports/${id}/`),
  update: (id, data) => api.patch(`/reports/${id}/`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/reports/${id}/`),
  upvote: (id) => api.post(`/reports/${id}/upvote/`),
  addComment: (id, data) => api.post(`/reports/${id}/comment/`, data),
  getStats: () => api.get('/reports/stats/'),
  getPublicStats: () => api.get('/reports/public-stats/'),
};

// AI
export const aiAPI = {
  classify: (data) => api.post('/ai/classify/', data),
  status: () => api.get('/ai/status/'),
};

export default api;

