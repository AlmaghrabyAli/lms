import { apiClient } from './client.js';

/**
 * Authenticate with email and password.
 * @param {{ email: string, password: string }} payload
 * @returns {Promise<import('./types.js').AuthResponse>}
 */
export async function loginRequest(payload) {
  const response = await apiClient.post('/auth/login', payload);
  return response.data;
}

/**
 * Register a new Student or Instructor account.
 * @param {{ fullName: string, email: string, password: string, registerAsInstructor: boolean }} payload
 * @returns {Promise<import('./types.js').AuthResponse>}
 */
export async function registerRequest(payload) {
  const response = await apiClient.post('/auth/register', payload);
  return response.data;
}

/**
 * Fetch the currently authenticated user profile.
 * @returns {Promise<import('./types.js').User>}
 */
export async function getMeRequest() {
  const response = await apiClient.get('/auth/me');
  return response.data;
}
