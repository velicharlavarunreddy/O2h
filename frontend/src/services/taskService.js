import axios from 'axios';
import { getToken } from './authService';

const API_URL = 'http://localhost:5000/api/tasks';

// Create an axios instance
const api = axios.create({
  baseURL: API_URL,
});

// Add interceptor to inject JWT token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const getTasks = async (params = {}) => {
  const response = await api.get('', { params });
  return response.data;
};

export const createTask = async (taskData) => {
  const response = await api.post('', taskData);
  return response.data;
};

export const updateTaskStatus = async (id, status) => {
  const response = await api.put(`/${id}`, { status });
  return response.data;
};

export const deleteTask = async (id) => {
  const response = await api.delete(`/${id}`);
  return response.data;
};

export const getStats = async () => {
  const response = await api.get('/stats');
  return response.data;
};
