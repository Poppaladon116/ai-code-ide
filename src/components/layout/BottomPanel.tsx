import { useState } from 'react';
import ExecutionPanel from '../execution/ExecutionPanel';
import TerminalPanel from '../terminal/TerminalPanel';
import './BottomPanel.css';

type PanelView = 'execution' | 'terminal';

function BottomPanel() {
  const [activeView, setActiveView] = useState<PanelView>('terminal');

  return (
    <div className="bottom-panel">
      <div className="bottom-panel-tabs">
        <button
          className={`bottom-tab ${activeView === 'execution' ? 'active' : ''}`}
          onClick={() => setActiveView('execution')}
        >
          ▶ Execution
        </button>
        <button
          className={`bottom-tab ${activeView === 'terminal' ? 'active' : ''}`}
          onClick={() => setActiveView('terminal')}
        >
          ⚡ Terminal
        </button>
      </div>
      <div className="bottom-panel-content">
        {activeView === 'execution' && <ExecutionPanel />}
        {activeView === 'terminal' && <TerminalPanel />}
      </div>
    </div>
  );
}

export default BottomPanel;
