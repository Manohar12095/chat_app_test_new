// ============================================================
// SIDEBAR.JS — Conversation List, Search, Stories
// ============================================================
'use strict';

const Sidebar = (function() {
  let currentFilter = 'all';
  let searchQuery = '';

  function init() {
    renderStories();
    renderConversations();
    initSearch();
    initFilterTabs();
    initNewChatBtn();
    updateUserProfile();
  }

  function updateUserProfile() {
    const name = sessionStorage.getItem('chatUserName') || 'Alex Johnson';
    const el = document.getElementById('sidebarUserName');
    if (el) el.textContent = name;
    // Update global current user
    if (window.AppData) window.AppData.CURRENT_USER.name = name;
  }

  function renderStories() {
    const container = document.getElementById('storiesRow');
    if (!container) return;
    const { STORIES } = window.AppData;

    container.innerHTML = STORIES.map((s, i) => `
      <div class="story-item" onclick="Sidebar.openStory('${s.id}')" style="animation-delay:${i * 0.05}s">
        <div class="story-avatar-wrap">
          <div class="story-avatar">${s.avatar}</div>
          <div class="story-ring ${s.seen ? 'seen' : ''}"></div>
          ${s.isMe ? `<div class="story-add-btn">+</div>` : ''}
        </div>
        <span class="story-label">${s.isMe ? 'My Status' : s.name}</span>
      </div>
    `).join('');
  }

  function getFilteredContacts() {
    const { CONTACTS, CONVERSATIONS } = window.AppData;
    let contacts = [...CONTACTS];

    // Apply filter
    if (currentFilter === 'unread') {
      contacts = contacts.filter(c => (CONVERSATIONS[c.id]?.unread || 0) > 0);
    } else if (currentFilter === 'groups') {
      contacts = contacts.filter(c => c.isGroup);
    } else if (currentFilter === 'ai') {
      contacts = contacts.filter(c => c.isAI);
    }

    // Apply search
    if (searchQuery) {
      contacts = contacts.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (CONVERSATIONS[c.id]?.lastMessage?.text || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return contacts;
  }

  function renderConversations() {
    const { CONVERSATIONS } = window.AppData;
    const container = document.getElementById('conversationList');
    if (!container) return;

    const contacts = getFilteredContacts();

    if (contacts.length === 0) {
      container.innerHTML = `
        <div class="no-results animate-fadeIn">
          <span class="no-results-icon">🔍</span>
          No conversations found
        </div>`;
      return;
    }

    container.innerHTML = '';
    contacts.forEach((contact, i) => {
      const conv = CONVERSATIONS[contact.id];
      if (!conv) return;
      const last = conv.lastMessage;
      const unread = conv.unread || 0;
      const isActive = window.Chat && window.Chat.getActiveId() === contact.id;

      const item = document.createElement('div');
      item.className = `conversation-item ${isActive ? 'active' : ''}`;
      item.dataset.id = contact.id;
      item.style.animationDelay = `${i * 0.04}s`;
      item.style.animation = 'fadeUp 0.35s ease backwards';
      item.innerHTML = `
        <div class="conv-avatar-wrap">
          <div class="conv-avatar">${contact.avatar}</div>
          <div class="conv-status-dot ${contact.status}"></div>
        </div>
        <div class="conv-body">
          <div class="conv-top-row">
            <span class="conv-name">${highlightMatch(contact.name, searchQuery)}</span>
            <span class="conv-time ${unread ? 'unread-time' : ''}">${last.time}</span>
          </div>
          <div class="conv-bottom-row">
            <span class="conv-preview ${unread ? 'bold' : ''}">
              ${last.sent ? '✓ ' : ''}${highlightMatch(last.text, searchQuery)}
            </span>
            <div class="d-flex" style="display:flex;align-items:center;gap:4px;">
              ${unread ? `<span class="unread-badge">${unread > 99 ? '99+' : unread}</span>` : ''}
            </div>
          </div>
        </div>
      `;

      item.addEventListener('click', (e) => {
        addRipple(item, e);
        selectConversation(contact.id);
      });

      container.appendChild(item);
    });
  }

  function highlightMatch(text, query) {
    if (!query || !text) return text;
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    return text.replace(regex, '<mark style="background:rgba(0,230,118,0.3);border-radius:2px;color:inherit;">$1</mark>');
  }

  function addRipple(el, e) {
    const ripple = document.createElement('div');
    ripple.className = 'ripple-effect';
    const rect = el.getBoundingClientRect();
    ripple.style.left = `${e.clientX - rect.left}px`;
    ripple.style.top = `${e.clientY - rect.top}px`;
    el.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  }

  function selectConversation(contactId) {
    // Update active state
    document.querySelectorAll('.conversation-item').forEach(el => el.classList.remove('active'));
    const el = document.querySelector(`.conversation-item[data-id="${contactId}"]`);
    if (el) el.classList.add('active');

    // Zero out unread
    window.AppData.CONVERSATIONS[contactId].unread = 0;
    const badge = el?.querySelector('.unread-badge');
    if (badge) badge.remove();
    const timeEl = el?.querySelector('.conv-time');
    if (timeEl) timeEl.classList.remove('unread-time');
    const preview = el?.querySelector('.conv-preview');
    if (preview) preview.classList.remove('bold');

    // Load chat
    if (window.Chat) window.Chat.loadConversation(contactId);

    // On mobile, hide sidebar
    if (window.innerWidth <= 768) {
      document.querySelector('.sidebar')?.classList.add('mobile-hidden');
      if (window.MobileNav) window.MobileNav.setActive('chat');
    }
  }

  function initSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;
    input.addEventListener('input', function() {
      searchQuery = this.value.trim();
      renderConversations();
    });
  }

  function initFilterTabs() {
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', function() {
        document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.dataset.filter;
        renderConversations();
      });
    });
  }

  function initNewChatBtn() {
    const btn = document.getElementById('newChatBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      Toast.show('🚀 New chat feature coming soon!', 'info');
    });
  }

  function openStory(id) {
    const story = window.AppData.STORIES.find(s => s.id === id);
    Toast.show(`📸 ${story?.isMe ? 'Add your status' : story?.name + "'s status"} — Stories feature!`, 'info');
  }

  function refreshItem(contactId) {
    const conv = window.AppData.CONVERSATIONS[contactId];
    const el = document.querySelector(`.conversation-item[data-id="${contactId}"]`);
    if (!el || !conv) return;

    const last = conv.lastMessage;
    const unread = conv.unread || 0;
    const preview = el.querySelector('.conv-preview');
    const time = el.querySelector('.conv-time');
    if (preview) {
      preview.textContent = (last.sent ? '✓ ' : '') + last.text;
      if (unread) preview.classList.add('bold'); else preview.classList.remove('bold');
    }
    if (time) {
      time.textContent = last.time;
      if (unread) time.classList.add('unread-time'); else time.classList.remove('unread-time');
    }

    const existingBadge = el.querySelector('.unread-badge');
    if (unread > 0 && !existingBadge) {
      const badge = document.createElement('span');
      badge.className = 'unread-badge';
      badge.textContent = unread > 99 ? '99+' : unread;
      el.querySelector('.conv-bottom-row > div')?.appendChild(badge);
    } else if (!unread && existingBadge) {
      existingBadge.remove();
    }
  }

  return { init, renderConversations, refreshItem, openStory };
})();

window.Sidebar = Sidebar;
