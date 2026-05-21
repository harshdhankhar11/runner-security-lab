import axios from 'axios';

// Configure base instance. Vite proxy handles /api routing to localhost:8080.
const apiClient = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchServices = async () => {
  const response = await apiClient.get('/services/list');
  return response.data;
};

export const fetchDeploymentLogs = async (id) => {
  const response = await apiClient.get(`/deployments/${id}`);
  return response.data;
};

export const triggerManualDeployment = async (serviceName) => {
  const response = await apiClient.post('/deploy/trigger', { serviceName });
  return response.data;
};

export const triggerRollback = async (serviceName, targetGitSha) => {
  // Simulating a rollback trigger by mapping it to the deploy endpoint 
  // with an extra targetGitSha payload for future expansion.
  const response = await apiClient.post('/deploy/trigger', { serviceName, targetGitSha, action: 'rollback' });
  return response.data;
};
