import { useStore } from '../../store';
import './ModelSelector.css';

const PROVIDERS = {
  Claude: [
    'claude-3-5-sonnet-20241022',
    'claude-3-opus-20240229',
    'claude-3-sonnet-20240229',
    'claude-3-haiku-20240307',
  ],
  OpenAI: [
    'gpt-4-turbo-preview',
    'gpt-4',
    'gpt-3.5-turbo',
  ],
};

function ModelSelector() {
  const { activeProvider, activeModel, setActiveProvider } = useStore();

  const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const provider = e.target.value;
    const models = PROVIDERS[provider as keyof typeof PROVIDERS];
    setActiveProvider(provider, models[0]);
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActiveProvider(activeProvider, e.target.value);
  };

  return (
    <div className="model-selector">
      <div className="selector-group">
        <label>Provider</label>
        <select value={activeProvider} onChange={handleProviderChange}>
          {Object.keys(PROVIDERS).map((provider) => (
            <option key={provider} value={provider}>
              {provider}
            </option>
          ))}
        </select>
      </div>
      <div className="selector-group">
        <label>Model</label>
        <select value={activeModel} onChange={handleModelChange}>
          {PROVIDERS[activeProvider as keyof typeof PROVIDERS].map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default ModelSelector;
