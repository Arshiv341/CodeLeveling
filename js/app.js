// ===== TOAST SYSTEM =====
const Toast = {
  show(type, icon, title, msg, duration = 4000) {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
      </div>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.animation = 'toastOut 0.3s ease forwards';
      setTimeout(() => el.remove(), 300);
    }, duration);
  }
};

// ===== FX SYSTEM =====
const FX = {
  xpGain(amount, isExtra) {
    const type = isExtra ? 'rank' : 'xp';
    const icon = isExtra ? 'â—ˆ' : 'â—†';
    const color = isExtra ? '#a855f7' : '#00ff88';
    Toast.show(type, icon, `+${amount} XP GAINED`, isExtra ? 'Bonus mission complete!' : 'Daily mission complete!');
    this.spawnParticles(color);
  },

  levelUp(newLevel) {
    const overlay = document.getElementById('overlay-fx');
    overlay.innerHTML = `
      <div class="levelup-fx" onclick="FX.dismiss()">
        <div class="particles-container" id="lu-particles"></div>
        <div class="levelup-content">
          <div class="levelup-title">LEVEL UP!</div>
          <div class="levelup-sub">// HUNTER POWER INCREASED</div>
          <div class="levelup-new">LVL ${newLevel}</div>
          <div style="font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);margin-top:8px">
            ${500 * newLevel} XP total to reach this level
          </div>
          <div class="levelup-dismiss">[CLICK TO CONTINUE]</div>
        </div>
      </div>`;
    this.spawnParticlesIn('lu-particles', '#ffd700', 50);
    Toast.show('level', 'âš¡', 'LEVEL UP!', `You are now Level ${newLevel}!`, 5000);
  },

  rankUp(rank) {
    const rankColors = { E: '#8899aa', D: '#44cc88', C: '#4488ff', B: '#aa44ff', A: '#ff8800', S: '#ff2244' };
    const color = rankColors[rank] || '#fff';
    const overlay = document.getElementById('overlay-fx');
    overlay.innerHTML = `
      <div class="levelup-fx" onclick="FX.dismiss()">
        <div class="particles-container" id="ru-particles"></div>
        <div class="levelup-content">
          <div class="rankup-title" style="color:${color};text-shadow:0 0 30px ${color}">RANK UP!</div>
          <div class="levelup-sub">// HUNTER RANK ELEVATED</div>
          <div class="levelup-new" style="color:${color};text-shadow:0 0 30px ${color}">RANK ${rank}</div>
          <div class="levelup-dismiss">[CLICK TO CONTINUE]</div>
        </div>
      </div>`;
    this.spawnParticlesIn('ru-particles', color, 40);
    Toast.show('rank', 'â—ˆ', `RANK ${rank} ACHIEVED!`, 'Your power has grown.', 5000);
  },

  dismiss() {
    const overlay = document.getElementById('overlay-fx');
    overlay.innerHTML = '';
  },

  spawnParticles(color) {
    const container = document.body;
    for (let i = 0; i < 12; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${50 + (Math.random() - 0.5) * 30}%;
        top: ${50 + (Math.random() - 0.5) * 30}%;
        background: ${color};
        box-shadow: 0 0 6px ${color};
        --dur: ${0.8 + Math.random() * 0.8}s;
        --tx: ${(Math.random() - 0.5) * 200}px;
        --ty: ${-50 - Math.random() * 100}px;
        position: fixed;
        z-index: 9998;
      `;
      container.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  },

  spawnParticlesIn(containerId, color, count) {
    const container = document.getElementById(containerId);
    if (!container) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `
          left: ${Math.random() * 100}%;
          top: ${Math.random() * 100}%;
          background: ${color};
          box-shadow: 0 0 8px ${color};
          --dur: ${0.8 + Math.random() * 1.2}s;
          --tx: ${(Math.random() - 0.5) * 400}px;
          --ty: ${(Math.random() - 0.5) * 400}px;
          width: ${3 + Math.random() * 5}px;
          height: ${3 + Math.random() * 5}px;
        `;
        container.appendChild(p);
      }, Math.random() * 400);
    }
  }
};

// ===== GOAL SCREEN =====
const Goal = {
  selected: { duration: '6', companies: [], custom: '' },

  COMPANIES: ['Google', 'Amazon', 'Microsoft', 'Paytm', 'TCS', 'Infosys', 'HCL', 'Cisco', 'Flipkart', 'Wipro', 'Razorpay', 'Swiggy', 'Zomato', 'PhonePe', 'Ola'],

  render() {
    return `
    <div class="screen active" id="screen-goal">
      <div class="goal-card">
        <div class="corner-decoration corner-tl"></div>
        <div class="corner-decoration corner-br"></div>
        <h2>SET YOUR MISSION</h2>
        <p class="subtitle">// DEFINE YOUR OBJECTIVE AS A HUNTER</p>

        <div class="form-group">
          <label>Mission Title</label>
          <input type="text" id="goal-title" placeholder="e.g. Become SDE at Google"/>
        </div>

        <div class="form-group">
          <label>Duration</label>
          <div class="duration-options">
            ${['6', '12', '18', '24', 'custom'].map((d) => `
              <button class="duration-btn ${d === '6' ? 'selected' : ''}" onclick="Goal.selectDuration('${d}')">
                ${d === 'custom' ? 'Custom' : d === '6' ? '6 Months' : d + ' Months'}
              </button>`).join('')}
          </div>
          <div id="custom-duration-wrap" style="display:none;margin-top:10px">
            <input type="number" id="custom-duration" placeholder="Enter years (e.g. 2)" min="1" max="5"
              style="background:rgba(0,212,255,0.04);border:1px solid var(--border-dim);padding:10px;color:var(--text-primary);font-family:var(--font-mono);width:100%;border-radius:2px;outline:none"/>
          </div>
        </div>

        <div class="form-group">
          <label>Target Companies (Select at least 1)</label>
          <div class="companies-grid">
            ${this.COMPANIES.map((c) => `
              <div class="company-tag" id="comp-${c}" onclick="Goal.toggleCompany('${c}')">${c}</div>`).join('')}
          </div>
        </div>

        <button class="btn-primary" style="margin-top:8px" onclick="Goal.save()">
          <span>BEGIN THE JOURNEY â–¶</span>
        </button>
      </div>
    </div>`;
  },

  selectDuration(d) {
    this.selected.duration = d;
    document.querySelectorAll('.duration-btn').forEach((b) => b.classList.remove('selected'));
    event.target.classList.add('selected');
    document.getElementById('custom-duration-wrap').style.display = d === 'custom' ? '' : 'none';
  },

  toggleCompany(c) {
    const idx = this.selected.companies.indexOf(c);
    if (idx >= 0) {
      this.selected.companies.splice(idx, 1);
      document.getElementById(`comp-${c}`).classList.remove('selected');
    } else {
      this.selected.companies.push(c);
      document.getElementById(`comp-${c}`).classList.add('selected');
    }
  },

  async save() {
    const title = document.getElementById('goal-title').value.trim();
    if (!title) return Toast.show('error', 'âš ', 'Missing Title', 'Enter your mission title');
    if (this.selected.companies.length === 0) return Toast.show('error', 'âš ', 'No Companies', 'Select at least one target company');
    let duration = this.selected.duration;
    let customDuration = null;
    if (duration === 'custom') {
      customDuration = document.getElementById('custom-duration').value;
      if (!customDuration) return Toast.show('error', 'âš ', 'Missing Duration', 'Enter custom duration in years');
    }
    try {
      const data = await Api.setGoal({ title, duration, targetCompanies: this.selected.companies, customDuration });
      App.setUser(data.user);
      App.showDashboard();
      Toast.show('info', 'âš”', 'Mission Set!', 'Your journey begins. Good luck, Hunter!');
    } catch (e) {
      Toast.show('error', 'âœ—', 'Error', e.message);
    }
  }
};

// ===== MAIN APP =====
const App = {
  user: null,

  normalizeUser(user) {
    const safeUser = user && typeof user === 'object' ? user : {};
    const safeGoal = safeUser.goal && typeof safeUser.goal === 'object'
      ? {
          title: typeof safeUser.goal.title === 'string' ? safeUser.goal.title : '',
          duration: typeof safeUser.goal.duration === 'string' ? safeUser.goal.duration : '',
          targetCompanies: Array.isArray(safeUser.goal.targetCompanies) ? safeUser.goal.targetCompanies : [],
          startDate: typeof safeUser.goal.startDate === 'string' ? safeUser.goal.startDate : null,
          endDate: typeof safeUser.goal.endDate === 'string' ? safeUser.goal.endDate : null
        }
      : null;
    const rank = typeof safeUser.rank === 'string' ? safeUser.rank.toUpperCase() : 'E';

    return {
      userId: typeof safeUser.userId === 'string' ? safeUser.userId : '',
      name: typeof safeUser.name === 'string' && safeUser.name.trim() ? safeUser.name : 'Hunter',
      goal: safeGoal,
      level: Number.isFinite(Number(safeUser.level)) ? Math.max(1, Number(safeUser.level)) : 1,
      xp: Number.isFinite(Number(safeUser.xp)) ? Math.max(0, Number(safeUser.xp)) : 0,
      rank: ['E', 'D', 'C', 'B', 'A', 'S'].includes(rank) ? rank : 'E',
      streak: Number.isFinite(Number(safeUser.streak)) ? Math.max(0, Number(safeUser.streak)) : 0,
      lastTaskDate: typeof safeUser.lastTaskDate === 'string' ? safeUser.lastTaskDate : null,
      lastStreakDate: typeof safeUser.lastStreakDate === 'string' ? safeUser.lastStreakDate : null,
      tasksCompleted: Array.isArray(safeUser.tasksCompleted) ? safeUser.tasksCompleted : [],
      extraTasksCompleted: Array.isArray(safeUser.extraTasksCompleted) ? safeUser.extraTasksCompleted : [],
      history: Array.isArray(safeUser.history) ? safeUser.history : []
    };
  },

  setUser(user) {
    this.user = this.normalizeUser(user);
    return this.user;
  },

  async init() {
    const token = Api.token;
    if (token) {
      try {
        const data = await Api.verify();
        this.setUser(data.user);
        if (data.needsGoal) this.showGoal();
        else this.showDashboard();
        return;
      } catch (error) {
        Api.setToken(null);
      }
    }
    this.showAuth();
  },

  showAuth() {
    document.getElementById('app').innerHTML = Auth.render();
  },

  showGoal() {
    document.getElementById('app').innerHTML = Goal.render();
  },

  showDashboard() {
    if (!this.user) {
      this.showAuth();
      return;
    }

    document.getElementById('app').innerHTML = Dashboard.render(this.user);
    Tasks.loadDaily();
  },

  async logout() {
    try { await Api.logout(); } catch (error) {}
    Api.setToken(null);
    this.user = null;
    this.showAuth();
  }
};

// Boot
document.addEventListener('DOMContentLoaded', () => App.init());
