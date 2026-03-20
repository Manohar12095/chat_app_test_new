// ============================================================
// MOCK DATA — Contacts, Conversations, Messages
// ============================================================

const CURRENT_USER = {
  id: 'me',
  name: 'Alex Johnson',
  avatar: '🧑‍💼',
  status: 'online',
  bio: 'Available',
  phone: '+1 (555) 000-1234'
};

const CONTACTS = [
  {
    id: 'c1', name: 'Sarah Chen', avatar: '👩‍💻', 
    status: 'online', bio: 'Coding & coffee ☕', phone: '+1 (555) 111-2222',
    lastSeen: 'Online',
  },
  {
    id: 'c2', name: 'Marcus Rodriguez', avatar: '👨‍🎨',
    status: 'online', bio: 'Design is thinking made visual', phone: '+1 (555) 222-3333',
    lastSeen: 'Online',
  },
  {
    id: 'c3', name: 'Priya Patel', avatar: '👩‍🔬',
    status: 'away', bio: 'Busy innovating 🚀', phone: '+1 (555) 333-4444',
    lastSeen: 'Last seen 2h ago',
  },
  {
    id: 'c4', name: 'Team Nexus 🚀', avatar: '🏢',
    status: 'online', bio: 'Group · 8 members', phone: null,
    lastSeen: 'Team Project',
    isGroup: true,
  },
  {
    id: 'c5', name: 'Jordan Kim', avatar: '🧑‍🚀',
    status: 'offline', bio: 'Explorer of the digital frontier', phone: '+1 (555) 444-5555',
    lastSeen: 'Last seen yesterday',
  },
  {
    id: 'c6', name: 'Luna Zhang', avatar: '👩‍🎤',
    status: 'online', bio: '🎵 Music & Moments', phone: '+1 (555) 555-6666',
    lastSeen: 'Online',
  },
  {
    id: 'c7', name: 'Dev Collective', avatar: '💻',
    status: 'online', bio: 'Group · 15 members', phone: null,
    lastSeen: 'Open Source Group',
    isGroup: true,
  },
  {
    id: 'ai', name: 'Nexus AI', avatar: '🤖',
    status: 'online', bio: 'Your intelligent assistant — always here to help', phone: null,
    lastSeen: 'AI Assistant',
    isAI: true,
  }
];

// Stories data
const STORIES = [
  { id: 'me', name: 'My Status', avatar: '🧑‍💼', seen: true, isMe: true },
  { id: 's1', name: 'Sarah', avatar: '👩‍💻', seen: false },
  { id: 's2', name: 'Marcus', avatar: '👨‍🎨', seen: false },
  { id: 's3', name: 'Priya', avatar: '👩‍🔬', seen: true },
  { id: 's4', name: 'Luna', avatar: '👩‍🎤', seen: false },
  { id: 's5', name: 'Jordan', avatar: '🧑‍🚀', seen: true },
];

// Conversations (indexed by contact id)
const CONVERSATIONS = {
  'c1': {
    unread: 3,
    lastMessage: { text: 'Can you review my PR? 🙏', time: '10:42 AM', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'Hey! Are you free today? 😊', time: '9:00 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm2', type: 'text', text: 'Yeah! What\'s up?', time: '9:05 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'I just shipped the new feature 🎉 The animations are smooth as butter!', time: '9:08 AM', sent: false, status: 'read', reactions: [{ emoji: '🔥', count: 2 }] },
      { id: 'm4', type: 'text', text: 'Wow that\'s amazing! Can\'t wait to see it in action', time: '9:10 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm5', type: 'voice', duration: '0:32', time: '9:15 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm6', type: 'text', text: 'Yeah totally! I\'ll set up a demo this afternoon. Is 3pm good?', time: '9:18 AM', sent: true, status: 'read', reactions: [{ emoji: '👍', count: 1 }] },
      { id: 'm7', type: 'text', text: 'Perfect! See you then. Also I pushed the dark mode toggle — looks 🔥', time: '9:45 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm8', type: 'text', text: 'Just checked it out — this is incredible work Sarah! 💯', time: '10:20 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm9', type: 'text', text: 'Thank you so much! 🙌 By the way...', time: '10:38 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm10', type: 'text', text: 'Can you review my PR? 🙏', time: '10:42 AM', sent: false, status: 'delivered', reactions: [] },
    ]
  },
  'c2': {
    unread: 1,
    lastMessage: { text: 'New mockups are ready!', time: '9:15 AM', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'Morning! I\'ve been working on the new dashboard concept', time: '8:00 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm2', type: 'text', text: 'Oh nice! Share it when it\'s ready', time: '8:30 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'The color palette is giving me life rn ✨', time: '8:45 AM', sent: false, status: 'read', reactions: [{ emoji: '😍', count: 1 }] },
      { id: 'm4', type: 'text', text: 'New mockups are ready! Check your email', time: '9:15 AM', sent: false, status: 'delivered', reactions: [] },
    ]
  },
  'c3': {
    unread: 0,
    lastMessage: { text: 'The analysis results are in 📊', time: 'Yesterday', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'Hi! I\'ve been running the model all night...', time: 'Yesterday, 11:30 PM', sent: false, status: 'read', reactions: [] },
      { id: 'm2', type: 'text', text: 'Any results yet?', time: 'Yesterday, 11:31 PM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'The analysis results are in 📊', time: 'Yesterday, 11:45 PM', sent: false, status: 'read', reactions: [{ emoji: '🎉', count: 3 }] },
    ]
  },
  'c4': {
    unread: 12,
    lastMessage: { text: 'Marcus: Deploy is live! 🚀', time: '11:01 AM', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'We\'re doing the final code review at 2pm', time: '10:00 AM', sent: false, status: 'read', reactions: [], senderName: 'Sarah', senderId: 'c1' },
      { id: 'm2', type: 'text', text: 'I\'ll be there! 👋', time: '10:05 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'Same, blocking my calendar now', time: '10:06 AM', sent: false, status: 'read', reactions: [], senderName: 'Priya', senderId: 'c3' },
      { id: 'm4', type: 'text', text: 'Just merged the last feature branch 🎯', time: '10:48 AM', sent: false, status: 'read', reactions: [{ emoji: '🔥', count: 5 }], senderName: 'Marcus', senderId: 'c2' },
      { id: 'm5', type: 'text', text: 'Let\'s go! Deployment pipeline starting now...', time: '11:00 AM', sent: false, status: 'read', reactions: [], senderName: 'Luna', senderId: 'c6' },
      { id: 'm6', type: 'text', text: 'Deploy is live! 🚀', time: '11:01 AM', sent: false, status: 'delivered', reactions: [{ emoji: '🎉', count: 8 }, { emoji: '🙌', count: 4 }], senderName: 'Marcus', senderId: 'c2' },
    ]
  },
  'c5': {
    unread: 0,
    lastMessage: { text: 'Let\'s catch up soon!', time: 'Mon', sent: true },
    messages: [
      { id: 'm1', type: 'text', text: 'Hey Jordan! Long time no chat', time: 'Mon, 3:00 PM', sent: true, status: 'read', reactions: [] },
      { id: 'm2', type: 'text', text: 'Alex! Yes it\'s been a minute. How are you?', time: 'Mon, 3:05 PM', sent: false, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'Doing great! Working on some cool projects', time: 'Mon, 3:08 PM', sent: true, status: 'read', reactions: [] },
      { id: 'm4', type: 'text', text: 'Let\'s catch up soon!', time: 'Mon, 3:45 PM', sent: true, status: 'read', reactions: [{ emoji: '❤️', count: 1 }] },
    ]
  },
  'c6': {
    unread: 5,
    lastMessage: { text: '🎵 Just dropped a new track!', time: '8:22 AM', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'Good morning world! 🌅', time: '7:30 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm2', type: 'text', text: 'Morning Luna! 🌟', time: '7:35 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'voice', duration: '1:04', time: '8:00 AM', sent: false, status: 'read', reactions: [] },
      { id: 'm4', type: 'text', text: '🎵 Just dropped a new track! Let me know what you think', time: '8:22 AM', sent: false, status: 'delivered', reactions: [] },
    ]
  },
  'c7': {
    unread: 28,
    lastMessage: { text: 'PR #247 needs review ASAP', time: '11:15 AM', sent: false },
    messages: [
      { id: 'm1', type: 'text', text: 'Good morning devs! 🚀', time: '8:00 AM', sent: false, status: 'read', reactions: [], senderName: 'Sarah', senderId: 'c1' },
      { id: 'm2', type: 'text', text: 'Morning! Who\'s on call today?', time: '8:15 AM', sent: true, status: 'read', reactions: [] },
      { id: 'm3', type: 'text', text: 'PR #247 needs review ASAP — blocking the release', time: '11:15 AM', sent: false, status: 'delivered', reactions: [{ emoji: '👀', count: 3 }], senderName: 'Jordan', senderId: 'c5' },
    ]
  },
  'ai': {
    unread: 0,
    lastMessage: { text: 'How can I assist you today?', time: '10:00 AM', sent: false },
    messages: [
      { id: 'ai1', type: 'text', text: '👋 Hi! I\'m Nexus AI, your intelligent assistant. I can help you summarize conversations, translate messages, suggest replies, and much more!', time: '10:00 AM', sent: false, status: 'read', reactions: [] },
      { id: 'ai2', type: 'text', text: 'How can I assist you today?', time: '10:00 AM', sent: false, status: 'read', reactions: [] },
    ]
  }
};

// Smart replies mapped to contact
const SMART_REPLIES = {
  'c1': ['Sure! 👍', 'Give me a moment', 'On it!', 'Looks great! 🔥', 'Can we talk later?'],
  'c2': ['Love it! 😍', 'Send me the file', 'Let\'s iterate on it', 'This is fire 🔥'],
  'c3': ['Impressive!', 'Share the data', 'What\'s the accuracy?', 'Well done! 🎉'],
  'c4': ['Great work team!', '🙌', 'I\'ll check it now', 'LFG! 🚀'],
  'c5': ['Absolutely!', 'Miss chatting!', 'Let\'s do coffee ☕', 'Next week?'],
  'c6': ['Love it! 🎵', 'Drop the link!', 'Sounds amazing!', '🔥🔥🔥'],
  'c7': ['On it! 💪', 'Assigning now', 'Who can take this?', 'I\'ll review'],
  'ai': ['Summarize my chats', 'Help me draft a reply', 'Translate something', 'What can you do?'],
};

// AI Response templates
const AI_RESPONSES = {
  greet: [
    'Hello! 👋 How can I help you today?',
    'Hi there! Ready to assist you with anything you need! 🤖',
  ],
  summary: [
    '📝 **Chat Summary**: The conversation covers multiple technical discussions about project deployment, code reviews, and design updates. Key action items include reviewing PR #247 and attending the 2pm standup.',
    '📋 **Summary**: Recent messages discuss feature shipping, UI animations, and team collaboration. Primary topic: product launch preparation and code review assignments.',
  ],
  translate: [
    '🌐 **Translation**: Here\'s the English translation of that message for you.',
    '🌐 Translated successfully! The original message says: "Great work on the project today!"',
  ],
  default: [
    'I understand! Let me help you with that. Give me a moment to process... 🧠',
    'Great question! Based on the conversation context, here\'s what I suggest...',
    'I\'ve analyzed the conversation and here are my recommendations! 💡',
    'Sure! I can definitely help with that. Here\'s what I found... 🔍',
  ]
};

// Export for module access
window.AppData = {
  CURRENT_USER,
  CONTACTS,
  STORIES,
  CONVERSATIONS,
  SMART_REPLIES,
  AI_RESPONSES,
};
