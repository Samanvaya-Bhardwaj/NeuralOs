const express = require('express');
const { processAIRequest } = require('../utils/llm');

const router = express.Router();

/**
 * POST /api/ai
 * Process user prompt and return AI-generated response
 * 
 * Body:
 * {
 *   "prompt": "string - user's question or command"
 * }
 * 
 * Response:
 * {
 *   "success": true,
 *   "reply": "string - AI response",
 *   "model": "string - which LLM was used",
 *   "function_calls": [{...}],
 *   "timestamp": "ISO timestamp"
 * }
 */
router.post('/', async (req, res, next) => {
  try {
    const { prompt } = req.body;

    // Validate input
    if (!prompt) {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Prompt is required in request body',
        example: { prompt: 'What is the weather today?' },
      });
    }

    if (typeof prompt !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Bad Request',
        message: 'Prompt must be a string',
      });
    }

    // Process the AI request
    const startTime = Date.now();
    const aiResponse = await processAIRequest(prompt);
    const processingTime = Date.now() - startTime;

    // Format the response
    res.json({
      success: true,
      reply: aiResponse.text,
      model: aiResponse.model,
      function_calls: aiResponse.functionCalls || [],
      timestamp: new Date().toISOString(),
      processing_time_ms: processingTime,
      usage: aiResponse.usage,
    });

  } catch (error) {
    // Pass error to global error handler
    const err = new Error(error.message);
    err.statusCode = 500;
    next(err);
  }
});

/**
 * GET /api/ai/models
 * Get available LLM models
 */
router.get('/models', (req, res) => {
  const availableModels = [];

  if (process.env.OPENAI_API_KEY) {
    availableModels.push({
      name: 'OpenAI',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      status: 'available',
      supports_functions: true,
    });
  }

  if (process.env.GROQ_API_KEY) {
    availableModels.push({
      name: 'Groq',
      model: process.env.GROQ_MODEL || 'mixtral-8x7b-32768',
      status: 'available',
      supports_functions: false,
    });
  }

  res.json({
    available: availableModels.length > 0,
    models: availableModels,
    message: availableModels.length === 0 
      ? 'No LLM services configured. Please set OPENAI_API_KEY or GROQ_API_KEY.' 
      : 'LLM services ready',
  });
});

/**
 * POST /api/ai/function-definitions
 * Get available function definitions
 */
router.post('/function-definitions', (req, res) => {
  const { FUNCTION_DEFINITIONS } = require('../utils/llm');
  
  res.json({
    success: true,
    count: FUNCTION_DEFINITIONS.length,
    functions: FUNCTION_DEFINITIONS,
  });
});

module.exports = router;
