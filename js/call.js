// ============================================================
// CALL.JS — Voice & Video Call Overlay Logic
// ============================================================
'use strict';

const Call = (function() {
  let callTimerInterval = null;
  let seconds = 0;

  function init() {
    const endBtn = document.getElementById('callEndBtn');
    if (endBtn) endBtn.addEventListener('click', endCall);
  }

  function startCall(contactId, type = 'voice') {
    const overlay = document.getElementById('callOverlay');
    const nameEl = document.getElementById('callContactName');
    const avatarEl = document.getElementById('callContactAvatar');
    const typeEl = document.getElementById('callType');
    const statusEl = document.getElementById('callStatus');

    const contact = window.AppData.CONTACTS.find(c => c.id === contactId);
    if (!contact) return;

    if (overlay) overlay.classList.remove('hidden');
    if (nameEl) nameEl.textContent = contact.name;
    if (avatarEl) avatarEl.textContent = contact.avatar;
    if (typeEl) typeEl.textContent = type === 'voice' ? '📞 Voice Call' : '📹 Video Call';
    if (statusEl) statusEl.textContent = 'Calling...';

    // Simulate connection
    setTimeout(() => {
      if (!overlay?.classList.contains('hidden')) {
        statusEl.textContent = 'Connected';
        startTimer();
      }
    }, 2500);
  }

  function endCall() {
    const overlay = document.getElementById('callOverlay');
    if (overlay) overlay.classList.add('hidden');
    stopTimer();
    Toast.show('Call ended', 'info');
  }

  function startTimer() {
    stopTimer();
    seconds = 0;
    const timerEl = document.getElementById('callTimer');
    callTimerInterval = setInterval(() => {
      seconds++;
      const mins = Math.floor(seconds / 60);
      const secs = seconds % 60;
      if (timerEl) {
        timerEl.textContent = `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
      }
    }, 1000);
  }

  function stopTimer() {
    if (callTimerInterval) clearInterval(callTimerInterval);
    const timerEl = document.getElementById('callTimer');
    if (timerEl) timerEl.textContent = '00:00';
  }

  return { init, startCall, endCall };
})();

window.Call = Call;
