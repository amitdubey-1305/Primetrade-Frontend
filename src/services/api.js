const API_BASE_URL = 'http://localhost:5000/api/v1';

// Helper to make fetch requests
const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (options.body) {
    config.body = JSON.stringify(options.body);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      // Throw API error
      const error = new Error(data.message || 'Something went wrong');
      error.status = response.status;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`API Error on ${endpoint}:`, error);
    throw error;
  }
};

export const api = {
  // Auth endpoints
  auth: {
    register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
    login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
    getMe: () => request('/auth/me', { method: 'GET' }),
  },
  
  // Task endpoints
  tasks: {
    getAll: () => request('/tasks', { method: 'GET' }),
    getById: (id) => request(`/tasks/${id}`, { method: 'GET' }),
    create: (taskData) => request('/tasks', { method: 'POST', body: taskData }),
    update: (id, taskData) => request(`/tasks/${id}`, { method: 'PUT', body: taskData }),
    delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  },

  // User/Admin endpoints
  users: {
    getAll: () => request('/users', { method: 'GET' }),
    updateRole: (id, roleData) => request(`/users/${id}/role`, { method: 'PUT', body: roleData }),
    delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  },
};
