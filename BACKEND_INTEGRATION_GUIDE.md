# Neural OS - Complete Setup & Integration Guide

A futuristic React-based AI operating system with Express backend, LLM integration, and advanced animations.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- OpenAI or Groq API key

### Frontend Setup (React)

```bash
cd newapp
npm install
npm start
```

Frontend runs at: **http://localhost:3000**

### Backend Setup (Express + LLM)

```bash
cd newapp/server
npm install
# Configure .env with your API key (see section below)
npm run dev
```

Backend runs at: **http://localhost:5000**

---

## 📋 Configuration

### Frontend Environment (.env in `newapp/`)

```env
# Backend API URL
REACT_APP_BACKEND_URL=http://localhost:5000

# Development credentials (for demo auth)
REACT_APP_DEV_EMAIL=dev@neuralos.local
REACT_APP_DEV_PASSWORD=DevPass123!
REACT_APP_DEV_NAME=Dev User
```

### Backend Environment (.env in `newapp/server/`)

Choose **one** of the following LLM providers:

#### Option 1: OpenAI (Recommended)
```env
PORT=5000
CORS_ORIGIN=http://localhost:3000
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Get API key: https://platform.openai.com/api-keys

#### Option 2: Groq (Free, Fast Alternative)
```env
PORT=5000
CORS_ORIGIN=http://localhost:3000
GROQ_API_KEY=gsk-...
GROQ_MODEL=mixtral-8x7b-32768
```

Get API key: https://console.groq.com/keys

---

## 🏗️ Project Structure

```
newapp/
├── src/
│   ├── components/
│   │   ├── apps/              # Main applications
│   │   │   ├── HomeApp.jsx        (Dashboard)
│   │   │   ├── TasksApp.jsx       (Todo management)
│   │   │   ├── NotesApp.jsx       (Note taking)
│   │   │   ├── AssistantApp.jsx   (AI chat)
│   │   │   └── SettingsApp.jsx    (Configuration)
│   │   ├── auth/              # Authentication
│   │   │   ├── AuthPage.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── layout/            # UI Layout
│   │   │   ├── Sidebar.jsx
│   │   │   ├── TopBar.jsx
│   │   │   └── Workspace.jsx
│   │   ├── windows/           # Window management
│   │   │   └── AppWindow.jsx
│   │   └── effects/           # 3D & Animations
│   │       ├── AnimatedBackground3D.jsx
│   │       └── Card3D.jsx
│   ├── hooks/
│   │   ├── useTasks.js        (Task CRUD)
│   │   ├── useNotes.js        (Note CRUD)
│   │   ├── useAudio.js        (Sound effects)
│   │   └── useVoice.js        (Speech recognition)
│   ├── context/               # State management
│   │   ├── AuthContext.js
│   │   └── WindowManagerContext.js
│   ├── utils/
│   │   └── assistantBrain.js  (Command routing → Backend API)
│   ├── config/
│   │   └── authConfig.js
│   └── App.js                 # Main component
├── public/
│   └── index.html
├── package.json
└── .env                       # Environment variables

server/
├── index.js                   # Express server
├── routes/
│   └── ai.js                  # POST /api/ai endpoint
├── utils/
│   └── llm.js                 # LLM client & function calling
├── package.json
├── .env                       # Backend API keys
└── README.md                  # API documentation
```

---

## 🔄 How It Works

### Frontend to Backend Flow

```
User Input (AssistantApp)
         ↓
Detect Command (assistantBrain.js)
         ↓
Local Handler? (open app, create note, etc.)
    YES → Execute locally + return
    NO  ↓
Fetch Backend: POST /api/ai
         ↓
Backend: LLM Processing
  • Initialize OpenAI OR Groq client
  • Call LLM with function definitions
  • Parse function calls (open_app, create_note, list_tasks)
         ↓
Return { reply, functionCalls }
         ↓
Frontend: Display response + execute functions
```

### Available Commands

The assistant can process:

1. **Open App** - "Open tasks", "Show notes", "Switch to settings"
   - Uses: `open_app` function
   - Apps: home, tasks, notes, assistant, settings

2. **Create Note** - "Create a note"
   - Uses: `create_note` function
   - Opens notes app in edit mode

3. **Show Time** - "What time is it?", "Current time"
   - Local handler (no backend needed)

4. **Search Web** - "Search web for...", "Google..."
   - Placeholder (can be extended)

5. **Ask Anything** - General questions
   - Uses backend LLM with function calling
   - Can trigger open_app, create_note, list_tasks

---

## 🎯 API Endpoints

### Health Check
```
GET http://localhost:5000/health

Response:
{
  "status": "ok",
  "timestamp": "2025-12-15T10:30:00.000Z",
  "uptime": 1234.5
}
```

### AI Request (Primary)
```
POST http://localhost:5000/api/ai
Content-Type: application/json

Request:
{
  "prompt": "What are my tasks?"
}

Response:
{
  "success": true,
  "reply": "You have 3 tasks...",
  "model": "openai",
  "function_calls": [
    {
      "function_name": "list_tasks",
      "arguments": { "status": "all" },
      "result": { "tasks": [...], "count": 3 }
    }
  ],
  "processing_time_ms": 1234,
  "usage": {
    "prompt_tokens": 50,
    "completion_tokens": 150,
    "total_tokens": 200
  }
}
```

### Model Status
```
GET http://localhost:5000/api/ai/models

Response:
{
  "available": true,
  "models": [
    {
      "name": "OpenAI",
      "model": "gpt-4o-mini",
      "status": "available"
    },
    {
      "name": "Groq",
      "model": "mixtral-8x7b-32768",
      "status": "available"
    }
  ]
}
```

---

## 🔐 Authentication

### Default Demo Credentials

```
Email:    dev@neuralos.local
Password: DevPass123!
```

Located in: `newapp/src/context/AuthContext.js`

To modify:
1. Update `REACT_APP_DEV_EMAIL` and `REACT_APP_DEV_PASSWORD` in `.env`
2. Credentials are validated in `AuthContext.js` email validation

### Future: Backend Authentication

For production, implement JWT tokens in the backend:
```javascript
// In server/routes/ai.js
const token = req.headers.authorization?.split(' ')[1];
if (!token) throw new Error('Unauthorized');
// Verify token...
```

---

## 🎨 Features

### Frontend

- **📱 Window Management**: Draggable, resizable windows with lifecycle animations
- **📝 Task Management**: Create, update, delete tasks with status tracking (Todo/In Progress/Done)
- **📔 Notes App**: Create and manage notes with localStorage persistence
- **🤖 AI Assistant**: Chat interface with voice input (speech-to-text)
- **🎵 Audio Effects**: Synthesized sound effects using Web Audio API
- **✨ Animations**: 
  - Framer Motion spring physics
  - CSS 3D transforms (rotating cubes, spheres, particles)
  - Window open/close animations
  - Sidebar hover effects
  - Message bubble animations
- **🎤 Voice Input**: Speech recognition with Web Audio API
- **🔐 Authentication**: React Context-based auth with protected routes

### Backend

- **🤖 LLM Integration**: OpenAI OR Groq (environment-based auto-selection)
- **🔧 Function Calling**: Structured function calls to frontend
- **✅ Error Handling**: Comprehensive error messages with proper HTTP status codes
- **🔄 CORS Support**: Configured for frontend origin
- **📊 Logging**: Request/response logging for debugging
- **⚡ Express Middleware**: Body parsing, JSON handling, error catching

---

## 🚀 Running in Development

### Terminal 1: Frontend
```bash
cd newapp
npm start
# Opens http://localhost:3000
```

### Terminal 2: Backend
```bash
cd newapp/server
npm run dev
# Starts on http://localhost:5000
```

### Test the Integration

1. Open http://localhost:3000 in your browser
2. Login with dev credentials
3. Click on **"Assistant"** app
4. Type: "What time is it?" (local handler, works without backend)
5. Type: "Open tasks" (uses backend AI with function calling)
6. Type: "Create a note about my meeting" (backend creates note)
7. Type: "List my tasks" (backend retrieves task list)

---

## 🐛 Troubleshooting

### Backend Won't Start

**Error**: "EADDRINUSE: address already in use :::5000"
- Solution: Another app is using port 5000. Kill it:
  ```bash
  lsof -i :5000  # Find process
  kill -9 <PID>  # Kill process
  ```

### "No LLM service configured"

**Solution**: Add `OPENAI_API_KEY` or `GROQ_API_KEY` to `server/.env`

### CORS Error in Frontend Console

**Error**: "Access to XMLHttpRequest blocked by CORS policy"
- Check `CORS_ORIGIN` in `server/.env` matches frontend URL
- Default: `http://localhost:3000`

### API Key Invalid

**OpenAI**: Get free trial credits at https://platform.openai.com/account/billing/overview
**Groq**: Free API at https://console.groq.com/keys

### Speech Recognition Not Working

- Use HTTPS or localhost
- Check microphone permissions in browser
- Verify `useVoice.js` hook is properly initialized

---

## 📚 File Reference

### Core Frontend Files

| File | Purpose |
|------|---------|
| `src/App.js` | Root component, routing, window management |
| `src/components/apps/AssistantApp.jsx` | AI chat interface, calls `/api/ai` |
| `src/utils/assistantBrain.js` | Command detection + backend API integration |
| `src/context/AuthContext.js` | Authentication state, credential validation |
| `src/context/WindowManagerContext.js` | Window lifecycle (open, close, focus) |
| `src/hooks/useTasks.js` | Task CRUD with localStorage |
| `src/hooks/useNotes.js` | Note CRUD with localStorage |
| `src/hooks/useAudio.js` | Web Audio API synthesis |

### Core Backend Files

| File | Purpose |
|------|---------|
| `server/index.js` | Express app, middleware, CORS, routes |
| `server/routes/ai.js` | `POST /api/ai` endpoint handler |
| `server/utils/llm.js` | LLM client selection, function calling |
| `server/package.json` | Dependencies (express, openai/groq-sdk) |

---

## 🔧 Environment Variables Reference

### Frontend (.env in `newapp/`)
```env
REACT_APP_BACKEND_URL=http://localhost:5000     # Backend API URL
REACT_APP_DEV_EMAIL=dev@neuralos.local          # Demo login email
REACT_APP_DEV_PASSWORD=DevPass123!              # Demo login password
REACT_APP_DEV_NAME=Dev User                     # Display name
```

### Backend (.env in `newapp/server/`)
```env
PORT=5000                                        # Server port
NODE_ENV=development                             # Environment
CORS_ORIGIN=http://localhost:3000               # Allowed CORS origin

# LLM Configuration (choose one)
OPENAI_API_KEY=sk-...                           # OpenAI API key
OPENAI_MODEL=gpt-4o-mini                        # OpenAI model
GROQ_API_KEY=gsk-...                            # Groq API key
GROQ_MODEL=mixtral-8x7b-32768                   # Groq model
```

---

## 📈 Next Steps & Enhancements

### Short Term
- [ ] Add backend database (MongoDB/PostgreSQL)
- [ ] Implement user authentication (JWT)
- [ ] Add rate limiting to API
- [ ] Implement function calling handlers (save to DB)

### Medium Term
- [ ] Conversation history management
- [ ] Custom system prompts per user
- [ ] API request/response logging
- [ ] Caching for common requests
- [ ] Websocket support for real-time updates

### Long Term
- [ ] Deploy to cloud (Vercel, Railway, Render)
- [ ] Add more LLM providers (Anthropic Claude, etc.)
- [ ] Implement streaming responses
- [ ] Add file upload support
- [ ] Plugin system for custom extensions

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review backend README at `server/README.md`
3. Check browser console for errors
4. Check terminal output for backend logs

---

## 📝 License

MIT
