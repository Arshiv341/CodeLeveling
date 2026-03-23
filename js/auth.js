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
            <input type="password" id="login-password" placeholder="••••••••"/>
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

  // 🔐 LOGIN
  async doLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    try {
      const userCred = await auth.signInWithEmailAndPassword(email, password);
      const uid = userCred.user.uid;

      // 🔥 APPLY PENALTY
      await applyDailyPenalty(uid);

      // 📊 LOAD USER DATA
      const doc = await db.collection('users').doc(uid).get();
      App.user = doc.data();

      App.showDashboard();

    } catch (e) {
      Toast.show('error', '✗', 'Login Failed', e.message);
    }
  },

  // 🆕 REGISTER
  async doRegister() {
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;

    try {
      const userCred = await auth.createUserWithEmailAndPassword(email, password);

      await db.collection('users').doc(userCred.user.uid).set({
        name,
        email,
        xp: 0,
        rank: "E",
        lastTaskDate: "",
        lastPenaltyDate: ""
      });

      App.user = { uid: userCred.user.uid };
      App.showGoal();

    } catch (e) {
      Toast.show('error', '✗', 'Registration Failed', e.message);
    }
  }
};