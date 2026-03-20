// ============================================================
// AI.JS — AI Assistant, Smart Replies, Summarize, Translate
// ============================================================
'use strict';

const AI = (function() {
  let panelOpen = false;

  function init() {
    const botAvatar = document.getElementById('aiBotAvatar');
    const aiPanel = document.getElementById('aiPanel');
    const summarizeBtn = document.getElementById('aiSummarizeBtn');
    const translateBtn = document.getElementById('aiTranslateBtn');
    const suggestBtn = document.getElementById('aiSuggestBtn');
    const headerAIBtn = document.getElementById('headerAIBtn');

    if (botAvatar) {
      botAvatar.addEventListener('click', () => togglePanel());
    }

    if (headerAIBtn) {
      headerAIBtn.addEventListener('click', () => togglePanel());
    }

    if (summarizeBtn) summarizeBtn.addEventListener('click', summarizeConversation);
    if (translateBtn) translateBtn.addEventListener('click', translateLast);
    if (suggestBtn) suggestBtn.addEventListener('click', suggestReplies);

    // Close panel on outside click
    document.addEventListener('click', (e) => {
      const panel = document.getElementById('aiPanel');
      const bot = document.getElementById('aiBotAvatar');
      if (panel && !panel.classList.contains('hidden') &&
          !panel.contains(e.target) && !bot?.contains(e.target)) {
        hidePanel();
      }
    });
  }

  function togglePanel() {
    const panel = document.getElementById('aiPanel');
    if (!panel) return;
    panelOpen ? hidePanel() : showPanel();
  }

  function showPanel() {
    const panel = document.getElementById('aiPanel');
    if (panel) {
      panel.classList.remove('hidden');
      panelOpen = true;
    }
  }

  function hidePanel() {
    const panel = document.getElementById('aiPanel');
    if (panel) {
      panel.classList.add('hidden');
      panelOpen = false;
    }
  }

  function summarizeConversation() {
    hidePanel();
    const activeId = window.Chat?.getActiveId();
    if (!activeId) {
      Toast.show('Open a conversation first', 'info');
      return;
    }

    const modal = document.getElementById('aiModal');
    const modalTitle = document.getElementById('aiModalTitle');
    const modalBody = document.getElementById('aiModalBody');
    if (!modal) return;

    modalTitle.textContent = '🧠 AI Summary';
    modalBody.textContent = 'Analyzing conversation...';
    modal.classList.remove('hidden');

    setTimeout(() => {
      const { CONVERSATIONS } = window.AppData;
      const msgs = CONVERSATIONS[activeId]?.messages || [];
      const msgCount = msgs.length;
      const { AI_RESPONSES } = window.AppData;
      const summary = AI_RESPONSES.summary[Math.floor(Math.random() * AI_RESPONSES.summary.length)];
      modalBody.innerHTML = `
        <div style="margin-bottom:10px;color:var(--text-muted);font-size:0.82rem;">📊 ${msgCount} messages analyzed</div>
        ${summary}
      `;
    }, 800);
  }

  function translateLast() {
    hidePanel();
    const activeId = window.Chat?.getActiveId();
    if (!activeId) {
      Toast.show('Open a conversation first', 'info');
      return;
    }
    const modal = document.getElementById('aiModal');
    const modalTitle = document.getElementById('aiModalTitle');
    const modalBody = document.getElementById('aiModalBody');
    if (!modal) return;

    modalTitle.textContent = '🌐 Translation';
    modalBody.textContent = 'Translating latest message...';
    modal.classList.remove('hidden');

    setTimeout(() => {
      const { AI_RESPONSES } = window.AppData;
      const tr = AI_RESPONSES.translate[Math.floor(Math.random() * AI_RESPONSES.translate.length)];
      modalBody.innerHTML = tr;
    }, 700);
  }

  function suggestReplies() {
    hidePanel();
    const activeId = window.Chat?.getActiveId();
    if (!activeId) {
      Toast.show('Open a conversation first', 'info');
      return;
    }
    showSmartReplies(activeId);
    Toast.show('✨ Smart replies generated!', 'success', 2000);
  }

  function showSmartReplies(contactId) {
    const { SMART_REPLIES } = window.AppData;
    const replies = SMART_REPLIES[contactId] || SMART_REPLIES['c1'];
    const container = document.getElementById('smartReplies');
    if (!container) return;

    container.classList.remove('hidden');
    container.innerHTML = replies.map((r, i) => `
      <button class="smart-reply-btn" style="animation-delay:${i * 0.08}s" onclick="AI.useReply('${r.replace(/'/g, "\\'")}')">
        ${r}
      </button>
    `).join('');

    // Auto-hide after 30 seconds
    setTimeout(() => container.classList.add('hidden'), 30000);
  }

  function useReply(text) {
    const input = document.getElementById('chatInput');
    if (input) {
      input.value = text;
      input.focus();
    }
    document.getElementById('smartReplies')?.classList.add('hidden');
  }

  function getAIResponse(userMessage) {
    const { AI_RESPONSES } = window.AppData;
    const msg = userMessage.toLowerCase();
    let responses;

    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
      responses = AI_RESPONSES.greet;
    } else if (msg.includes('summarize') || msg.includes('summary')) {
      responses = AI_RESPONSES.summary;
    } else if (msg.includes('translate') || msg.includes('translation')) {
      responses = AI_RESPONSES.translate;
    } else {
      responses = AI_RESPONSES.default;
    }

    return responses[Math.floor(Math.random() * responses.length)];
  }

  function closeModal() {
    document.getElementById('aiModal')?.classList.add('hidden');
  }

  return { init, showSmartReplies, useReply, getAIResponse, closeModal };
})();

window.AI = AI;
