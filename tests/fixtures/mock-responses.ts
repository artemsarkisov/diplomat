/**
 * Mock API Responses for Testing
 * Contains realistic mock responses from various LLM providers
 */

/**
 * Mock OpenAI API response
 */
export const mockOpenAIResponse = {
  id: 'chatcmpl-test123',
  object: 'chat.completion',
  created: 1234567890,
  model: 'gpt-4-turbo-preview',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: 'I wanted to inform you that the project deadline has been extended to next Friday.',
      },
      finish_reason: 'stop',
    },
  ],
  usage: {
    prompt_tokens: 50,
    completion_tokens: 20,
    total_tokens: 70,
  },
};

/**
 * Mock Anthropic API response
 */
export const mockAnthropicResponse = {
  id: 'msg_test123',
  type: 'message',
  role: 'assistant',
  content: [
    {
      type: 'text',
      text: 'I wanted to inform you that the project deadline has been extended to next Friday.',
    },
  ],
  model: 'claude-sonnet-4-5-20250929',
  stop_reason: 'end_turn',
  usage: {
    input_tokens: 50,
    output_tokens: 20,
  },
};

/**
 * Mock Google Gemini API response
 */
export const mockGoogleResponse = {
  candidates: [
    {
      content: {
        parts: [
          {
            text: 'I wanted to inform you that the project deadline has been extended to next Friday.',
          },
        ],
        role: 'model',
      },
      finishReason: 'STOP',
    },
  ],
  usageMetadata: {
    promptTokenCount: 50,
    candidatesTokenCount: 20,
    totalTokenCount: 70,
  },
};

/**
 * Mock OpenRouter API response
 */
export const mockOpenRouterResponse = {
  id: 'gen-test123',
  model: 'anthropic/claude-sonnet-4.5',
  object: 'chat.completion',
  created: 1234567890,
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: 'I wanted to inform you that the project deadline has been extended to next Friday.',
      },
      finish_reason: 'stop',
    },
  ],
  usage: {
    prompt_tokens: 50,
    completion_tokens: 20,
    total_tokens: 70,
  },
};

/**
 * Mock error responses
 */
export const mockErrorResponses = {
  openai: {
    error: {
      message: 'Invalid API key provided',
      type: 'invalid_request_error',
      code: 'invalid_api_key',
    },
  },
  anthropic: {
    type: 'error',
    error: {
      type: 'authentication_error',
      message: 'Invalid API key',
    },
  },
  google: {
    error: {
      code: 401,
      message: 'API key not valid',
      status: 'UNAUTHENTICATED',
    },
  },
  rateLimitError: {
    error: {
      message: 'Rate limit exceeded',
      type: 'rate_limit_error',
      code: 'rate_limit_exceeded',
    },
  },
  networkError: {
    error: {
      message: 'Network connection failed',
      type: 'network_error',
      code: 'ECONNREFUSED',
    },
  },
};

/**
 * Sample test messages for reformulation
 */
export const testMessages = {
  informal: 'hey can u send me that report asap?? thx',
  hostile: 'This is completely unacceptable and someone needs to fix this NOW!',
  unclear: 'the thing doesnt work idk why maybe check it',
  professional: 'Could you please review the quarterly report and provide feedback by Friday?',
  withEmoji: 'Great job on the presentation! 🎉👏',
  multiline: `hey team
just wanted to say good work on the project
lets meet tomorrow to discuss next steps
thx`,
};

/**
 * Expected reformulated messages
 */
export const expectedReformulations = {
  informal: 'Could you please send me the report as soon as possible? Thank you.',
  hostile: 'I have concerns about the current situation and would appreciate if we could address this promptly.',
  unclear: 'I\'m experiencing an issue with the system and I\'m unsure of the cause. Could someone please investigate?',
};
