import axios from 'axios';
import { API_BASE_URL } from './api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let currentToken = null;

export function setAuthToken(token) {
  currentToken = token;
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
}

// Optional: Response interceptor to catch global errors (no UI here)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Just pass through; individual callers will parse
    return Promise.reject(error);
  }
);

export default apiClient;
