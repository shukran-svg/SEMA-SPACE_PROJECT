import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

function getCsrfToken() {
  const match = document.cookie
    .split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith('csrftoken='));

  if (match) return decodeURIComponent(match.slice('csrftoken='.length));
  return localStorage.getItem('csrftoken');
}

api.interceptors.request.use(async (config) => {
  const method = (config.method || 'get').toLowerCase();

  if (['post', 'put', 'patch', 'delete'].includes(method)) {
    let token = getCsrfToken();

    if (!token && !config.url?.includes('/accounts/csrf/')) {
      const response = await api.get('/accounts/csrf/');
      token = response.data?.csrfToken;
      if (token) localStorage.setItem('csrftoken', token);
    }

    if (token) config.headers['X-CSRFToken'] = token;
  }

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

export default api;