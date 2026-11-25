import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  timeout: 15000,
});

let token = typeof localStorage !== 'undefined' ? localStorage.getItem('handles_admin_token') : '';

export const setToken = (value) => {
  token = value || '';
  if (typeof localStorage === 'undefined') return;
  if (value) localStorage.setItem('handles_admin_token', value);
  else localStorage.removeItem('handles_admin_token');
};

apiClient.interceptors.request.use((config) => {
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const getHealth = async () => {
  const response = await apiClient.get('/health');
  return response.data;
};

export default apiClient;
