// Dashboard
const Dashboard = {
  render(user) {
    const xpInLevel = user.xp % 500;
    const xpPercent = (xpInLevel / 500) * 100;
    const rankColor = `var(--rank-${user.rank})`;
    const today = new Date().toDateString();
    const taskDoneToday = user.lastTaskDate === today;

    const endDate = user.goal?.endDate ? new Date(user.goal.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

    return `
    <div class="screen active" id="screen-dashboard">
      <nav class="nav-bar">
        <div class="nav-logo">⚔ CODELEVELING</div>
        <div class="nav-right">
          <span class="nav-user">// ${user.name}</span>
          <button class="nav-logout" onclick="App.logout()">LOGOUT</button>
        </div>
      </nav>

      <div class="dashboard-content">
        <!-- LEFT HERO PANEL -->
        <div class="hero-panel">
          <!-- Player Card -->
          <div class="player-card">
            <div class="corner-decoration corner-tl"></div>
            <div class="corner-decoration corner-br"></div>

            <div class="player-name">${user.name.toUpperCase()}</div>
            <div class="player-rank-badge rank-${user.rank}" id="rank-badge">
              ◈ RANK ${user.rank}
            </div>

            <div class="stat-row">
              <span class="stat-label">LEVEL</span>
              <span class="stat-value" id="stat-level">${user.level}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">TOTAL XP</span>
              <span class="stat-value" id="stat-xp">${user.xp.toLocaleString()}</span>
            </div>
            <div class="stat-row">
              <span class="stat-label">TASKS DONE</span>
              <span class="stat-value">${user.tasksCompleted.length + user.extraTasksCompleted.length}</span>
            </div>

            <div class="xp-section">
              <div class="xp-labels">
                <span class="xp-label-text">XP Progress</span>
                <span class="xp-value" id="xp-progress">${xpInLevel} / 500</span>
              </div>
              <div class="xp-bar-track">
                <div class="xp-bar-fill" id="xp-bar" style="width: ${xpPercent}%"></div>
              </div>
            </div>
          </div>

          <!-- Streak -->
          <div class="streak-card">
            <div class="streak-icon">🔥</div>
            <div class="streak-info">
              <div class="streak-count" id="stat-streak">${user.streak}</div>
              <div class="streak-label">Day Streak</div>
            </div>
          </div>

          <!-- Goal -->
          <div class="goal-info-card">
            <div class="goal-info-title">// MISSION OBJECTIVE</div>
            <div class="goal-info-text">${user.goal?.title || 'No goal set'}</div>
            <div class="goal-companies">
              ${(user.goal?.targetCompanies || []).map(c => `<span class="goal-company-chip">${c}</span>`).join('')}
            </div>
            <div class="goal-deadline">⏱ Target: ${endDate}</div>
          </div>
        </div>

        <!-- RIGHT PANEL -->
        <div class="right-panel">
          <!-- Daily Task -->
          <div class="task-panel" id="daily-task-panel">
            <div class="task-header">
              <span class="task-header-title">◆ DAILY MISSION</span>
              <span class="task-status-badge ${taskDoneToday ? 'badge-done' : 'badge-pending'}" id="task-status-badge">
                ${taskDoneToday ? '✓ COMPLETED' : '● PENDING'}
              </span>
            </div>
            <div id="daily-task-content">
              <div class="task-loading">
                <div class="loading-spinner"></div>
                <span class="loading-text">// GENERATING MISSION...</span>
              </div>
            </div>
          </div>

          <!-- Extra Task -->
          <div class="extra-panel" id="extra-task-panel" style="display:none">
            <div class="extra-panel-header">
              <span class="extra-panel-title">◈ BONUS MISSION — +200 XP</span>
            </div>
            <div id="extra-task-content">
              <div class="task-loading">
                <div class="loading-spinner"></div>
                <span class="loading-text">// LOADING BONUS MISSION...</span>
              </div>
            </div>
          </div>

          <!-- History -->
          <div class="history-panel">
            <div class="history-title">◇ ACTIVITY LOG</div>
            <div class="history-list" id="history-list">
              ${Dashboard.renderHistory(user.history)}
            </div>
          </div>
        </div>
      </div>
    </div>`;
  },

  renderHistory(history) {
    if (!history || history.length === 0)
      return '<div class="empty-state">No activity yet. Complete your first mission!</div>';
    return [...history].reverse().slice(0, 15).map(h => {
      const dot = h.type === 'daily' ? 'dot-daily' : h.type === 'extra' ? 'dot-extra' : 'dot-skip';
      const xpStr = h.type === 'skip'
        ? `<span class="xp-neg">-${h.xpLost} XP</span>`
        : `<span class="xp-pos">+${h.xpGained} XP</span>`;
      const label = h.type === 'daily' ? 'Daily Task' : h.type === 'extra' ? 'Bonus Task' : 'Skipped';
      const date = new Date(h.date).toLocaleDateString('en-IN', { day:'numeric', month:'short' });
      return `
      <div class="history-item">
        <div class="history-item-left">
          <div class="history-dot ${dot}"></div>
          <span class="history-item-title">${h.taskTitle || label}</span>
        </div>
        <div style="display:flex;align-items:center;gap:10px">
          ${xpStr}
          <span class="history-item-date">${date}</span>
        </div>
      </div>`;
    }).join('');
  },

  updateStats(user) {
    const xpInLevel = user.xp % 500;
    const xpPercent = (xpInLevel / 500) * 100;
    const lvl = document.getElementById('stat-level');
    const xp = document.getElementById('stat-xp');
    const bar = document.getElementById('xp-bar');
    const prog = document.getElementById('xp-progress');
    const streak = document.getElementById('stat-streak');
    const rankBadge = document.getElementById('rank-badge');

    if (lvl) lvl.textContent = user.level;
    if (xp) xp.textContent = user.xp.toLocaleString();
    if (bar) bar.style.width = xpPercent + '%';
    if (prog) prog.textContent = `${xpInLevel} / 500`;
    if (streak) streak.textContent = user.streak;
    if (rankBadge) {
      rankBadge.className = `player-rank-badge rank-${user.rank}`;
      rankBadge.textContent = `◈ RANK ${user.rank}`;
    }

    const histList = document.getElementById('history-list');
    if (histList) histList.innerHTML = Dashboard.renderHistory(user.history);
  }
};
