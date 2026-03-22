import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 15000,
});

// Request interceptor - attach JWT from authStore
apiClient.interceptors.request.use((config) => {
  // Dynamic import to avoid circular deps
  const token = typeof window !== 'undefined'
    ? sessionStorage.getItem('pos-auth')
      ? JSON.parse(sessionStorage.getItem('pos-auth')!).state?.accessToken
      : null
    : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor - handle 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('pos-auth');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
