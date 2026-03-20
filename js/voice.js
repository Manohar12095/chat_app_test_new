// ============================================================
// VOICE.JS — Voice Recording, Waveform, Voice-to-Text
// ============================================================
'use strict';

const Voice = (function() {
  let isRecording = false;
  let timerInterval = null;
  let seconds = 0;
  let animFrame = null;
  let recognition = null;

  function init() {
    const micBtn = document.getElementById('micBtn');
    const voiceCancelBtn = document.getElementById('voiceCancelBtn');
    const voiceSendBtn = document.getElementById('voiceSendBtn');
    const voiceInputBtn = document.getElementById('voiceInputBtn');

    if (micBtn) micBtn.addEventListener('mousedown', startRecording);
    if (micBtn) micBtn.addEventListener('touchstart', (e) => { e.preventDefault(); startRecording(); });
    if (voiceCancelBtn) voiceCancelBtn.addEventListener('click', cancelRecording);
    if (voiceSendBtn) voiceSendBtn.addEventListener('click', sendVoiceMessage);
    if (voiceInputBtn) voiceInputBtn.addEventListener('click', startVoiceInput);
  }

  function startRecording() {
    isRecording = true;
    seconds = 0;

    // Show recording UI
    document.querySelector('.chat-input-row').style.display = 'none';
    document.getElementById('voiceRecordingUI').classList.remove('hidden');

    // Start timer
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);

    // Animate waveform
    animateWaveform();

    Toast.show('🎙️ Recording... release or click send', 'info', 2000);
  }

  function updateTimer() {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    const el = document.getElementById('voiceTimer');
    if (el) el.textContent = `${mins}:${secs}`;
    seconds++;

    if (seconds > 120) {
      sendVoiceMessage();
    }
  }

  function animateWaveform() {
    const bars = document.querySelectorAll('.voice-wave-bar');
    if (!bars.length) return;

    function step() {
      if (!isRecording) return;
      bars.forEach(bar => {
        const h = Math.random() * 32 + 6;
        bar.style.height = h + 'px';
      });
      animFrame = requestAnimationFrame(() => setTimeout(step, 80));
    }
    step();
  }

  function stopRecording() {
    isRecording = false;
    clearInterval(timerInterval);
    if (animFrame) cancelAnimationFrame(animFrame);

    // Reset waveform
    document.querySelectorAll('.voice-wave-bar').forEach(b => b.style.height = '8px');

    // Hide recording UI, show input row
    document.getElementById('voiceRecordingUI').classList.add('hidden');
    document.querySelector('.chat-input-row').style.display = 'flex';
  }

  function cancelRecording() {
    stopRecording();
    Toast.show('Recording cancelled', 'info', 1500);
  }

  function sendVoiceMessage() {
    const duration = seconds;
    stopRecording();

    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    const durationStr = mins > 0 ? `${mins}:${secs.toString().padStart(2,'0')}` : `0:${secs.toString().padStart(2,'0')}`;

    if (window.Chat) {
      window.Chat.sendVoiceMsg(durationStr || '0:05');
    }
  }

  function startVoiceInput() {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      Toast.show('⚠️ Voice input not supported in this browser', 'error');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    const voiceBtn = document.getElementById('voiceInputBtn');
    if (voiceBtn) {
      voiceBtn.classList.add('animate-pulse');
      voiceBtn.style.color = '#f44336';
    }

    Toast.show('🎤 Listening... speak now', 'info', 2000);

    recognition.onresult = function(e) {
      const transcript = Array.from(e.results)
        .map(r => r[0].transcript)
        .join('');
      const input = document.getElementById('chatInput');
      if (input) input.value = transcript;
    };

    recognition.onerror = function() {
      Toast.show('Could not understand audio', 'error', 2000);
    };

    recognition.onend = function() {
      if (voiceBtn) {
        voiceBtn.classList.remove('animate-pulse');
        voiceBtn.style.color = '';
      }
    };

    recognition.start();
  }

  return { init };
})();

window.Voice = Voice;
