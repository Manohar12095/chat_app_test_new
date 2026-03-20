// ============================================================
// APP.JS — Bootstrap & Mobile Navigation
// ============================================================
'use strict';

const App = (function() {
  function init() {
    // Initialize all modules
    Theme.init();
    Chat.init();
    Sidebar.init();
    Panel.init();
    Voice.init();
    AI.init();
    Call.init();

    // Mobile navigation
    initMobileNav();

    // Theme button
    const themeBtn = document.getElementById('themeBtn');
    if (themeBtn) themeBtn.addEventListener('click', Theme.toggle);

    // Header action buttons
    initHeaderButtons();

    // Check if returning to first conversation
    const initContact = 'c1';
    if (window.innerWidth > 768) {
      // Auto-load first conversation on desktop
      setTimeout(() => {
        Sidebar.init();
        setTimeout(() => {
          document.querySelector(`.conversation-item[data-id="${initContact}"]`)?.click();
        }, 200);
      }, 100);
    }

    // Welcome toast
    const name = sessionStorage.getItem('chatUserName') || 'Alex';
    setTimeout(() => Toast.show(`👋 Welcome back, ${name}!`, 'success', 3000), 600);
  }

  function initHeaderButtons() {
    // Audio call button
    document.getElementById('voiceCallBtn')?.addEventListener('click', () => {
      const id = window.Chat?.getActiveId();
      if (id) Call.startCall(id, 'voice');
      else Toast.show('Select a conversation first', 'info');
    });

    // Video call button
    document.getElementById('videoCallBtn')?.addEventListener('click', () => {
      const id = window.Chat?.getActiveId();
      if (id) Call.startCall(id, 'video');
      else Toast.show('Select a conversation first', 'info');
    });

    // Header info / profile toggle
    document.getElementById('chatHeaderAvatar')?.addEventListener('click', Panel.toggle);
    document.getElementById('chatHeaderName')?.addEventListener('click', Panel.toggle);

    // Settings 
    document.getElementById('settingsBtn')?.addEventListener('click', () => {
      Toast.show('⚙️ Settings panel — Toggle options in the right panel!', 'info');
      Panel.open();
    });

    // Search in chat
    document.getElementById('chatSearchBtn')?.addEventListener('click', () => {
      Toast.show('🔍 In-chat search coming soon!', 'info');
    });

    // Back button on mobile
    document.getElementById('chatBackBtn')?.addEventListener('click', () => {
      document.querySelector('.sidebar')?.classList.remove('mobile-hidden');
      document.getElementById('chatWindow')?.classList.add('hidden');
      document.getElementById('chatEmpty')?.classList.remove('hidden');
      if (window.MobileNav) MobileNav.setActive('chats');
    });

    // AI modal close
    document.getElementById('aiModalClose')?.addEventListener('click', () => {
      AI.closeModal();
    });
    document.getElementById('aiModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'aiModal') AI.closeModal();
    });

    // Theme toggle in panel
    const panelThemeInput = document.getElementById('themeToggleInput');
    if (panelThemeInput) {
      panelThemeInput.addEventListener('change', Theme.toggle);
    }
  }

  function initMobileNav() {
    const MobileNav = {
      setActive(tab) {
        document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.tab === tab);
        });
      }
    };
    window.MobileNav = MobileNav;

    document.querySelectorAll('.mobile-nav-btn').forEach(btn => {
      btn.addEventListener('click', function() {
        const tab = this.dataset.tab;
        MobileNav.setActive(tab);

        const sidebar = document.querySelector('.sidebar');
        const chatWindow = document.getElementById('chatWindow');
        const smartPanel = document.getElementById('smartPanel');

        // Reset
        sidebar?.classList.add('mobile-hidden');
        smartPanel?.classList.add('hidden');

        if (tab === 'chats') {
          sidebar?.classList.remove('mobile-hidden');
        } else if (tab === 'chat') {
          // Stay in chat view
          sidebar?.classList.add('mobile-hidden');
        } else if (tab === 'status') {
          sidebar?.classList.remove('mobile-hidden');
          Toast.show('📸 Status/Stories feature!', 'info');
        } else if (tab === 'profile') {
          smartPanel?.classList.remove('hidden');
          sidebar?.classList.add('mobile-hidden');
        }
      });
    });
  }

  return { init };
})();

// Boot on DOM ready
document.addEventListener('DOMContentLoaded', App.init);
