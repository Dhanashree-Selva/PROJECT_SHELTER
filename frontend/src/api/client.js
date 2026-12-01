import axios from 'axios';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');

const apiClient = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function checkBackendHealth() {
  const { data } = await apiClient.get('/health');
  return data;
}

export async function fetchCurrentDisaster() {
  const { data } = await apiClient.get('/disaster/current');
  return data;
}

export async function fetchOverviewMetrics() {
  const { data } = await apiClient.get('/metrics/overview');
  return data;
}

export async function fetchSectors(params = {}) {
  const { data } = await apiClient.get('/sectors', { params });
  return data;
}

export async function fetchShelters(params = {}) {
  const { data } = await apiClient.get('/shelters', { params });
  return data;
}

export async function predictDemand(payload) {
  const { data } = await apiClient.post('/demand/predict', payload);
  return data;
}

export async function fetchRoadsStatus(params = {}) {
  const { data } = await apiClient.get('/roads/status', { params });
  return data;
}

export async function fetchConvoys(params = {}) {
  const { data } = await apiClient.get('/roads/convoys', { params });
  return data;
}

export async function analyzeRoute(payload) {
  const { data } = await apiClient.post('/roads/analyze-route', payload);
  return data;
}

export async function rerouteConvoy(payload) {
  const { data } = await apiClient.post('/roads/reroute', payload);
  return data;
}

export async function fetchAllocationSchedule() {
  const { data } = await apiClient.get('/allocation/schedule');
  return data;
}

export async function fetchResourceDistribution() {
  const { data } = await apiClient.get('/allocation/distribution');
  return data;
}

export async function fetchSupplyInventory(hubId = null) {
  const params = hubId ? { hub_id: hubId } : {};
  const { data } = await apiClient.get('/allocation/inventory', { params });
  return data;
}

export async function requestInventoryTransfer(payload) {
  const { data } = await apiClient.post('/allocation/inventory/transfer', payload);
  return data;
}

export async function fetchPriorityLocations() {
  const { data } = await apiClient.get('/allocation/priorities');
  return data;
}

export async function dispatchPriorityOrder(priorityId) {
  const { data } = await apiClient.post(`/allocation/priorities/${priorityId}/dispatch`);
  return data;
}

export async function runAllocationOptimizer(payload = { commodity: 'all', objective: 'prioritize_critical' }) {
  const { data } = await apiClient.post('/allocation/optimize', payload);
  return data;
}

export async function fetchRecentUpdates(type = 'ALL') {
  const { data } = await apiClient.get('/reports/updates', { params: { type } });
  return data;
}

export async function fetchLatestSitrep() {
  const { data } = await apiClient.get('/reports/sitrep/latest');
  return data;
}

export async function downloadSitrepFile(format = 'csv') {
  const response = await apiClient.get('/reports/sitrep/export', {
    params: { format },
    responseType: 'blob',
  });
  const filename = format === 'pdf' ? 'project_shelter_sitrep_07.pdf' : 'project_shelter_sitrep_07.csv';
  const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}

export default apiClient;
