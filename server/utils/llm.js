const OpenAI = require('openai').default;
const Groq = require('groq-sdk').default;

// Initialize clients based on environment
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const groq = process.env.GROQ_API_KEY
  ? new Groq({ apiKey: process.env.GROQ_API_KEY })
  : null;

// Function definitions for function calling
const FUNCTION_DEFINITIONS = [
  {
    name: 'open_app',
    description: 'Opens a specific application in the Neural OS',
    parameters: {
      type: 'object',
      properties: {
        app_name: {
          type: 'string',
          enum: ['home', 'tasks', 'notes', 'assistant', 'settings'],
          description: 'The name of the application to open',
        },
      },
      required: ['app_name'],
    },
  },
  {
    name: 'create_note',
    description: 'Creates a new note with the provided content',
    parameters: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'The title of the note',
        },
        content: {
          type: 'string',
          description: 'The content/body of the note',
        },
      },
      required: ['title', 'content'],
    },
  },
  {
    name: 'list_tasks',
    description: 'Retrieves the list of tasks with optional filtering',
    parameters: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['todo', 'in-progress', 'done', 'all'],
          description: 'Filter tasks by status',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of tasks to return',
        },
      },
    },
  },
];

/**
 * Simulates function execution for demo purposes
 * In production, these would call actual backend services
 */
const executeFunctionCall = (functionName, args) => {
  console.log(`[FUNCTION CALL] ${functionName}(${JSON.stringify(args)})`);

  switch (functionName) {
    case 'open_app':
      return {
        success: true,
        message: `Opening ${args.app_name} application...`,
        app_opened: args.app_name,
      };

    case 'create_note':
      return {
        success: true,
        message: `Note created successfully: "${args.title}"`,
        note_id: `note-${Date.now()}`,
        title: args.title,
        content: args.content,
      };

    case 'list_tasks':
      const taskStatus = args.status || 'all';
      return {
        success: true,
        message: `Retrieved tasks with status: ${taskStatus}`,
        tasks: [
          { id: 'task-1', title: 'Build AI backend', status: 'in-progress' },
          { id: 'task-2', title: 'Setup database', status: 'todo' },
          { id: 'task-3', title: 'Complete testing', status: 'done' },
        ].filter(t => taskStatus === 'all' || t.status === taskStatus),
        count: 3,
      };

    default:
      return { error: `Unknown function: ${functionName}` };
  }
};

/**
 * Process assistant message and extract function calls
 */
const processFunctionCalls = (message) => {
  const toolCalls = message.tool_calls || [];
  const functionResults = [];

  for (const toolCall of toolCalls) {
    if (toolCall.type === 'function') {
      const functionName = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);
      const result = executeFunctionCall(functionName, args);
      
      functionResults.push({
        tool_call_id: toolCall.id,
        function_name: functionName,
        arguments: args,
        result,
      });
    }
  }

  return functionResults;
};

/**
 * Call OpenAI API with function calling
 */
async function callOpenAI(prompt) {
  if (!openai) {
    throw new Error('OpenAI API key not configured');
  }

  const messages = [
    { role: 'system', content: 'You are Neural OS AI Assistant. You help users with their tasks, notes, and applications. When appropriate, use the available functions to help users.' },
    { role: 'user', content: prompt },
  ];

  // First API call with functions
  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages,
    tools: FUNCTION_DEFINITIONS.map(func => ({
      type: 'function',
      function: func,
    })),
    tool_choice: 'auto',
    temperature: 0.7,
    max_tokens: 1000,
  });

  let assistantMessage = response.choices[0].message;
  const functionCalls = [];

  // Handle function calling loop
  if (assistantMessage.tool_calls) {
    functionCalls.push(...processFunctionCalls(assistantMessage));
    
    // If there were function calls, add them to the conversation
    messages.push({ role: 'assistant', content: assistantMessage.content || '', tool_calls: assistantMessage.tool_calls });
    
    // Add tool results to messages
    const toolResults = [];
    for (const call of assistantMessage.tool_calls) {
      const funcResult = executeFunctionCall(call.function.name, JSON.parse(call.function.arguments));
      toolResults.push({
        tool_call_id: call.id,
        role: 'tool',
        content: JSON.stringify(funcResult),
      });
    }

    messages.push(...toolResults);

    // Make second API call to get final response
    const finalResponse = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    assistantMessage = finalResponse.choices[0].message;
  }

  return {
    text: assistantMessage.content || 'No response generated',
    functionCalls,
    model: 'openai',
    usage: response.usage,
  };
}

/**
 * Call Groq API (faster, free tier available)
 */
async function callGroq(prompt) {
  if (!groq) {
    throw new Error('Groq API key not configured');
  }

  const messages = [
    { role: 'system', content: 'You are Neural OS AI Assistant. You help users with their tasks, notes, and applications. Respond helpfully and concisely.' },
    { role: 'user', content: prompt },
  ];

  const response = await groq.chat.completions.create({
    messages,
    model: process.env.GROQ_MODEL || 'mixtral-8x7b-32768',
    temperature: 0.7,
    max_tokens: 1000,
  });

  return {
    text: response.choices[0].message.content,
    functionCalls: [],
    model: 'groq',
    usage: response.usage,
  };
}

/**
 * Main function to process AI requests
 * Automatically selects the best available LLM
 */
async function processAIRequest(prompt) {
  if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
    throw new Error('Prompt is required and must be a non-empty string');
  }

  const trimmedPrompt = prompt.trim();

  try {
    // Prefer OpenAI if available (supports function calling)
    if (openai) {
      console.log(`[LLM] Using OpenAI - Model: ${process.env.OPENAI_MODEL || 'gpt-4o-mini'}`);
      return await callOpenAI(trimmedPrompt);
    }

    // Fallback to Groq
    if (groq) {
      console.log(`[LLM] Using Groq - Model: ${process.env.GROQ_MODEL || 'mixtral-8x7b-32768'}`);
      return await callGroq(trimmedPrompt);
    }

    // No LLM configured
    throw new Error('No LLM service configured. Set OPENAI_API_KEY or GROQ_API_KEY in environment variables.');
  } catch (error) {
    console.error('[LLM Error]', error.message);
    throw error;
  }
}

module.exports = {
  processAIRequest,
  FUNCTION_DEFINITIONS,
};
