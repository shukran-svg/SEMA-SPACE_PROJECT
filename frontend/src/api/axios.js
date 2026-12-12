import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    const response = await api.get('/accounts/csrf/');
    const token = response.data?.csrfToken;

    if (token) {
      localStorage.setItem('csrftoken', token);
      config.headers['X-CSRFToken'] = token;
    }
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    if (error.response?.status === 403 && config && !config.__csrfRetried) {
      config.__csrfRetried = true;
      const csrfResponse = await api.get('/accounts/csrf/');
      const token = csrfResponse.data?.csrfToken;

      if (token) {
        localStorage.setItem('csrftoken', token);
        config.headers['X-CSRFToken'] = token;
        return api(config);
      }
    }

    return Promise.reject(error);
  }
);

export default api;