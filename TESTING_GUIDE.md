# Backend API Testing Guide

Complete guide to test the Neural OS backend API endpoints.

## Quick Test

### 1. Health Check
```bash
curl -X GET http://localhost:5000/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-12-15T10:30:00.000Z",
  "uptime": 1234.5
}
```

---

### 2. AI Request - Basic

```bash
curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Hello, what time is it?"}'
```

**Expected Response:**
```json
{
  "success": true,
  "reply": "The current time is [timestamp]. How can I assist you further?",
  "model": "openai",
  "function_calls": [],
  "processing_time_ms": 1234
}
```

---

### 3. AI Request - With Function Calling

#### Open App
```bash
curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Open my tasks please"}'
```

**Expected Response:**
```json
{
  "success": true,
  "reply": "I've opened your tasks for you. You have 3 items to complete.",
  "model": "openai",
  "function_calls": [
    {
      "tool_call_id": "call_abc123",
      "function_name": "open_app",
      "arguments": {
        "app_name": "tasks"
      },
      "result": {
        "success": true,
        "message": "Tasks app opened"
      }
    }
  ],
  "processing_time_ms": 2345
}
```

#### Create Note
```bash
curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a note about the meeting tomorrow"}'
```

#### List Tasks
```bash
curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What are my pending tasks?"}'
```

---

### 4. Model Status

```bash
curl -X GET http://localhost:5000/api/ai/models
```

**Expected Response:**
```json
{
  "available": true,
  "message": "LLM services ready",
  "models": [
    {
      "name": "OpenAI",
      "model": "gpt-4o-mini",
      "status": "available",
      "configured": true,
      "supports_functions": true
    },
    {
      "name": "Groq",
      "model": "mixtral-8x7b-32768",
      "status": "available",
      "configured": false,
      "supports_functions": false
    }
  ]
}
```

---

## Advanced Testing

### Using Postman or VS Code REST Client

#### Create a file: `test.http`

```http
### Health Check
GET http://localhost:5000/health
Content-Type: application/json

### Get Available Models
GET http://localhost:5000/api/ai/models
Content-Type: application/json

### Simple Prompt
POST http://localhost:5000/api/ai
Content-Type: application/json

{
  "prompt": "What is the capital of France?"
}

### Command: Open App
POST http://localhost:5000/api/ai
Content-Type: application/json

{
  "prompt": "Can you open my notes app?"
}

### Command: Create Note
POST http://localhost:5000/api/ai
Content-Type: application/json

{
  "prompt": "Please create a note titled 'Project Ideas' with content about AI integration"
}

### Command: List Tasks
POST http://localhost:5000/api/ai
Content-Type: application/json

{
  "prompt": "Show me all my tasks"
}

### Complex Request
POST http://localhost:5000/api/ai
Content-Type: application/json

{
  "prompt": "I need to create a note about my meeting tomorrow and then check my todo list"
}
```

**In VS Code**: Install REST Client extension, then click "Send Request" above each HTTP call.

---

## Frontend Integration Test

### From Browser Console

1. Open http://localhost:3000
2. Open DevTools (F12)
3. Click on **Assistant** app
4. In the console, test the API:

```javascript
// Test backend connectivity
fetch('http://localhost:5000/api/ai', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ prompt: 'Hello!' })
})
.then(r => r.json())
.then(data => console.log('Response:', data))
.catch(err => console.error('Error:', err))
```

### Chat Interface Test

1. Type in the message input: "What are my tasks?"
2. Watch the network tab (F12 → Network) for the POST request
3. See response in the console

---

## Error Testing

### Test Error Handling

#### Missing API Key
- Remove `OPENAI_API_KEY` and `GROQ_API_KEY` from `.env`
- Restart server
- Try a request

**Expected**: Returns error about no LLM service configured

#### Invalid Prompt (Empty)
```bash
curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": ""}'
```

**Expected**: Returns validation error

#### Timeout Test
For longer prompts, check `processing_time_ms` in response.

---

## Performance Profiling

### Measure Response Time

```bash
time curl -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Tell me a joke"}'
```

### Stress Test (Load Testing)

Install Apache Bench:
```bash
# macOS
brew install httpd

# Windows (via chocolatey)
choco install httpd

# Then run:
ab -n 100 -c 10 -p payload.json \
  -T application/json \
  http://localhost:5000/api/ai
```

Where `payload.json`:
```json
{"prompt": "Hello"}
```

---

## Debugging

### Enable Debug Logging

In `server/index.js`, change:
```javascript
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  console.log('Request body:', req.body); // Add this
  next();
});
```

### Check Backend Logs

Terminal running `npm run dev` should show:
```
[2025-12-15T10:30:00.000Z] POST /api/ai
Request body: { prompt: '...' }
[LLM] Using OpenAI - Model: gpt-4o-mini
[FUNCTION CALL] open_app({"app_name": "tasks"})
```

### Check Frontend Logs

Browser console (F12) should show:
```
Assistant error: ...
```

---

## Common Issues & Solutions

### Issue: "Cannot POST /api/ai"
- **Cause**: Backend not running
- **Solution**: Run `npm run dev` in `server/` directory

### Issue: "CORS error"
- **Cause**: `CORS_ORIGIN` mismatch
- **Solution**: Ensure `CORS_ORIGIN=http://localhost:3000` in `server/.env`

### Issue: "No LLM service configured"
- **Cause**: Missing API keys
- **Solution**: Add `OPENAI_API_KEY` or `GROQ_API_KEY` to `.env`

### Issue: 500 Server Error
- **Cause**: LLM API error (invalid key, rate limit, etc.)
- **Solution**: Check terminal for detailed error message, verify API key validity

### Issue: Function Calls Not Working
- **Cause**: Backend doesn't support function calling for Groq yet
- **Solution**: Use OpenAI (has better function calling support) or implement handler

---

## Test Scenarios

### Scenario 1: User Asks Local Command
**Input**: "What time is it?"
**Flow**:
1. Frontend detects command locally
2. No backend call needed
3. Returns current time immediately
**Result**: Fast response, no API usage

### Scenario 2: User Asks for App
**Input**: "Open tasks"
**Flow**:
1. Backend LLM processes request
2. Detects `open_app` function is needed
3. Returns function call to frontend
4. Frontend executes function to open window
**Result**: LLM response + function execution

### Scenario 3: User Asks General Question
**Input**: "How do I stay productive?"
**Flow**:
1. Backend LLM processes request
2. No function calls needed
3. Returns conversational response
**Result**: Natural conversation

### Scenario 4: User Asks to Create Note with App
**Input**: "Create a note about my morning routine"
**Flow**:
1. Backend detects `create_note` function is needed
2. Returns function call
3. Frontend opens Notes app in edit mode
4. User types content and saves
**Result**: Note created with user input

---

## Rate Limiting (Future)

Once implemented, test with:
```bash
# Make 50 requests rapidly
for i in {1..50}; do
  curl -X POST http://localhost:5000/api/ai \
    -H "Content-Type: application/json" \
    -d '{"prompt": "test"}' &
done
```

Expected: Some requests should return 429 (Too Many Requests)

---

## Load Testing Results (Baseline)

Run this to establish baseline:
```bash
# Single request
ab -n 1 -c 1 http://localhost:5000/health

# 10 concurrent requests
ab -n 10 -c 10 http://localhost:5000/health

# 100 concurrent AI requests
ab -n 100 -c 10 -p payload.json \
  -T application/json \
  http://localhost:5000/api/ai
```

Record results for performance tracking.

---

## Continuous Integration Testing

For CI/CD pipelines:

```bash
#!/bin/bash
# test.sh

# Start backend
cd server
npm install
npm run dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Run tests
curl -f http://localhost:5000/health || exit 1
curl -f -X POST http://localhost:5000/api/ai \
  -H "Content-Type: application/json" \
  -d '{"prompt": "test"}' || exit 1

# Cleanup
kill $BACKEND_PID

echo "✅ All tests passed"
```

---

## Documentation References

- [API Endpoints](./server/README.md)
- [Frontend Integration](./src/utils/assistantBrain.js)
- [Backend Implementation](./server/index.js)
- [LLM Configuration](./server/utils/llm.js)
