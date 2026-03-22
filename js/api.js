// ================== API CONFIG ==================
const API_BASE = 'https://codelevelingbackend-1.onrender.com/api';

// ================== HELPER ==================
function getServerUnavailableMessage() {
  return `Unable to reach server. Please try again later.`;
}

// ================== API OBJECT ==================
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

    if (!trimmed) {
      return { data: null, parseError: null };
    }

    try {
      return { data: JSON.parse(trimmed), parseError: null };
    } catch {
      return {
        data: null,
        parseError: 'Invalid server response'
      };
    }
  },

  async req(method, path, body) {
    const opts = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (this.token) {
      opts.headers.Authorization = `Bearer ${this.token}`;
    }

    if (body !== undefined) {
      opts.body = JSON.stringify(body);
    }

    let res;
    try {
      res = await fetch(API_BASE + path, opts);
    } catch (err) {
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
      throw new Error('Invalid server response');
    }

    return data;
  },

  // ================== METHODS ==================

  get: (p) => Api.req('GET', p),
  post: (p, b) => Api.req('POST', p, b),

  // 🔐 Auth
  register: (d) => Api.post('/auth/register', d),
  login: (d) => Api.post('/auth/login', d),
  logout: () => Api.post('/auth/logout'),
  verify: () => Api.get('/auth/verify'),

  // 👤 User
  setGoal: (d) => Api.post('/user/goal', d),
  completeTask: (d) => Api.post('/user/complete-task', d),
  completeExtra: (d) => Api.post('/user/complete-extra', d),
  skipPenalty: () => Api.post('/user/skip-penalty'),
  getProfile: () => Api.get('/user/profile'),

  // 📚 Tasks
  getDailyTask: () => Api.post('/tasks/daily'),
  getExtraTask: () => Api.post('/tasks/extra')
};