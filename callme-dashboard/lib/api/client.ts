import axios from 'axios';
import Cookies from 'js-cookie';
import { API_URL, AUTH_URL, ENDPOINTS } from '../constants';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 30000,
});

const authClient = axios.create({
  baseURL: AUTH_URL,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 15000,
});

// Request interceptor — attach JWT
apiClient.interceptors.request.use((config) => {
  const token = Cookies.get('admin_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

authClient.interceptors.request.use((config) => {
  const token = Cookies.get('admin_access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('admin_access_token');
      Cookies.remove('admin_refresh_token');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export { apiClient, authClient, ENDPOINTS };
export default apiClient;
