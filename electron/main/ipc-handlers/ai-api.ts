import { ipcMain, BrowserWindow } from 'electron';

// AI message type
interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Store for managing streaming requests
const activeStreams = new Map<string, boolean>();

export function setupAIHandlers() {
  // Send message to AI (non-streaming)
  ipcMain.handle(
    'ai:sendMessage',
    async (
      event,
      provider: string,
      apiKey: string,
      messages: AIMessage[],
      model: string,
      options?: { temperature?: number; maxTokens?: number }
    ) => {
      try {
        let url: string;
        let headers: Record<string, string>;
        let body: any;

        if (provider === 'Claude') {
          url = 'https://api.anthropic.com/v1/messages';
          headers = {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          };
          body = {
            model,
            max_tokens: options?.maxTokens || 4096,
            temperature: options?.temperature !== undefined ? options.temperature : 1,
            messages: messages.map((m) => ({
              role: m.role === 'system' ? 'user' : m.role,
              content: m.content,
            })),
          };
        } else if (provider === 'OpenAI') {
          url = 'https://api.openai.com/v1/chat/completions';
          headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          };
          body = {
            model,
            max_tokens: options?.maxTokens || 4096,
            temperature: options?.temperature !== undefined ? options.temperature : 1,
            messages: messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          };
        } else {
          throw new Error(`Unknown provider: ${provider}`);
        }

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const error = await response.text();
          throw new Error(`API error: ${error}`);
        }

        const data = await response.json();

        if (provider === 'Claude') {
          return data.content[0].text;
        } else {
          return data.choices[0].message.content;
        }
      } catch (error) {
        console.error('Error sending AI message:', error);
        throw error;
      }
    }
  );

  // Send message to AI (streaming)
  ipcMain.handle(
    'ai:streamMessage',
    async (
      event,
      streamId: string,
      provider: string,
      apiKey: string,
      messages: AIMessage[],
      model: string,
      options?: { temperature?: number; maxTokens?: number }
    ) => {
      try {
        activeStreams.set(streamId, true);

        let url: string;
        let headers: Record<string, string>;
        let body: any;

        if (provider === 'Claude') {
          url = 'https://api.anthropic.com/v1/messages';
          headers = {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          };
          body = {
            model,
            max_tokens: options?.maxTokens || 4096,
            temperature: options?.temperature !== undefined ? options.temperature : 1,
            stream: true,
            messages: messages.map((m) => ({
              role: m.role === 'system' ? 'user' : m.role,
              content: m.content,
            })),
          };
        } else if (provider === 'OpenAI') {
          url = 'https://api.openai.com/v1/chat/completions';
          headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          };
          body = {
            model,
            max_tokens: options?.maxTokens || 4096,
            temperature: options?.temperature !== undefined ? options.temperature : 1,
            stream: true,
            messages: messages.map((m) => ({
              role: m.role,
              content: m.content,
            })),
          };
        } else {
          throw new Error(`Unknown provider: ${provider}`);
        }

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const error = await response.text();
          event.sender.send(`ai:streamError:${streamId}`, error);
          activeStreams.delete(streamId);
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) {
          event.sender.send(`ai:streamError:${streamId}`, 'Failed to get reader');
          activeStreams.delete(streamId);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = '';

        try {
          while (activeStreams.get(streamId)) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop() || '';

            for (const line of lines) {
              if (!activeStreams.get(streamId)) break;

              if (line.startsWith('data: ')) {
                const data = line.slice(6);
                if (data === '[DONE]') {
                  event.sender.send(`ai:streamDone:${streamId}`);
                  activeStreams.delete(streamId);
                  return;
                }

                try {
                  const parsed = JSON.parse(data);
                  let delta = '';

                  if (provider === 'Claude') {
                    if (parsed.type === 'content_block_delta') {
                      delta = parsed.delta.text || '';
                    } else if (parsed.type === 'message_stop') {
                      event.sender.send(`ai:streamDone:${streamId}`);
                      activeStreams.delete(streamId);
                      return;
                    }
                  } else if (provider === 'OpenAI') {
                    delta = parsed.choices[0]?.delta?.content || '';
                  }

                  if (delta) {
                    event.sender.send(`ai:streamChunk:${streamId}`, delta);
                  }
                } catch (e) {
                  // Skip invalid JSON
                }
              }
            }
          }
        } finally {
          reader.releaseLock();
          event.sender.send(`ai:streamDone:${streamId}`);
          activeStreams.delete(streamId);
        }
      } catch (error) {
        console.error('Error streaming AI message:', error);
        event.sender.send(`ai:streamError:${streamId}`, (error as Error).message);
        activeStreams.delete(streamId);
      }
    }
  );

  // Cancel streaming
  ipcMain.handle('ai:cancelStream', async (event, streamId: string) => {
    activeStreams.delete(streamId);
  });

  // Validate API key
  ipcMain.handle(
    'ai:validateKey',
    async (event, provider: string, apiKey: string) => {
      try {
        let url: string;
        let headers: Record<string, string>;
        let body: any;

        if (provider === 'Claude') {
          url = 'https://api.anthropic.com/v1/messages';
          headers = {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
          };
          body = {
            model: 'claude-3-haiku-20240307',
            max_tokens: 10,
            messages: [{ role: 'user', content: 'Hi' }],
          };
        } else if (provider === 'OpenAI') {
          url = 'https://api.openai.com/v1/chat/completions';
          headers = {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          };
          body = {
            model: 'gpt-3.5-turbo',
            max_tokens: 10,
            messages: [{ role: 'user', content: 'Hi' }],
          };
        } else {
          return false;
        }

        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(body),
        });

        return response.ok;
      } catch {
        return false;
      }
    }
  );
}
