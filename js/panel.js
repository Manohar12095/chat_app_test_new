// ============================================================
// PANEL.JS — Right Smart Panel (Profile, Media, AI Suggestions)
// ============================================================
'use strict';

const Panel = (function() {
  let isOpen = false;

  function init() {
    const toggleBtn = document.getElementById('panelToggleBtn');
    const closeBtn = document.getElementById('panelCloseBtn');
    if (toggleBtn) toggleBtn.addEventListener('click', toggle);
    if (closeBtn) closeBtn.addEventListener('click', close);
    isOpen = false;
  }

  function toggle() {
    isOpen ? close() : open();
  }

  function open() {
    const panel = document.getElementById('smartPanel');
    if (panel) {
      panel.classList.remove('panel-closed');
      isOpen = true;
    }
  }

  function close() {
    const panel = document.getElementById('smartPanel');
    if (panel) {
      panel.classList.add('panel-closed');
      isOpen = false;
    }
  }

  function loadContact(contactId) {
    const { CONTACTS } = window.AppData;
    const contact = CONTACTS.find(c => c.id === contactId);
    if (!contact) return;

    const avatar = document.getElementById('panelAvatar');
    const name = document.getElementById('panelName');
    const status = document.getElementById('panelStatus');
    const bio = document.getElementById('panelBio');
    const phone = document.getElementById('panelPhone');
    const lastSeen = document.getElementById('panelLastSeen');

    if (avatar) avatar.textContent = contact.avatar;
    if (name) name.textContent = contact.name;
    if (status) {
      status.innerHTML = `<span style="width:7px;height:7px;border-radius:50%;background:var(--${contact.status === 'online' ? 'neon-green' : 'status-away'});display:inline-block;margin-right:5px;"></span>${contact.status === 'online' ? 'Online' : 'Away'}`;
    }
    if (bio) bio.textContent = contact.bio || '';
    if (phone) phone.textContent = contact.phone || (contact.isGroup ? 'Group Chat' : 'N/A');
    if (lastSeen) lastSeen.textContent = contact.lastSeen || '';

    // Load AI suggestions
    renderAISuggestions(contactId);
  }

  function renderAISuggestions(contactId) {
    const container = document.getElementById('panelAISuggestions');
    if (!container) return;

    const suggestions = [
      { label: '💡 Insight', text: 'This conversation has been very productive! You\'ve discussed 2 major projects.' },
      { label: '📅 Follow-up', text: 'You haven\'t spoken in a while. Consider scheduling a meeting.' },
      { label: '🎯 Action', text: 'There\'s an open task in this conversation. Follow up on the PR review.' },
    ];

    container.innerHTML = suggestions.map((s, i) => `
      <div class="ai-suggestion-card" style="animation-delay:${i * 0.1}s" onclick="Toast.show('AI suggestion applied!', 'success')">
        <div class="ai-suggestion-label">✨ ${s.label}</div>
        <div class="ai-suggestion-text">${s.text}</div>
      </div>
    `).join('');
  }

  return { init, toggle, open, close, loadContact };
})();

window.Panel = Panel;

// ============================================================
// CALL.JS — Voice/Video Call Overlay
// ============================================================
const Call = (function() {
  let callInterval = null;
  let callSeconds = 0;
  let isInCall = false;

  function init() {
    const endBtn = document.getElementById('callEndBtn');
    const muteBtn = document.getElementById('callMuteBtn');
    const speakerBtn = document.getElementById('callSpeakerBtn');
    const videoBtn = document.getElementById('callVideoBtn');

    if (endBtn) endBtn.addEventListener('click', endCall);
    if (muteBtn) muteBtn.addEventListener('click', () => {
      muteBtn.style.background = muteBtn.style.background ? '' : '#f44336';
      Toast.show(muteBtn.style.background ? '🔇 Muted' : '🔊 Unmuted', 'info', 1000);
    });
    if (speakerBtn) speakerBtn.addEventListener('click', () => {
      Toast.show('🔊 Speaker toggled', 'info', 1000);
    });
    if (videoBtn) videoBtn.addEventListener('click', () => {
      Toast.show('📹 Video toggle coming soon!', 'info', 1500);
    });
  }

  function startCall(contactId, type = 'voice') {
    const { CONTACTS } = window.AppData;
    const contact = CONTACTS.find(c => c.id === contactId);
    if (!contact) return;

    const overlay = document.getElementById('callOverlay');
    const avatar = document.getElementById('callContactAvatar');
    const name = document.getElementById('callContactName');
    const callStatus = document.getElementById('callStatus');
    const callType = document.getElementById('callType');

    if (avatar) avatar.textContent = contact.avatar;
    if (name) name.textContent = contact.name;
    if (callStatus) callStatus.textContent = 'Calling...';
    if (callType) callType.textContent = type === 'video' ? '📹 Video Call' : '📞 Voice Call';

    overlay?.classList.remove('hidden');
    isInCall = true;
    callSeconds = 0;

    // Simulate call connecting
    setTimeout(() => {
      if (!isInCall) return;
      if (callStatus) callStatus.textContent = 'Connected';
      startCallTimer();
    }, 2500);

    Toast.show(`${type === 'video' ? '📹' : '📞'} ${type} call started with ${contact.name}`, 'success', 2000);
  }

  function startCallTimer() {
    const timerEl = document.getElementById('callTimer');
    callInterval = setInterval(() => {
      callSeconds++;
      const mins = Math.floor(callSeconds / 60).toString().padStart(2, '0');
      const secs = (callSeconds % 60).toString().padStart(2, '0');
      if (timerEl) timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  function endCall() {
    isInCall = false;
    clearInterval(callInterval);
    callSeconds = 0;
    document.getElementById('callOverlay')?.classList.add('hidden');
    const timerEl = document.getElementById('callTimer');
    if (timerEl) timerEl.textContent = '00:00';
    Toast.show('📵 Call ended', 'info', 1500);
  }

  return { init, startCall, endCall };
})();

window.Call = Call;
