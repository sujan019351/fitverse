import axios from 'axios';

function resolveApiBaseUrl() {
  const raw = import.meta.env.VITE_API_URL?.trim();
  if (!raw) return '/api';
  const cleaned = raw.replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
}

const API_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_URL,
  timeout: 65000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Track slow requests so the UI can show a friendly cold-start wake-up indicator
let pendingSlowCount = 0;
const timerMap = new WeakMap();

const emitColdStart = (active) => {
  window.dispatchEvent(new CustomEvent('fitverse:cold-start', { detail: { active } }));
};

const clearSlowTimer = (config) => {
  if (!config) return;
  const entry = timerMap.get(config);
  if (!entry) return;
  clearTimeout(entry.timer);
  timerMap.delete(config);
  if (entry.triggered) {
    pendingSlowCount = Math.max(0, pendingSlowCount - 1);
    if (pendingSlowCount === 0) emitColdStart(false);
  }
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('fitverse_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const entry = { triggered: false, timer: null };
  entry.timer = setTimeout(() => {
    entry.triggered = true;
    pendingSlowCount += 1;
    emitColdStart(true);
  }, 3500);
  timerMap.set(config, entry);

  return config;
});

api.interceptors.response.use(
  (response) => {
    clearSlowTimer(response.config);
    return response;
  },
  (error) => {
    clearSlowTimer(error.config);
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (!['/login', '/register'].includes(currentPath)) {
        localStorage.removeItem('fitverse_token');
        localStorage.removeItem('fitverse_user');
      }
    }
    return Promise.reject(error);
  }
);

export default api;
