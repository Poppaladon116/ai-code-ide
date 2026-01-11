import { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { useCodeExecution } from '../../hooks/useCodeExecution';
import './ExecutionPanel.css';

const LANGUAGES = [
  { value: 'python', label: 'Python', icon: '🐍' },
  { value: 'javascript', label: 'JavaScript', icon: '📜' },
  { value: 'node', label: 'Node.js', icon: '🟩' },
  { value: 'shell', label: 'Shell', icon: '⚡' },
];

function ExecutionPanel() {
  const { getActiveFile, activeFilePath } = useStore();
  const {
    outputs,
    executeCode,
    executeActiveFile,
    killExecution,
    clearAllOutputs,
    checkCommand,
    detectLanguage,
  } = useCodeExecution();

  const [selectedLanguage, setSelectedLanguage] = useState('python');
  const [currentExecutionId, setCurrentExecutionId] = useState<string | null>(null);
  const [availableCommands, setAvailableCommands] = useState<Record<string, boolean>>({});

  const activeFile = getActiveFile();
  const currentOutput = currentExecutionId ? outputs.get(currentExecutionId) : null;

  // Get the last execution output if no active execution
  const lastOutput = currentExecutionId
    ? currentOutput
    : Array.from(outputs.values()).pop();

  useEffect(() => {
    // Check which commands are available
    const checkCommands = async () => {
      const commands = ['python', 'node'];
      const results: Record<string, boolean> = {};

      for (const cmd of commands) {
        results[cmd] = await checkCommand(cmd);
      }

      setAvailableCommands(results);
    };

    checkCommands();
  }, [checkCommand]);

  // Auto-detect language when file changes
  useEffect(() => {
    if (activeFilePath) {
      const detected = detectLanguage(activeFilePath);
      setSelectedLanguage(detected);
    }
  }, [activeFilePath, detectLanguage]);

  const handleRun = async () => {
    if (!activeFile) {
      alert('No file open');
      return;
    }

    // Check if command is available
    if (selectedLanguage === 'python' && availableCommands['python'] === false) {
      alert('Python is not installed or not in PATH');
      return;
    }
    if (
      (selectedLanguage === 'javascript' || selectedLanguage === 'node') &&
      availableCommands['node'] === false
    ) {
      alert('Node.js is not installed or not in PATH');
      return;
    }

    try {
      let executionId: string;

      if (activeFilePath) {
        executionId = await executeActiveFile(activeFile.content, activeFilePath);
      } else {
        executionId = await executeCode(activeFile.content, selectedLanguage);
      }

      setCurrentExecutionId(executionId);
    } catch (error) {
      console.error('Execution error:', error);
    }
  };

  const handleKill = () => {
    if (currentExecutionId) {
      killExecution(currentExecutionId);
    }
  };

  const handleClear = () => {
    clearAllOutputs();
    setCurrentExecutionId(null);
  };

  const getCommandStatus = (lang: string) => {
    const cmd = lang === 'javascript' || lang === 'node' ? 'node' : lang;
    if (availableCommands[cmd] === undefined) return '⏳';
    return availableCommands[cmd] ? '✓' : '✗';
  };

  return (
    <div className="execution-panel">
      <div className="execution-header">
        <h3>Execution</h3>
        <div className="execution-controls">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="language-selector"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.icon} {lang.label} {getCommandStatus(lang.value)}
              </option>
            ))}
          </select>
          <button
            onClick={handleRun}
            disabled={!activeFile || currentOutput?.isRunning}
            className="btn-run"
          >
            ▶ Run
          </button>
          {currentOutput?.isRunning && (
            <button onClick={handleKill} className="btn-kill">
              ⬛ Kill
            </button>
          )}
          <button onClick={handleClear} className="btn-clear">
            Clear
          </button>
        </div>
      </div>

      <div className="output-container">
        {lastOutput ? (
          <>
            {lastOutput.stdout && (
              <div className="output-section stdout">
                <div className="output-label">Output:</div>
                <pre className="output-content">{lastOutput.stdout}</pre>
              </div>
            )}
            {lastOutput.stderr && (
              <div className="output-section stderr">
                <div className="output-label">Errors:</div>
                <pre className="output-content">{lastOutput.stderr}</pre>
              </div>
            )}
            {lastOutput.error && (
              <div className="output-section error">
                <div className="output-label">Error:</div>
                <pre className="output-content">{lastOutput.error}</pre>
              </div>
            )}
            {lastOutput.exitCode !== undefined && (
              <div className="output-footer">
                Exit Code: {lastOutput.exitCode} | Time:{' '}
                {lastOutput.executionTime ? `${lastOutput.executionTime}ms` : '-'}
              </div>
            )}
            {lastOutput.isRunning && (
              <div className="output-footer running">
                Running...
              </div>
            )}
          </>
        ) : (
          <div className="output-placeholder">
            <p>No execution output</p>
            <p>Open a file and click Run to execute code</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExecutionPanel;
