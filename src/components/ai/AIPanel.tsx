import { useState } from 'react';
import { useAI } from '../../hooks/useAI';
import ModelSelector from './ModelSelector';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import './AIPanel.css';

function AIPanel() {
  const { getActiveConversation, sendMessage, isStreaming, streamingText } = useAI();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const conversation = getActiveConversation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    setError(null);
    const message = input;
    setInput('');

    try {
      await sendMessage(message, true);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const renderMessage = (content: string) => {
    // Simple code block detection (```language\ncode\n```)
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      // Add text before code block
      if (match.index > lastIndex) {
        parts.push(
          <p key={`text-${lastIndex}`}>
            {content.substring(lastIndex, match.index)}
          </p>
        );
      }

      // Add code block
      const language = match[1] || 'plaintext';
      const code = match[2];
      parts.push(
        <SyntaxHighlighter
          key={`code-${match.index}`}
          language={language}
          style={vscDarkPlus}
          customStyle={{ margin: '10px 0', fontSize: '13px' }}
        >
          {code}
        </SyntaxHighlighter>
      );

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (lastIndex < content.length) {
      parts.push(
        <p key={`text-${lastIndex}`}>{content.substring(lastIndex)}</p>
      );
    }

    return parts.length > 0 ? parts : <p>{content}</p>;
  };

  return (
    <div className="ai-panel-container">
      <h3>AI Assistant</h3>
      <ModelSelector />

      <div className="messages-container">
        {conversation?.messages.map((msg, idx) => (
          <div key={idx} className={`message message-${msg.role}`}>
            <div className="message-role">{msg.role === 'user' ? 'You' : 'AI'}</div>
            <div className="message-content">{renderMessage(msg.content)}</div>
          </div>
        ))}

        {isStreaming && streamingText && (
          <div className="message message-assistant">
            <div className="message-role">AI</div>
            <div className="message-content">{renderMessage(streamingText)}</div>
          </div>
        )}

        {!conversation && (
          <div className="placeholder">
            <p>Start a conversation with AI</p>
            <p>Ask questions about your code or request help</p>
          </div>
        )}
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="prompt-form">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask AI anything..."
          rows={3}
          disabled={isStreaming}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <button type="submit" disabled={!input.trim() || isStreaming}>
          {isStreaming ? 'Streaming...' : 'Send'}
        </button>
      </form>
    </div>
  );
}

export default AIPanel;
