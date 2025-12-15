// assistantBrain.js
// Core command routing and AI fallback. Backend placeholder: POST /api/ai { prompt }

const normalize = (text) => text.toLowerCase().trim();

const commandMatchers = [
  {
    type: 'openApp',
    match: (t) => /open (notes?|tasks?|assistant|home|settings?)/.test(t),
    extract: (t) => {
      if (t.includes('note')) return 'notes';
      if (t.includes('task')) return 'tasks';
      if (t.includes('assistant') || t.includes('assistant')) return 'assistant';
      if (t.includes('setting')) return 'settings';
      return 'home';
    },
  },
  {
    type: 'createNote',
    match: (t) => /create (a )?note/.test(t),
  },
  {
    type: 'showTime',
    match: (t) => /(what time|current time|show time)/.test(t),
  },
  {
    type: 'searchWeb',
    match: (t) => /search (the )?web|google /.test(t),
    extract: (t) => t.replace(/.*search (the )?web for|.*google /, '').trim(),
  },
];

const detectCommand = (text) => {
  const t = normalize(text);
  for (const cmd of commandMatchers) {
    if (cmd.match(t)) {
      return { type: cmd.type, payload: cmd.extract ? cmd.extract(t) : undefined };
    }
  }
  return { type: 'unknown' };
};

export const assist = async ({ text, handlers }) => {
  const { openApp, createNote, showTime, searchWeb } = handlers;
  const intent = detectCommand(text);

  switch (intent.type) {
    case 'openApp': {
      const app = intent.payload || 'home';
      openApp?.(app);
      return { sender: 'bot', text: `Opening ${app}...` };
    }
    case 'createNote': {
      createNote?.();
      return { sender: 'bot', text: 'New note created. Ready when you are.' };
    }
    case 'showTime': {
      const now = showTime?.() || new Date().toLocaleTimeString();
      return { sender: 'bot', text: `Current time: ${now}` };
    }
    case 'searchWeb': {
      const query = intent.payload || 'your query';
      searchWeb?.(query);
      return { sender: 'bot', text: `Searching the web for "${query}" (placeholder).` };
    }
    default:
      break;
  }

  // Fallback to LLM backend
  try {
    const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000';
    const res = await fetch(`${backendUrl}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: text }),
    });
    if (!res.ok) throw new Error(`AI request failed with status ${res.status}`);
    const data = await res.json();
    if (data.success === false) throw new Error(data.error || 'Unknown error');
    return { sender: 'bot', text: data?.reply || 'Here is the response.' };
  } catch (err) {
    console.error('Assistant error:', err);
    return { sender: 'bot', text: `I had trouble processing that: ${err.message}` };
  }
};

/**
 * Backend placeholder:
 * POST /api/ai
 * body: { "prompt": "user text" }
 * response: { "reply": "assistant text" }
 */
