import { useStore, AIMessage } from '../store';
import { useState } from 'react';

export const useAI = () => {
  const {
    conversations,
    activeConversationId,
    activeProvider,
    activeModel,
    createConversation,
    addMessage,
    setActiveProvider,
  } = useStore();

  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');

  const getApiKey = async (provider: string): Promise<string | null> => {
    if (!window.electronAPI) return null;
    return await window.electronAPI.secureStorage.get(`${provider.toLowerCase()}_api_key`);
  };

  const sendMessage = async (
    content: string,
    stream: boolean = true
  ): Promise<void> => {
    if (!window.electronAPI) {
      throw new Error('Electron API not available');
    }

    // Get or create conversation
    let convId = activeConversationId;
    if (!convId) {
      convId = createConversation();
    }

    // Get API key
    const apiKey = await getApiKey(activeProvider);
    if (!apiKey) {
      throw new Error(`${activeProvider} API key not set. Please add it in settings.`);
    }

    // Add user message
    addMessage(convId, { role: 'user', content });

    // Get conversation messages
    const conversation = conversations.find((c) => c.id === convId);
    if (!conversation) {
      throw new Error('Conversation not found');
    }

    const messages: AIMessage[] = conversation.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    try {
      if (stream) {
        await streamResponse(convId, apiKey, messages);
      } else {
        const response = await window.electronAPI.ai.sendMessage(
          activeProvider,
          apiKey,
          messages,
          activeModel
        );
        addMessage(convId, { role: 'assistant', content: response });
      }
    } catch (error) {
      console.error('Error sending AI message:', error);
      throw error;
    }
  };

  const streamResponse = async (
    convId: string,
    apiKey: string,
    messages: AIMessage[]
  ): Promise<void> => {
    const streamId = `stream_${Date.now()}`;
    setIsStreaming(true);
    setStreamingText('');

    let fullResponse = '';

    return new Promise((resolve, reject) => {
      // Set up stream listeners
      window.electronAPI.ai.onStreamChunk(streamId, (chunk: string) => {
        fullResponse += chunk;
        setStreamingText(fullResponse);
      });

      window.electronAPI.ai.onStreamDone(streamId, () => {
        addMessage(convId, { role: 'assistant', content: fullResponse });
        setIsStreaming(false);
        setStreamingText('');
        resolve();
      });

      window.electronAPI.ai.onStreamError(streamId, (error: string) => {
        setIsStreaming(false);
        setStreamingText('');
        reject(new Error(error));
      });

      // Start streaming
      window.electronAPI.ai.streamMessage(
        streamId,
        activeProvider,
        apiKey,
        messages,
        activeModel
      );
    });
  };

  const cancelStream = async () => {
    // Implementation for canceling would need stream ID tracking
    setIsStreaming(false);
    setStreamingText('');
  };

  const validateApiKey = async (provider: string, apiKey: string): Promise<boolean> => {
    if (!window.electronAPI) return false;
    return await window.electronAPI.ai.validateKey(provider, apiKey);
  };

  const saveApiKey = async (provider: string, apiKey: string): Promise<void> => {
    if (!window.electronAPI) {
      throw new Error('Electron API not available');
    }
    await window.electronAPI.secureStorage.set(`${provider.toLowerCase()}_api_key`, apiKey);
  };

  const getActiveConversation = () => {
    return conversations.find((c) => c.id === activeConversationId);
  };

  return {
    conversations,
    activeConversationId,
    activeProvider,
    activeModel,
    isStreaming,
    streamingText,
    createConversation,
    sendMessage,
    cancelStream,
    setActiveProvider,
    validateApiKey,
    saveApiKey,
    getApiKey,
    getActiveConversation,
  };
};
