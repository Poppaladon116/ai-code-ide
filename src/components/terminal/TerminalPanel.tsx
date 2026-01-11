import { useState } from 'react';
import Terminal from './Terminal';
import './TerminalPanel.css';

interface TerminalInstance {
  id: string;
  name: string;
}

function TerminalPanel() {
  const [terminals, setTerminals] = useState<TerminalInstance[]>([
    { id: `terminal_${Date.now()}`, name: 'Terminal 1' },
  ]);
  const [activeTerminalId, setActiveTerminalId] = useState<string>(terminals[0].id);

  const createNewTerminal = () => {
    const newTerminal: TerminalInstance = {
      id: `terminal_${Date.now()}`,
      name: `Terminal ${terminals.length + 1}`,
    };
    setTerminals([...terminals, newTerminal]);
    setActiveTerminalId(newTerminal.id);
  };

  const closeTerminal = (terminalId: string) => {
    if (terminals.length === 1) {
      // Don't close the last terminal, just create a new one
      const newTerminal: TerminalInstance = {
        id: `terminal_${Date.now()}`,
        name: 'Terminal 1',
      };
      setTerminals([newTerminal]);
      setActiveTerminalId(newTerminal.id);
      return;
    }

    const index = terminals.findIndex((t) => t.id === terminalId);
    const newTerminals = terminals.filter((t) => t.id !== terminalId);
    setTerminals(newTerminals);

    // Switch to another terminal
    if (activeTerminalId === terminalId) {
      const newIndex = index > 0 ? index - 1 : 0;
      setActiveTerminalId(newTerminals[newIndex].id);
    }
  };

  return (
    <div className="terminal-panel">
      <div className="terminal-tabs">
        {terminals.map((terminal) => (
          <div
            key={terminal.id}
            className={`terminal-tab ${
              activeTerminalId === terminal.id ? 'active' : ''
            }`}
            onClick={() => setActiveTerminalId(terminal.id)}
          >
            <span className="terminal-tab-name">{terminal.name}</span>
            <button
              className="terminal-tab-close"
              onClick={(e) => {
                e.stopPropagation();
                closeTerminal(terminal.id);
              }}
            >
              ×
            </button>
          </div>
        ))}
        <button className="terminal-new-btn" onClick={createNewTerminal} title="New Terminal">
          +
        </button>
      </div>

      <div className="terminal-content">
        {terminals.map((terminal) => (
          <div
            key={terminal.id}
            style={{
              display: activeTerminalId === terminal.id ? 'flex' : 'none',
              height: '100%',
            }}
          >
            <Terminal
              terminalId={terminal.id}
              onClose={() => closeTerminal(terminal.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default TerminalPanel;
