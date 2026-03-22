// API helper
const API_BASE = (() => {
  const override = window.__CODELEVELING_API_BASE__;
  if (typeof override === 'string' && override.trim()) {
    return override.trim().replace(/\/$/, '');
  }

  const backendPort = '3000';
  const { protocol, hostname, port } = window.location;

  if (protocol === 'file:') {
    return `http://localhost:${backendPort}/api`;
  }

  if (port === backendPort) {
    return '/api';
  }

  const safeHost = hostname || 'localhost';
  return `${protocol}//${safeHost}:${backendPort}/api`;
})();

function getServerUnavailableMessage() {
  const suggestedUrl = 'http://localhost:3000';
  const suggestedCommand = 'node backend/server.js';

  return `Unable to reach server. Start the backend with "${suggestedCommand}" and open ${suggestedUrl}`;
}

const Api = {
  token: localStorage.getItem('cl_token'),

  setToken(t) {
    this.token = t;
    if (t) localStorage.setItem('cl_token', t);
    else localStorage.removeItem('cl_token');
  },

  async parseResponse(res) {
    const text = await res.text();
    const trimmed = text.trim();
    const contentType = res.headers.get('content-type') || '';

    if (!trimmed) {
      return { data: null, parseError: null };
    }

    try {
      return { data: JSON.parse(trimmed), parseError: null };
    } catch (error) {
      return {
        data: null,
        parseError: contentType.includes('application/json')
          ? 'Invalid server response (malformed JSON)'
          : 'Invalid server response (not JSON)'
      };
    }
  },

  async req(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' }
    };

    if (this.token) opts.headers.Authorization = `Bearer ${this.token}`;
    if (body !== undefined) opts.body = JSON.stringify(body);

    let res;
    try {
      res = await fetch(API_BASE + path, opts);
    } catch (error) {
      throw new Error(getServerUnavailableMessage());
    }

    const { data, parseError } = await this.parseResponse(res);

    if (!res.ok) {
      if (res.status === 401 && path !== '/auth/login' && path !== '/auth/register') {
        this.setToken(null);
      }

      if (parseError) {
        throw new Error(parseError);
      }

      throw new Error(data?.error || `Request failed (${res.status})`);
    }

    if (parseError) {
      throw new Error(parseError);
    }

    if (!data || typeof data !== 'object') {
      throw new Error('Invalid server response (empty JSON)');
    }

    return data;
  },

  get: (p) => Api.req('GET', p),
  post: (p, b) => Api.req('POST', p, b),

  // Auth
  register: (d) => Api.post('/auth/register', d),
  login: (d) => Api.post('/auth/login', d),
  logout: () => Api.post('/auth/logout'),
  verify: () => Api.get('/auth/verify'),

  // User
  setGoal: (d) => Api.post('/user/goal', d),
  completeTask: (d) => Api.post('/user/complete-task', d),
  completeExtra: (d) => Api.post('/user/complete-extra', d),
  skipPenalty: () => Api.post('/user/skip-penalty'),
  getProfile: () => Api.get('/user/profile'),

  // Tasks
  getDailyTask: () => Api.post('/tasks/daily'),
  getExtraTask: () => Api.post('/tasks/extra')
};
