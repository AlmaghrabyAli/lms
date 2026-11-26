import axios from 'axios';
import { clearStoredSession, getStoredSession } from '../utils/session.js';

const baseRoot = (import.meta.env.VITE_API_URL || 'http://localhost:5224').replace(/\/+$/, '');

export const apiClient = axios.create({
  baseURL: `${baseRoot}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

let unauthorizedCallback = null;
let isHandlingUnauthorized = false;

export function registerUnauthorizedHandler(callback) {
  unauthorizedCallback = callback;
}

export function resetUnauthorizedGuard() {
  isHandlingUnauthorized = false;
}

function isAuthCredentialsRequest(config) {
  const url = String(config?.url || '').toLowerCase();
  const method = String(config?.method || '').toLowerCase();
  return method === 'post' && (url.endsWith('/auth/login') || url.endsWith('/auth/register'));
}

apiClient.interceptors.request.use((config) => {
  const session = getStoredSession();
  if (session?.accessToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${session.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 && !isAuthCredentialsRequest(error?.config)) {
      const hadSession = Boolean(getStoredSession() || error?.config?.headers?.Authorization);
      clearStoredSession();

      if (!isHandlingUnauthorized) {
        isHandlingUnauthorized = true;
        if (typeof unauthorizedCallback === 'function') {
          unauthorizedCallback({ hadSession });
        }
        window.setTimeout(() => {
          isHandlingUnauthorized = false;
        }, 1000);
      }
    }
    return Promise.reject(error);
  },
);
