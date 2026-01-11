// Base message type for AI conversations
export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Streaming chunk from AI response
export interface AIStreamChunk {
  delta: string;
  done: boolean;
}

// AI provider options
export interface AIOptions {
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

// Main provider interface - all AI providers must implement this
export interface AIProvider {
  name: string;
  models: string[];

  // Send a message and get response (streaming or non-streaming)
  sendMessage(
    messages: AIMessage[],
    model: string,
    options?: AIOptions
  ): Promise<string | AsyncIterableIterator<AIStreamChunk>>;

  // Validate API key
  validateApiKey(apiKey: string): Promise<boolean>;
}

// Provider configuration
export interface ProviderConfig {
  name: string;
  apiKey: string;
  baseUrl?: string;
}
