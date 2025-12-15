# Neural OS Backend

AI-powered Express.js backend for Neural OS with OpenAI/Groq integration and function calling support.

## Features

- 🤖 **LLM Integration**: Support for OpenAI (gpt-4o-mini) and Groq (Mixtral)
- 🔧 **Function Calling**: open_app, create_note, list_tasks
- 🚀 **Express Server**: RESTful API with CORS support
- 📝 **Error Handling**: Comprehensive error handling and logging
- 🔄 **Graceful Shutdown**: Proper process termination

## Prerequisites

- Node.js 14+ 
- npm or yarn
- OpenAI API key OR Groq API key

## Installation

```bash
cd server
npm install
```

## Environment Configuration

Create a `.env` file in the `server/` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# LLM Configuration (choose one or both)
# OpenAI (recommended for function calling)
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# Groq (free, fast alternative)
GROQ_API_KEY=gsk-...
GROQ_MODEL=mixtral-8x7b-32768
```

## API Endpoints

### 1. Health Check
```
GET /health
```
Returns server status and uptime.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-15T10:30:00.000Z",
  "uptime": 1234.5
}
```

### 2. AI Request (Main Endpoint)
```
POST /api/ai
Content-Type: application/json

{
  "prompt": "What are my tasks?"
}
```

**Response:**
```json
{
  "success": true,
  "reply": "You have 3 tasks...",
  "model": "openai",
  "function_calls": [
    {
      "tool_call_id": "call_123",
      "function_name": "list_tasks",
      "arguments": { "status": "all" },
      "result": { "success": true, "tasks": [...], "count": 3 }
    }
  ],
  "timestamp": "2025-12-15T10:30:00.000Z",
  "processing_time_ms": 1234,
  "usage": {
    "prompt_tokens": 50,
    "completion_tokens": 150,
    "total_tokens": 200
  }
}
```

### 3. Available Models
```
GET /api/ai/models
```

**Response:**
```json
{
  "available": true,
  "models": [
    {
      "name": "OpenAI",
      "model": "gpt-4o-mini",
      "status": "available",
      "supports_functions": true
    },
    {
      "name": "Groq",
      "model": "mixtral-8x7b-32768",
      "status": "available",
      "supports_functions": false
    }
  ],
  "message": "LLM services ready"
}
```

### 4. Function Definitions
```
POST /api/ai/function-definitions
```

Returns all available function definitions for the frontend.

## Available Functions

### 1. `open_app`
Opens a specific application in Neural OS.

**Parameters:**
- `app_name` (string, required): 'home' | 'tasks' | 'notes' | 'assistant' | 'settings'

**Example:**
```json
{
  "function_name": "open_app",
  "arguments": {
    "app_name": "tasks"
  }
}
```

### 2. `create_note`
Creates a new note.

**Parameters:**
- `title` (string, required): Note title
- `content` (string, required): Note content

**Example:**
```json
{
  "function_name": "create_note",
  "arguments": {
    "title": "Meeting Notes",
    "content": "Discussed project roadmap..."
  }
}
```

### 3. `list_tasks`
Retrieves tasks with optional filtering.

**Parameters:**
- `status` (string, optional): 'todo' | 'in-progress' | 'done' | 'all'
- `limit` (number, optional): Maximum tasks to return

**Example:**
```json
{
  "function_name": "list_tasks",
  "arguments": {
    "status": "in-progress",
    "limit": 10
  }
}
```

## Running the Server

### Development (with auto-reload)
```bash
npm run dev
```

### Production
```bash
npm start
```

Server will start at `http://localhost:5000`

## Project Structure

```
server/
├── index.js              # Main server file with Express setup
├── package.json          # Dependencies and scripts
├── routes/
│   └── ai.js            # AI endpoint routes
├── utils/
│   └── llm.js           # LLM integration and function calling
└── README.md            # This file
```

## Error Handling

The API returns structured error responses:

```json
{
  "error": "Error Name",
  "message": "Descriptive error message",
  "stack": "..."  // Only in development
}
```

### Common Status Codes
- `200`: Success
- `400`: Bad Request (invalid input)
- `500`: Internal Server Error

## CORS Configuration

CORS is enabled for `http://localhost:3000` by default. Change `CORS_ORIGIN` in `.env` for different origins.

## Logging

The server logs all requests in the format:
```
[ISO-TIMESTAMP] METHOD /path
[ERROR] Error message
[LLM] Using OpenAI - Model: gpt-4o-mini
[FUNCTION CALL] open_app({"app_name": "tasks"})
```

## Frontend Integration

To call the backend from the React frontend:

```javascript
const response = await fetch('http://localhost:5000/api/ai', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt: 'Open my tasks' })
});

const data = await response.json();
console.log(data.reply);  // AI response
console.log(data.function_calls);  // Function calls made
```

## Troubleshooting

### "No LLM service configured"
- Ensure you have set `OPENAI_API_KEY` or `GROQ_API_KEY` in `.env`
- Restart the server after adding API keys

### "CORS error from frontend"
- Check `CORS_ORIGIN` matches your frontend URL
- Ensure credentials are properly configured if needed

### "API key invalid"
- Verify your OpenAI/Groq API key is correct
- Check that the key has appropriate permissions

## Performance Tips

1. **Function Calling**: OpenAI with function calling is more accurate but slower
2. **Caching**: Consider caching common responses
3. **Rate Limiting**: Implement rate limiting for production
4. **Batching**: Batch multiple requests when possible

## Security Considerations

- Never commit `.env` files with API keys
- Use environment variables for all secrets
- Implement rate limiting in production
- Validate all user inputs
- Consider implementing API authentication for the backend

## Future Enhancements

- [ ] Database integration for task/note persistence
- [ ] User authentication
- [ ] Rate limiting
- [ ] Webhook support
- [ ] Streaming responses
- [ ] Custom system prompts
- [ ] Conversation history

## License

MIT
