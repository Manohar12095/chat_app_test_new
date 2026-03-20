// ============================================================
// AUTH.JS — Login / Signup Logic
// ============================================================
(function() {
  'use strict';

  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const tabLogin = document.getElementById('tabLogin');
  const tabSignup = document.getElementById('tabSignup');

  if (!loginForm || !signupForm) return;

  // Tab switching
  function switchTab(tab) {
    if (tab === 'login') {
      loginForm.classList.remove('hidden');
      signupForm.classList.add('hidden');
      tabLogin.classList.add('active');
      tabSignup.classList.remove('active');
    } else {
      signupForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
      tabSignup.classList.add('active');
      tabLogin.classList.remove('active');
    }
  }

  tabLogin.addEventListener('click', () => switchTab('login'));
  tabSignup.addEventListener('click', () => switchTab('signup'));

  // Ripple on buttons
  function addRipple(btn, e) {
    const ripple = document.createElement('span');
    ripple.className = 'btn-ripple';
    const rect = btn.getBoundingClientRect();
    ripple.style.left = `${e.clientX - rect.left - 5}px`;
    ripple.style.top = `${e.clientY - rect.top - 5}px`;
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  // Login submit
  loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = this.querySelector('.auth-btn');
    addRipple(btn, e);
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();

    if (!email || !password) {
      shakeForm(this);
      return;
    }

    btn.textContent = 'Signing in...';
    btn.disabled = true;

    // Save user name to session
    const name = email.split('@')[0];
    const display = name.charAt(0).toUpperCase() + name.slice(1);
    sessionStorage.setItem('chatUserName', display);
    sessionStorage.setItem('chatUserEmail', email);

    setTimeout(() => {
      window.location.href = 'app.html';
    }, 1000);
  });

  // Signup submit
  signupForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const btn = this.querySelector('.auth-btn');
    addRipple(btn, e);
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();

    if (!name || !email || !password) {
      shakeForm(this);
      return;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters');
      return;
    }

    btn.textContent = 'Creating account...';
    btn.disabled = true;

    sessionStorage.setItem('chatUserName', name);
    sessionStorage.setItem('chatUserEmail', email);

    setTimeout(() => {
      window.location.href = 'app.html';
    }, 1200);
  });

  function shakeForm(form) {
    form.style.animation = 'none';
    form.offsetHeight; // reflow
    form.style.animation = 'shake 0.4s ease';
  }

  function showError(msg) {
    let err = document.querySelector('.auth-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'auth-error';
      err.style.cssText = 'color:#f44336;font-size:0.82rem;text-align:center;padding:8px;background:rgba(244,67,54,0.1);border-radius:8px;border:1px solid rgba(244,67,54,0.2);';
    }
    err.textContent = '⚠️ ' + msg;
    const panel = signupForm.classList.contains('hidden') ? loginForm : signupForm;
    const btn = panel.querySelector('.auth-btn');
    panel.insertBefore(err, btn);
    btn.disabled = false;
    btn.textContent = btn.dataset.original || 'Get Started';
    setTimeout(() => err.remove(), 3000);
  }

  // Store original button text
  document.querySelectorAll('.auth-btn').forEach(btn => {
    btn.dataset.original = btn.textContent;
  });

  // Add shake keyframes if not existing
  if (!document.getElementById('shakeStyle')) {
    const style = document.createElement('style');
    style.id = 'shakeStyle';
    style.textContent = '@keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }';
    document.head.appendChild(style);
  }

  // Particle background animation
  createParticles();

  function createParticles() {
    const bg = document.querySelector('.auth-bg');
    if (!bg) return;
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.style.cssText = `
        position:absolute;
        width:${Math.random()*4+1}px;
        height:${Math.random()*4+1}px;
        background:rgba(0,230,118,${Math.random()*0.3+0.05});
        border-radius:50%;
        left:${Math.random()*100}%;
        top:${Math.random()*100}%;
        animation:float ${Math.random()*5+4}s ease-in-out ${Math.random()*3}s infinite;
      `;
      bg.appendChild(p);
    }
  }
})();
