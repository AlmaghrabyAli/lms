import { apiClient } from './client.js';

/**
 * Check backend health status.
 * @returns {Promise<import('./types.js').HealthResponse>}
 */
export async function getHealth() {
  const response = await apiClient.get('/health');
  return response.data;
}
