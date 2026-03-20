// ============================================================
// CHAT.JS — Main Chat Window Engine
// ============================================================
'use strict';

const Chat = (function() {
  let activeContactId = null;
  let typingTimeout = null;
  let contextMenuTarget = null;
  let replyTo = null;

  function init() {
    initInput();
    initEmojiPicker();
    initContextMenu();
    initReplyBar();
  }

  function getActiveId() { return activeContactId; }

  function loadConversation(contactId) {
    activeContactId = contactId;
    clearSmartReplies();
    hideReplyBar();
    renderHeader(contactId);
    renderMessages(contactId);
    simulateTyping(contactId);
    if (window.Panel) window.Panel.loadContact(contactId);
  }

  function renderHeader(contactId) {
    const { CONTACTS } = window.AppData;
    const contact = CONTACTS.find(c => c.id === contactId);
    if (!contact) return;

    document.getElementById('chatHeaderAvatar').textContent = contact.avatar;
    document.getElementById('chatHeaderName').textContent = contact.name;
    const statusEl = document.getElementById('chatHeaderStatus');
    const dotEl = document.getElementById('chatStatusDot');
    const textEl = document.getElementById('chatStatusText');

    dotEl.className = 'status-dot ' + (contact.status === 'online' ? 'online' : '');
    textEl.textContent = contact.lastSeen || contact.status;
    if (contact.status === 'online') {
      textEl.style.color = 'var(--neon-green)';
    } else {
      textEl.style.color = 'var(--text-muted)';
    }

    // Show chat area, hide empty state
    document.getElementById('chatEmpty')?.classList.add('hidden');
    document.getElementById('chatWindow')?.classList.remove('hidden');

    // Auto-show smart replies for AI
    if (contactId === 'ai') {
      setTimeout(() => AI.showSmartReplies('ai'), 500);
    }
  }

  function renderMessages(contactId) {
    const { CONVERSATIONS, CONTACTS } = window.AppData;
    const conv = CONVERSATIONS[contactId];
    if (!conv) return;

    const container = document.getElementById('messagesContainer');
    if (!container) return;

    // Skeleton loading
    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;padding:8px 0;">
        ${[1,2,3,4].map(i => `
          <div style="display:flex;justify-content:${i%2?'flex-end':'flex-start'}">
            <div class="skeleton" style="width:${120+Math.random()*120}px;height:44px;border-radius:18px;"></div>
          </div>
        `).join('')}
      </div>`;

    setTimeout(() => {
      container.innerHTML = '';
      
      // Date separator
      const sep = createDateSeparator('Today');
      container.appendChild(sep);

      const contact = CONTACTS.find(c => c.id === contactId);

      conv.messages.forEach((msg, i) => {
        const isSent = msg.sent;
        const isGroup = contact?.isGroup;
        const showAvatar = !isSent && i === conv.messages.length - 1 ||
          (!isSent && i < conv.messages.length - 1 && conv.messages[i+1]?.sent);

        const row = createMessageRow(msg, isSent, showAvatar, contact, isGroup);
        container.appendChild(row);

        // Add reaction row if any
        if (msg.reactions && msg.reactions.length > 0) {
          const reactionRow = createReactionRow(msg.reactions, msg.id);
          reactionRow.style.justifyContent = isSent ? 'flex-end' : 'flex-start';
          reactionRow.style.paddingLeft = isSent ? '0' : '44px';
          reactionRow.style.paddingRight = isSent ? '0' : '0';
          container.appendChild(reactionRow);
        }
      });

      scrollToBottom(container, 'auto');
    }, 400);
  }

  function createDateSeparator(label) {
    const div = document.createElement('div');
    div.className = 'date-separator';
    div.innerHTML = `<span class="date-label">${label}</span>`;
    return div;
  }

  function createMessageRow(msg, isSent, showAvatar, contact, isGroup) {
    const row = document.createElement('div');
    row.className = `message-row ${isSent ? 'sent' : 'received'}`;
    row.dataset.msgId = msg.id;

    let avatarHtml = '';
    if (!isSent) {
      const senderContact = isGroup && msg.senderId 
        ? window.AppData.CONTACTS.find(c => c.id === msg.senderId) 
        : contact;
      avatarHtml = `
        <div class="message-avatar-mini ${showAvatar ? '' : 'hidden'}">
          ${senderContact?.avatar || contact?.avatar || '👤'}
        </div>`;
    }

    let contentHtml = '';

    // Group sender name
    let senderLabel = '';
    if (isGroup && !isSent && msg.senderName) {
      senderLabel = `<div class="group-sender-name">${msg.senderName}</div>`;
    }

    // Reply quote
    let replyHtml = '';
    if (msg.replyTo) {
      replyHtml = `
        <div class="reply-quote">
          <div class="reply-quote-name">${msg.replyTo.name}</div>
          <div class="reply-quote-text">${msg.replyTo.text}</div>
        </div>`;
    }

    if (msg.type === 'voice') {
      const bars = Array(18).fill(0).map((_, i) => {
        const h = [6,10,18,26,20,14,8,22,30,18,12,8,16,24,18,10,6,14][i] || 10;
        return `<div class="voice-bar" style="height:${h}px;"></div>`;
      }).join('');
      contentHtml = `
        <div class="message-bubble">
          ${replyHtml}
          <div class="voice-message">
            <button class="voice-play-btn" onclick="this.textContent=this.textContent==='▶'?'⏸':'▶'">▶</button>
            <div class="voice-waveform">${bars}</div>
            <span class="voice-duration">${msg.duration}</span>
          </div>
          <div class="message-meta">
            <span class="message-time">${msg.time}</span>
            ${isSent ? renderTicks(msg.status) : ''}
          </div>
        </div>`;
    } else {
      contentHtml = `
        <div class="message-bubble" oncontextmenu="Chat.showContextMenu(event,'${msg.id}')">
          ${replyHtml}
          <div class="message-text">${escapeHtml(msg.text)}</div>
          <div class="message-meta">
            <span class="message-time">${msg.time}</span>
            ${isSent ? renderTicks(msg.status) : ''}
          </div>
        </div>`;
    }

    row.innerHTML = `
      ${avatarHtml}
      <div class="message-bubble-wrap">
        ${senderLabel}
        ${contentHtml}
      </div>
    `;

    return row;
  }

  function renderTicks(status) {
    const tickSvg = `<svg viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1 4L4.5 7L11 1" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    if (status === 'sent') {
      return `<div class="ticks sent"><div class="tick">${tickSvg}</div></div>`;
    } else if (status === 'delivered') {
      return `<div class="ticks delivered"><div class="tick">${tickSvg}</div><div class="tick" style="margin-left:-6px">${tickSvg}</div></div>`;
    } else if (status === 'read') {
      return `<div class="ticks read"><div class="tick">${tickSvg}</div><div class="tick" style="margin-left:-6px">${tickSvg}</div></div>`;
    }
    return '';
  }

  function createReactionRow(reactions, msgId) {
    const row = document.createElement('div');
    row.className = 'reaction-row';
    row.id = `reactions-${msgId}`;
    row.innerHTML = reactions.map(r =>
      `<div class="reaction-pill" onclick="Chat.addReaction('${msgId}','${r.emoji}')">
        ${r.emoji} <span class="reaction-count">${r.count}</span>
      </div>`
    ).join('');
    return row;
  }

  function scrollToBottom(container, behavior = 'smooth') {
    container.scrollTo({ top: container.scrollHeight, behavior });
  }

  // -------- SEND MESSAGE --------
  function sendMessage(text) {
    if (!activeContactId || !text.trim()) return;
    const { CONVERSATIONS } = window.AppData;
    const conv = CONVERSATIONS[activeContactId];

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const msg = {
      id: 'msg_' + Date.now(),
      type: 'text',
      text: text.trim(),
      time: timeStr,
      sent: true,
      status: 'sent',
      reactions: [],
      replyTo: replyTo ? { name: replyTo.name, text: replyTo.text } : null,
    };

    conv.messages.push(msg);
    conv.lastMessage = { text: text.trim(), time: timeStr, sent: true };

    const container = document.getElementById('messagesContainer');
    const contact = window.AppData.CONTACTS.find(c => c.id === activeContactId);

    const row = createMessageRow(msg, true, false, contact, contact?.isGroup);
    container.appendChild(row);
    scrollToBottom(container);

    hideReplyBar();
    clearSmartReplies();
    Sidebar.refreshItem(activeContactId);

    // Simulate tick upgrades
    setTimeout(() => upgradeTickStatus(msg.id, 'delivered'), 800);
    setTimeout(() => upgradeTickStatus(msg.id, 'read'), 2200);

    // Simulate reply
    if (activeContactId !== 'me') {
      simulateReply(activeContactId, text);
    }
  }

  function sendVoiceMsg(duration) {
    if (!activeContactId) return;
    const { CONVERSATIONS } = window.AppData;
    const conv = CONVERSATIONS[activeContactId];
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const msg = {
      id: 'vmsg_' + Date.now(),
      type: 'voice',
      duration,
      time: timeStr,
      sent: true,
      status: 'sent',
      reactions: [],
    };

    conv.messages.push(msg);
    conv.lastMessage = { text: '🎙️ Voice message', time: timeStr, sent: true };

    const container = document.getElementById('messagesContainer');
    const contact = window.AppData.CONTACTS.find(c => c.id === activeContactId);
    const row = createMessageRow(msg, true, false, contact, contact?.isGroup);
    container.appendChild(row);
    scrollToBottom(container);
    Sidebar.refreshItem(activeContactId);

    setTimeout(() => upgradeTickStatus(msg.id, 'delivered'), 800);
    setTimeout(() => upgradeTickStatus(msg.id, 'read'), 2000);
    Toast.show('🎙️ Voice message sent!', 'success', 1500);
  }

  function upgradeTickStatus(msgId, status) {
    const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
    if (!row) return;
    const ticks = row.querySelector('.ticks');
    if (!ticks) return;
    ticks.className = `ticks ${status}`;
    // Update in data
    if (activeContactId) {
      const conv = window.AppData.CONVERSATIONS[activeContactId];
      const msg = conv?.messages.find(m => m.id === msgId);
      if (msg) msg.status = status;
    }
  }

  function simulateReply(contactId, userMsg) {
    const contact = window.AppData.CONTACTS.find(c => c.id === contactId);
    if (!contact) return;

    // Show typing
    showTyping(contact);

    const delay = 1200 + Math.random() * 2000;

    setTimeout(() => {
      hideTyping();

      let replyText;
      if (contactId === 'ai') {
        replyText = AI.getAIResponse(userMsg);
      } else {
        const pool = [
          'That sounds great! 😊',
          'Interesting, tell me more',
          'I\'ll get back to you on that 🔄',
          'Absolutely! 💯',
          '👍 Got it!',
          'Let me check and come back to you',
          'Nice! 🎉',
          'Sounds good to me!',
          'On it! 🚀',
        ];
        replyText = pool[Math.floor(Math.random() * pool.length)];
      }

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const replyMsg = {
        id: 'r_' + Date.now(),
        type: 'text',
        text: replyText,
        time: timeStr,
        sent: false,
        status: 'delivered',
        reactions: [],
      };

      const conv = window.AppData.CONVERSATIONS[contactId];
      conv.messages.push(replyMsg);
      conv.lastMessage = { text: replyText, time: timeStr, sent: false };

      const container = document.getElementById('messagesContainer');
      const row = createMessageRow(replyMsg, false, true, contact, contact?.isGroup);
      container.appendChild(row);
      scrollToBottom(container);
      Sidebar.refreshItem(contactId);

      // Show smart replies after AI/received response
      if (contactId === 'ai' || Math.random() > 0.6) {
        setTimeout(() => AI.showSmartReplies(contactId), 600);
      }
    }, delay);
  }

  function showTyping(contact) {
    const indicator = document.getElementById('typingIndicator');
    const avatarEl = document.getElementById('typingAvatar');
    const labelEl = document.getElementById('typingLabel');
    if (!indicator) return;

    if (avatarEl) avatarEl.textContent = contact.avatar;
    if (labelEl) labelEl.textContent = contact.name + ' is typing...';
    indicator.classList.remove('hidden');
    scrollToBottom(document.getElementById('messagesContainer'));
  }

  function hideTyping() {
    document.getElementById('typingIndicator')?.classList.add('hidden');
  }

  function simulateTyping(contactId) {
    const contact = window.AppData.CONTACTS.find(c => c.id === contactId);
    if (!contact || contact.status !== 'online') return;
    if (Math.random() > 0.4) return;

    setTimeout(() => {
      if (activeContactId !== contactId) return;
      showTyping(contact);
      setTimeout(() => {
        if (activeContactId === contactId) hideTyping();
      }, 2500);
    }, 1500);
  }

  // -------- EMOJI PICKER --------
  const EMOJIS = {
    '😊': ['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲'],
    '👍': ['👍','👎','👌','✌️','🤞','🤟','🤘','🤙','👋','🙌','🙏','💪','🦾','🤝','🫰','☝️'],
    '❤️': ['❤️','🧡','💛','💚','💙','💜','🤎','🖤','💕','💞','💓','💗','💘','💝','💟','❣️'],
    '🎉': ['🎉','🎊','🎈','🎁','🎀','🎆','🎇','✨','⭐','🌟','💫','🔥','💯','🏆','🥇','🎯'],
    '🍕': ['🍕','🍔','🌮','🍣','🍜','🍦','🍩','🍪','☕','🧃','🍺','🥂','🍷','🥃','🧋','🍹'],
    '🌍': ['🌍','🌎','🌏','🗺️','🏙️','🌃','🌅','🌄','🌠','🎑','🏕️','🌊','🌋','🏔️','🗻','🏟️'],
    '💻': ['💻','🖥️','📱','⌨️','🖨️','🖱️','💾','💿','📡','🔋','💡','🔬','🔭','📸','🎥','📺'],
    '🎵': ['🎵','🎶','🎸','🎹','🎺','🎻','🥁','🎷','🎤','🎧','📻','🎼','🎙️','🎚️','🎛️','🔊'],
  };

  const EMOJI_CATS = ['😊','👍','❤️','🎉','🍕','🌍','💻','🎵'];

  let currentEmojiCat = '😊';

  function initEmojiPicker() {
    const emojiBtn = document.getElementById('emojiBtn');
    const picker = document.getElementById('emojiPicker');
    if (!emojiBtn || !picker) return;

    // Render categories
    const catContainer = picker.querySelector('.emoji-categories');
    if (catContainer) {
      catContainer.innerHTML = EMOJI_CATS.map(cat =>
        `<button class="emoji-cat-btn ${cat === currentEmojiCat ? 'active' : ''}" data-cat="${cat}" onclick="Chat.switchEmojiCat('${cat}')">${cat}</button>`
      ).join('');
    }

    renderEmojiGrid(currentEmojiCat);

    emojiBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      picker.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!picker.contains(e.target) && e.target !== emojiBtn) {
        picker.classList.add('hidden');
      }
    });

    const emojiSearch = picker.querySelector('.emoji-search');
    if (emojiSearch) {
      emojiSearch.addEventListener('input', function() {
        filterEmojis(this.value);
      });
    }
  }

  function switchEmojiCat(cat) {
    currentEmojiCat = cat;
    document.querySelectorAll('.emoji-cat-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.cat === cat);
    });
    renderEmojiGrid(cat);
  }

  function renderEmojiGrid(cat) {
    const grid = document.querySelector('.emoji-grid');
    if (!grid) return;
    const emojis = EMOJIS[cat] || EMOJIS['😊'];
    grid.innerHTML = emojis.map(e =>
      `<button class="emoji-btn" onclick="Chat.insertEmoji('${e}')">${e}</button>`
    ).join('');
  }

  function filterEmojis(query) {
    const grid = document.querySelector('.emoji-grid');
    if (!grid) return;
    if (!query) { renderEmojiGrid(currentEmojiCat); return; }

    const allEmojis = Object.values(EMOJIS).flat();
    const filtered = allEmojis.filter(e => e.includes(query));
    grid.innerHTML = filtered.map(e =>
      `<button class="emoji-btn" onclick="Chat.insertEmoji('${e}')">${e}</button>`
    ).join('') || '<div style="color:var(--text-muted);font-size:0.82rem;padding:20px;text-align:center;">No results</div>';
  }

  function insertEmoji(emoji) {
    const input = document.getElementById('chatInput');
    if (!input) return;
    input.value += emoji;
    input.focus();
    document.getElementById('emojiPicker')?.classList.add('hidden');
  }

  // -------- INPUT --------
  function initInput() {
    const input = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    if (!input || !sendBtn) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const text = input.value.trim();
        if (text) { sendMessage(text); input.value = ''; }
      }
    });

    sendBtn.addEventListener('click', () => {
      const text = input.value.trim();
      if (text) { sendMessage(text); input.value = ''; }
    });

    input.addEventListener('input', function() {
      this.style.height = 'auto';
      this.style.height = Math.min(this.scrollHeight, 120) + 'px';
    });
  }

  // -------- CONTEXT MENU --------
  function initContextMenu() {
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.message-bubble')) {
        e.preventDefault();
      }
    });

    document.addEventListener('click', () => {
      document.getElementById('contextMenu')?.classList.add('hidden');
    });
  }

  function showContextMenu(e, msgId) {
    e.preventDefault();
    contextMenuTarget = msgId;
    const menu = document.getElementById('contextMenu');
    if (!menu) return;

    menu.classList.remove('hidden');
    menu.style.left = `${Math.min(e.clientX, window.innerWidth - 180)}px`;
    menu.style.top = `${Math.min(e.clientY, window.innerHeight - 220)}px`;
  }

  function contextAction(action) {
    const menu = document.getElementById('contextMenu');
    menu?.classList.add('hidden');

    if (!contextMenuTarget) return;
    const conv = window.AppData.CONVERSATIONS[activeContactId];
    const msg = conv?.messages.find(m => m.id === contextMenuTarget);
    if (!msg) return;

    switch(action) {
      case 'reply':
        const contact = window.AppData.CONTACTS.find(c => c.id === activeContactId);
        setReplyTo({ id: msg.id, name: msg.sent ? 'You' : contact?.name, text: msg.text || '🎙️ Voice' });
        break;
      case 'react':
        showReactionPicker(contextMenuTarget);
        break;
      case 'copy':
        if (msg.text) navigator.clipboard.writeText(msg.text).then(() => Toast.show('Copied!', 'success', 1500));
        break;
      case 'forward':
        Toast.show('📤 Forward feature coming soon!', 'info');
        break;
      case 'delete':
        deleteMessage(contextMenuTarget);
        break;
      case 'translate':
        Toast.show('🌐 Translating...', 'info', 1500);
        setTimeout(() => {
          Toast.show('Translation: "' + (msg.text || 'Voice message') + '"', 'success', 3000);
        }, 1000);
        break;
    }
  }

  function deleteMessage(msgId) {
    const conv = window.AppData.CONVERSATIONS[activeContactId];
    if (!conv) return;
    conv.messages = conv.messages.filter(m => m.id !== msgId);
    const row = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);
    if (row) {
      row.style.transform = 'scale(0)';
      row.style.opacity = '0';
      row.style.transition = 'all 0.3s ease';
      setTimeout(() => row.remove(), 300);
    }
    Toast.show('Message deleted', 'info', 1500);
  }

  function showReactionPicker(msgId) {
    const reactions = ['❤️', '😂', '😮', '😢', '😡', '👍', '🔥', '🎉'];
    const menu = document.getElementById('contextMenu');
    if (!menu) return;

    menu.classList.remove('hidden');
    menu.innerHTML = `
      <div style="display:flex;gap:6px;padding:8px;flex-wrap:wrap;">
        ${reactions.map(r => `
          <button style="background:none;border:none;font-size:1.4rem;cursor:pointer;padding:4px;border-radius:8px;transition:transform 0.2s;"
            onmouseover="this.style.transform='scale(1.3)'"
            onmouseout="this.style.transform='scale(1)'"
            onclick="Chat.addReaction('${msgId}','${r}')">
            ${r}
          </button>`).join('')}
      </div>`;
  }

  function addReaction(msgId, emoji) {
    document.getElementById('contextMenu')?.classList.add('hidden');
    const conv = window.AppData.CONVERSATIONS[activeContactId];
    const msg = conv?.messages.find(m => m.id === msgId);
    if (!msg) return;

    const existing = msg.reactions.find(r => r.emoji === emoji);
    if (existing) {
      existing.count++;
    } else {
      msg.reactions.push({ emoji, count: 1 });
    }

    // Update or create reaction row
    let reactionRow = document.getElementById(`reactions-${msgId}`);
    const msgRow = document.querySelector(`.message-row[data-msg-id="${msgId}"]`);

    if (reactionRow) {
      reactionRow.innerHTML = msg.reactions.map(r =>
        `<div class="reaction-pill" onclick="Chat.addReaction('${msgId}','${r.emoji}')">
          ${r.emoji} <span class="reaction-count">${r.count}</span>
        </div>`).join('');
    } else {
      reactionRow = createReactionRow(msg.reactions, msgId);
      const isSent = msg.sent;
      reactionRow.style.justifyContent = isSent ? 'flex-end' : 'flex-start';
      reactionRow.style.paddingLeft = isSent ? '0' : '44px';
      if (msgRow) msgRow.parentNode.insertBefore(reactionRow, msgRow.nextSibling);
    }
  }

  // -------- REPLY BAR --------
  function initReplyBar() {
    const closeBtn = document.getElementById('replyCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', hideReplyBar);
  }

  function setReplyTo(msg) {
    replyTo = msg;
    const bar = document.getElementById('replyBar');
    const name = document.getElementById('replyBarName');
    const preview = document.getElementById('replyBarPreview');
    if (bar) bar.classList.remove('hidden');
    if (name) name.textContent = msg.name;
    if (preview) preview.textContent = msg.text;
    document.getElementById('chatInput')?.focus();
  }

  function hideReplyBar() {
    replyTo = null;
    document.getElementById('replyBar')?.classList.add('hidden');
  }

  function clearSmartReplies() {
    const sr = document.getElementById('smartReplies');
    if (sr) { sr.classList.add('hidden'); sr.innerHTML = ''; }
  }

  function escapeHtml(text) {
    if (!text) return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
      .replace(/\n/g, '<br>');
  }

  return {
    init, getActiveId, loadConversation, sendMessage, sendVoiceMsg,
    showContextMenu, contextAction, addReaction, insertEmoji,
    switchEmojiCat, filterEmojis,
  };
})();

window.Chat = Chat;
