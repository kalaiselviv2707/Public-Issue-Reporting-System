import axios from 'axios';
import { clearStoredToken, getStoredToken } from '../utils/constants';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  'https://public-issue-reporting-system.onrender.com';
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = getStoredToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;

  if (!error.response) {
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please verify the backend server is running on port 6427.';
    }
    return 'Cannot connect to the backend server. Please start the backend (`cd backend && node index.js`) and ensure MongoDB is running.';
  }

  const { status, data } = error.response;

  if (typeof data === 'string' && data.trim()) {
    if (data.includes('ECONNREFUSED') || status === 502 || status === 504) {
      return 'Backend server on port 6427 is not running. Start it with `node index.js` inside the backend folder.';
    }
    return data;
  }

  if (data?.message) {
    return data.message;
  }

  if (data?.Message) {
    return data.Message;
  }

  if (status === 401) return 'Your session is unauthorized or expired. Please log in again.';
  if (status === 403) return 'Access denied. You do not have permission for this action.';
  if (status === 404) return 'Requested resource was not found.';
  if (status === 429) return 'Too many attempts. Please try again after 5 minutes.';
  if (status === 502 || status === 504) {
    return 'Backend server on port 6427 is unreachable. Start it with `node index.js` inside the backend folder.';
  }
  if (status >= 500) {
    return 'Backend returned a server error. Check that the backend and MongoDB are running.';
  }

  return fallback;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      clearStoredToken();
      window.dispatchEvent(new CustomEvent('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export default api;
