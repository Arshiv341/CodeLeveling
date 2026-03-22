// Dashboard
const Dashboard = {
  render(user) {
    const xpInLevel = user.xp % 500;
    const xpPercent = (xpInLevel / 500) * 100;
    const today = new Date().toDateString();
    const taskDoneToday = user.lastTaskDate === today;

    const endDate = user.goal?.endDate
      ? new Date(user.goal.endDate).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric'
        })
      : '—';

    return `
    <div class="screen active" id="screen-dashboard">

      <!-- NAV -->
      <nav class="nav-bar">
        <div class="nav-logo">⚔ CODELEVELING</div>
        <div class="nav-right">
          <span class="nav-user">// ${user.name}</span>
          <button class="nav-logout" onclick="App.logout()">LOGOUT</button>
        </div>
      </nav>

      <div class="dashboard-content">

        <!-- LEFT PANEL -->
        <div class="hero-panel">

          <!-- PLAYER -->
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
              <span class="stat-value">
                ${user.tasksCompleted.length + user.extraTasksCompleted.length}
              </span>
            </div>

            <!-- XP BAR -->
            <div class="xp-section">
              <div class="xp-labels">
                <span class="xp-label-text">XP Progress</span>
                <span class="xp-value" id="xp-progress">${xpInLevel} / 500</span>
              </div>
              <div class="xp-bar-track">
                <div class="xp-bar-fill" id="xp-bar" style="width:${xpPercent}%"></div>
              </div>
            </div>
          </div>

          <!-- STREAK -->
          <div class="streak-card">
            <div class="streak-icon">🔥</div>
            <div>
              <div class="streak-count" id="stat-streak">${user.streak}</div>
              <div class="streak-label">Day Streak</div>
            </div>
          </div>

          <!-- GOAL -->
          <div class="goal-info-card">
            <div class="goal-info-title">// MISSION OBJECTIVE</div>
            <div class="goal-info-text">${user.goal?.title || 'No goal set'}</div>

            <div class="goal-companies">
              ${(user.goal?.targetCompanies || [])
                .map(c => `<span class="goal-company-chip">${c}</span>`)
                .join('')}
            </div>

            <div class="goal-deadline">⏱ Target: ${endDate}</div>
          </div>

        </div>

        <!-- RIGHT PANEL -->
        <div class="right-panel">

          <!-- DAILY TASK -->
          <div class="task-panel" id="daily-task-panel">

            <div class="task-header">
              <span class="task-header-title">◆ DAILY MISSION</span>
              <span class="task-status-badge ${
                taskDoneToday ? 'badge-done' : 'badge-pending'
              }" id="task-status-badge">
                ${taskDoneToday ? '✓ COMPLETED' : '● PENDING'}
              </span>
            </div>

            <div id="daily-task-content">
              <div class="task-loading">
                <div class="loading-spinner"></div>
                <span class="loading-text">// GENERATING MISSION...</span>
              </div>
            </div>

            <!-- 🔥 SHADOW GRIND MODE BUTTON -->
            <div style="margin-top:14px">
              <button class="btn-purple" onclick="Tasks.startUltra()">
                <span>⚡ SHADOW GRIND MODE</span>
              </button>
            </div>

          </div>

          <!-- EXTRA TASK -->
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

          <!-- HISTORY -->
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
      return `<div class="empty-state">No activity yet. Complete your first mission!</div>`;

    return [...history].reverse().slice(0, 15).map(h => {
      const dot =
        h.type === 'daily'
          ? 'dot-daily'
          : h.type === 'extra'
          ? 'dot-extra'
          : 'dot-skip';

      const xpStr =
        h.type === 'skip'
          ? `<span class="xp-neg">-${h.xpLost} XP</span>`
          : `<span class="xp-pos">+${h.xpGained} XP</span>`;

      const label =
        h.type === 'daily'
          ? 'Daily Task'
          : h.type === 'extra'
          ? 'Bonus Task'
          : 'Skipped';

      const date = new Date(h.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short'
      });

      return `
      <div class="history-item">
        <div class="history-item-left">
          <div class="history-dot ${dot}"></div>
          <span class="history-item-title">${h.taskTitle || label}</span>
        </div>
        <div style="display:flex;gap:10px">
          ${xpStr}
          <span class="history-item-date">${date}</span>
        </div>
      </div>`;
    }).join('');
  },

  updateStats(user) {
    const xpInLevel = user.xp % 500;
    const xpPercent = (xpInLevel / 500) * 100;

    document.getElementById('stat-level').textContent = user.level;
    document.getElementById('stat-xp').textContent = user.xp.toLocaleString();
    document.getElementById('xp-bar').style.width = xpPercent + '%';
    document.getElementById('xp-progress').textContent = `${xpInLevel} / 500`;
    document.getElementById('stat-streak').textContent = user.streak;

    const rankBadge = document.getElementById('rank-badge');
    rankBadge.className = `player-rank-badge rank-${user.rank}`;
    rankBadge.textContent = `◈ RANK ${user.rank}`;

    document.getElementById('history-list').innerHTML =
      Dashboard.renderHistory(user.history);
  }
};