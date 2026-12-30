import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL;
const isLoopbackApiUrl = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(
  configuredApiUrl || ''
);

export const API_URL = import.meta.env.PROD && isLoopbackApiUrl
  ? '/api'
  : configuredApiUrl || (
    import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'
  );

const API_ORIGIN = /^https?:\/\//i.test(API_URL) ? new URL(API_URL).origin : '';

export const getAssetUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  const assetPath = path.startsWith('/uploads/')
    ? path
    : `/uploads/${String(path).replace(/^\/+/, '')}`;
  return `${API_ORIGIN}${assetPath}`;
};

const apiClient = axios.create({
  baseURL: API_URL,
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
