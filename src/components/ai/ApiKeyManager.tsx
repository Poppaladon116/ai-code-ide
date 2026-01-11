import { useState, useEffect } from 'react';
import { useAI } from '../../hooks/useAI';
import './ApiKeyManager.css';

function ApiKeyManager() {
  const { validateApiKey, saveApiKey, getApiKey } = useAI();
  const [claudeKey, setClaudeKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    const claude = await getApiKey('Claude');
    const openai = await getApiKey('OpenAI');
    if (claude) setClaudeKey('••••••••');
    if (openai) setOpenaiKey('••••••••');
  };

  const handleSave = async (provider: string, key: string) => {
    if (!key || key === '••••••••') return;

    setIsValidating(true);
    setMessage(null);

    try {
      const isValid = await validateApiKey(provider, key);
      if (isValid) {
        await saveApiKey(provider, key);
        setMessage({ type: 'success', text: `${provider} API key saved successfully!` });
        if (provider === 'Claude') setClaudeKey('••••••••');
        if (provider === 'OpenAI') setOpenaiKey('••••••••');
      } else {
        setMessage({ type: 'error', text: `Invalid ${provider} API key` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: `Error saving key: ${(error as Error).message}` });
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="api-key-manager">
      <h3>API Keys</h3>

      {message && (
        <div className={`message message-${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="key-section">
        <label>Claude API Key</label>
        <div className="key-input-group">
          <input
            type="password"
            value={claudeKey}
            onChange={(e) => setClaudeKey(e.target.value)}
            placeholder="sk-ant-..."
            onFocus={() => {
              if (claudeKey === '••••••••') setClaudeKey('');
            }}
          />
          <button
            onClick={() => handleSave('Claude', claudeKey)}
            disabled={isValidating || !claudeKey || claudeKey === '••••••••'}
          >
            Save
          </button>
        </div>
        <p className="help-text">Get your key at console.anthropic.com</p>
      </div>

      <div className="key-section">
        <label>OpenAI API Key</label>
        <div className="key-input-group">
          <input
            type="password"
            value={openaiKey}
            onChange={(e) => setOpenaiKey(e.target.value)}
            placeholder="sk-..."
            onFocus={() => {
              if (openaiKey === '••••••••') setOpenaiKey('');
            }}
          />
          <button
            onClick={() => handleSave('OpenAI', openaiKey)}
            disabled={isValidating || !openaiKey || openaiKey === '••••••••'}
          >
            Save
          </button>
        </div>
        <p className="help-text">Get your key at platform.openai.com</p>
      </div>
    </div>
  );
}

export default ApiKeyManager;
