// Auth Screen
const Auth = {
  render() {
    return `
    <div class="screen active" id="screen-auth">
      <div class="auth-logo">
        <h1>CODE<span style="color:#7899bb">LEVELING</span></h1>
        <p>// HUNTER SYSTEM INITIALIZED</p>
      </div>
      <div class="auth-card">
        <div class="corner-decoration corner-tl"></div>
        <div class="corner-decoration corner-br"></div>
        <div class="auth-tabs">
          <button class="auth-tab active" id="tab-login" onclick="Auth.switchTab('login')">
            <span>LOGIN</span>
          </button>
          <button class="auth-tab" id="tab-register" onclick="Auth.switchTab('register')">
            <span>REGISTER</span>
          </button>
        </div>

        <div id="auth-form-login">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="login-email" placeholder="hunter@example.com"/>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="login-password" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"/>
          </div>
          <button class="btn-primary" id="btn-login" onclick="Auth.doLogin()">
            <span>ENTER THE GATE</span>
          </button>
        </div>

        <div id="auth-form-register" style="display:none">
          <div class="form-group">
            <label>Hunter Name</label>
            <input type="text" id="reg-name" placeholder="Your name"/>
          </div>
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" id="reg-email" placeholder="hunter@example.com"/>
          </div>
          <div class="form-group">
            <label>Password</label>
            <input type="password" id="reg-password" placeholder="Min. 6 characters"/>
          </div>
          <button class="btn-primary" id="btn-register" onclick="Auth.doRegister()">
            <span>AWAKEN AS HUNTER</span>
          </button>
        </div>
      </div>
    </div>`;
  },

  switchTab(tab) {
    document.getElementById('tab-login').classList.toggle('active', tab === 'login');
    document.getElementById('tab-register').classList.toggle('active', tab === 'register');
    document.getElementById('auth-form-login').style.display = tab === 'login' ? '' : 'none';
    document.getElementById('auth-form-register').style.display = tab === 'register' ? '' : 'none';
  },

  async doLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    if (!email || !password) return Toast.show('error', 'âš ', 'Missing Fields', 'Enter email and password');

    const btn = document.getElementById('btn-login');
    btn.disabled = true;
    try {
      const data = await Api.login({ email, password });
      Api.setToken(data.token);
      App.setUser(data.user);
      if (data.needsGoal) App.showGoal();
      else App.showDashboard();
    } catch (e) {
      Toast.show('error', 'âœ—', 'Login Failed', e.message);
      btn.disabled = false;
    }
  },

  async doRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    if (!name || !email || !password) return Toast.show('error', 'âš ', 'Missing Fields', 'Fill all fields');
    if (password.length < 6) return Toast.show('error', 'âš ', 'Weak Password', 'Minimum 6 characters');

    const btn = document.getElementById('btn-register');
    btn.disabled = true;
    try {
      const data = await Api.register({ name, email, password });
      Api.setToken(data.token);
      App.setUser(data.user);
      App.showGoal();
    } catch (e) {
      Toast.show('error', 'âœ—', 'Registration Failed', e.message);
      btn.disabled = false;
    }
  }
};
