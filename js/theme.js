// ============================================================
// THEME.JS — Dark/Light Mode Toggle
// ============================================================
'use strict';

const Theme = (function() {
  function init() {
    const stored = localStorage.getItem('chatTheme') || 'dark';
    applyTheme(stored);
    updateToggle(stored);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('chatTheme', theme);
  }

  function toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    updateToggle(next);
    Toast.show(`${next === 'dark' ? '🌙 Dark' : '☀️ Light'} mode enabled`, 'info');
  }

  function updateToggle(theme) {
    const toggleInput = document.getElementById('themeToggleInput');
    const themeBtn = document.getElementById('themeBtn');
    if (toggleInput) toggleInput.checked = theme === 'light';
    if (themeBtn) themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  function getCurrent() {
    return document.documentElement.getAttribute('data-theme') || 'dark';
  }

  return { init, toggle, getCurrent };
})();

window.Theme = Theme;

// ============================================================
// TOAST.JS — Notification Toasts
// ============================================================
const Toast = (function() {
  let container;

  function getContainer() {
    if (!container) {
      container = document.getElementById('toastContainer');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
      }
    }
    return container;
  }

  function show(message, type = 'info', duration = 3000) {
    const c = getContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icons = { success: '✅', info: 'ℹ️', error: '❌' };
    toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
    c.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('hide');
      toast.addEventListener('animationend', () => toast.remove());
    }, duration);
  }

  return { show };
})();

window.Toast = Toast;
