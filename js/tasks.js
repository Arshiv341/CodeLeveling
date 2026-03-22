// Tasks
const Tasks = {
  currentDaily: null,
  currentExtra: null,

  renderTask(task, topic, isExtra) {
    if (!task || typeof task !== 'object') {
      return `<div class="empty-state">Task unavailable. Try refreshing.</div>`;
    }

    const xpReward = isExtra ? 200 : 100;
    const today = new Date().toDateString();
    const taskDoneToday = App.user.lastTaskDate === today;

    return `
    <div class="task-content">
      <div class="task-topic-tag">◆ ${topic}</div>
      <div class="task-title">${task.title}</div>

      <div class="task-difficulty diff-${task.difficulty}">
        ${task.difficulty}
      </div>

      <div class="task-description">${task.description || ''}</div>

      <div class="task-companies">
        ${(task.companies || [])
          .map(c => `<span class="task-company">${c}</span>`)
          .join('')}
      </div>

      <div class="task-links">
        ${task.leetcode_link ? `<a class="task-link" href="${task.leetcode_link}" target="_blank">⚡ LeetCode</a>` : ''}
        ${task.gfg_link ? `<a class="task-link" href="${task.gfg_link}" target="_blank">🌐 GFG</a>` : ''}
      </div>

      ${task.hints && task.hints.length ? `
      <div class="task-hints">
        <div class="task-hints-title">Hints</div>
        ${task.hints.map(h => `<div class="hint-item">${h}</div>`).join('')}
      </div>` : ''}

      <div class="task-actions">
        ${
          isExtra
            ? `<button class="btn-purple" onclick="Tasks.completeExtra()" id="btn-complete-extra">
                <span>✓ COMPLETE BONUS (+${xpReward} XP)</span>
              </button>`
            : taskDoneToday
              ? `<button class="btn-green" disabled>
                  <span>✓ COMPLETED TODAY</span>
                </button>`
              : `
                <button class="btn-green" onclick="Tasks.completeDaily()" id="btn-complete-daily">
                  <span>✓ COMPLETE MISSION (+${xpReward} XP)</span>
                </button>

                <button class="btn-gold" onclick="Tasks.openExtra()" id="btn-extra">
                  <span>◈ EXTRA WORK (+200 XP)</span>
                </button>
              `
        }
      </div>
    </div>`;
  },

  async loadDaily() {
    try {
      const data = await Api.getDailyTask();
      if (!data.task) throw new Error('Task payload missing');

      this.currentDaily = data;

      const el = document.getElementById('daily-task-content');
      if (el) el.innerHTML = this.renderTask(data.task, data.topic, false);

    } catch (e) {
      const el = document.getElementById('daily-task-content');
      if (el) {
        el.innerHTML = `<div class="empty-state">Failed to load mission. Try refreshing.</div>`;
      }
    }
  },

  async openExtra() {
    const panel = document.getElementById('extra-task-panel');
    if (panel) panel.style.display = '';

    try {
      const data = await Api.getExtraTask();
      if (!data.task) throw new Error('Task payload missing');

      this.currentExtra = data;

      const el = document.getElementById('extra-task-content');
      if (el) el.innerHTML = this.renderTask(data.task, data.topic, true);

    } catch (e) {
      const el = document.getElementById('extra-task-content');
      if (el) {
        el.innerHTML = `<div class="empty-state">Failed to load bonus mission.</div>`;
      }
    }
  },

  async completeDaily() {
    const btn = document.getElementById('btn-complete-daily');
    if (btn) btn.disabled = true;

    try {
      const task = this.currentDaily?.task;

      const data = await Api.completeTask({
        taskId: Date.now(),
        taskTitle: task?.title || 'Daily Task'
      });

      App.user = data.user;

      const badge = document.getElementById('task-status-badge');
      if (badge) {
        badge.className = 'task-status-badge badge-done';
        badge.textContent = '✓ COMPLETED';
      }

      const el = document.getElementById('daily-task-content');
      if (el && task) {
        el.innerHTML = this.renderTask(task, this.currentDaily?.topic || 'DSA', false);
      }

      Dashboard.updateStats(data.user);
      FX.xpGain(data.xpGained);

      if (data.bonusXp) {
        setTimeout(() => {
          Toast.show('level', '🔥', '7-DAY STREAK!', `+${data.bonusXp} bonus XP awarded!`);
        }, 600);
      }

      if (data.leveled) {
        setTimeout(() => FX.levelUp(data.user.level), 800);
      }

      if (data.ranked && !data.leveled) {
        setTimeout(() => FX.rankUp(data.user.rank), 800);
      }

    } catch (e) {
      Toast.show('error', '✗', 'Error', e.message);
      if (btn) btn.disabled = false;
    }
  },

  async completeExtra() {
    const btn = document.getElementById('btn-complete-extra');
    if (btn) btn.disabled = true;

    try {
      const task = this.currentExtra?.task;

      const data = await Api.completeExtra({
        taskId: Date.now(),
        taskTitle: task?.title || 'Bonus Task'
      });

      App.user = data.user;

      Dashboard.updateStats(data.user);
      FX.xpGain(data.xpGained, true);

      if (data.leveled) {
        setTimeout(() => FX.levelUp(data.user.level), 800);
      }

      if (data.ranked && !data.leveled) {
        setTimeout(() => FX.rankUp(data.user.rank), 800);
      }

    } catch (e) {
      Toast.show('error', '✗', 'Error', e.message);
      if (btn) btn.disabled = false;
    }
  },

  // 🔥 SHADOW GRIND MODE (ULTRA MODE)
  async startUltra() {
    try {
      const data = await Api.post('/tasks/ultra');

      const el = document.getElementById('daily-task-content');

      el.innerHTML = `
        <div class="task-content">
          <div class="task-topic-tag">⚡ SHADOW GRIND MODE</div>
          <div class="task-title">ENDLESS TRAINING ACTIVATED</div>

          ${data.questions.map((q, i) => `
            <div style="
              margin:10px 0;
              padding:12px;
              border:1px solid var(--border-dim);
              border-radius:4px;
            ">
              <b>${i + 1}. ${q.title}</b>
              <div class="task-difficulty diff-${q.difficulty}">
                ${q.difficulty}
              </div>

              <div class="task-links">
                ${q.leetcode ? `<a class="task-link" href="${q.leetcode}" target="_blank">⚡ LeetCode</a>` : ''}
                ${q.gfg ? `<a class="task-link" href="${q.gfg}" target="_blank">🌐 GFG</a>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      `;

      Toast.show('rank', '⚡', 'SHADOW GRIND ACTIVATED', 'Unlimited training unlocked!');

    } catch (e) {
      Toast.show('error', '✗', 'Error', e.message);
    }
  }
};