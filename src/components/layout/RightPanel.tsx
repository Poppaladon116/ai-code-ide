import { useState } from 'react';
import AIPanel from '../ai/AIPanel';
import PreviewPanel from '../preview/PreviewPanel';
import './RightPanel.css';

type PanelView = 'ai' | 'preview';

function RightPanel() {
  const [activeView, setActiveView] = useState<PanelView>('ai');

  return (
    <div className="right-panel">
      {/* Tab Header */}
      <div className="right-panel-tabs">
        <button
          className={`panel-tab ${activeView === 'ai' ? 'active' : ''}`}
          onClick={() => setActiveView('ai')}
        >
          🤖 AI Chat
        </button>
        <button
          className={`panel-tab ${activeView === 'preview' ? 'active' : ''}`}
          onClick={() => setActiveView('preview')}
        >
          👁️ Preview
        </button>
      </div>

      {/* Panel Content */}
      <div className="right-panel-content">
        {activeView === 'ai' && <AIPanel />}
        {activeView === 'preview' && <PreviewPanel />}
      </div>
    </div>
  );
}

export default RightPanel;
