import axios from 'axios';

// In dev, Vite proxies /api to the backend (see vite.config.js)
// In production, set VITE_API_URL to the backend URL
const API_BASE = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

/**
 * Fetch paginated list of pincodes
 */
export async function fetchPincodes({ page = 1, limit = 20, search = '', taluk = '', sortBy = 'pincode', order = 'asc' } = {}) {
  const params = { page, limit, sortBy, order };
  if (search) params.search = search;
  if (taluk) params.taluk = taluk;
  
  const { data } = await api.get('/api/pincodes', { params });
  return data;
}

/**
 * Fetch details for a specific pincode
 */
export async function fetchPincodeDetail(pincode) {
  const { data } = await api.get(`/api/pincodes/${pincode}`);
  return data;
}

/**
 * Search areas by name (partial match)
 */
export async function searchAreas(search, { page = 1, limit = 20 } = {}) {
  const { data } = await api.get('/api/areas', { params: { search, page, limit } });
  return data;
}

/**
 * Fetch dataset statistics
 */
export async function fetchStats() {
  const { data } = await api.get('/api/pincodes/stats');
  return data;
}

/**
 * Health check
 */
export async function healthCheck() {
  const { data } = await api.get('/api/health');
  return data;
}
