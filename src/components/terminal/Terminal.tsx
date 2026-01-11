import { useEffect, useRef } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import { WebLinksAddon } from 'xterm-addon-web-links';
import 'xterm/css/xterm.css';
import './Terminal.css';

interface TerminalProps {
  terminalId: string;
  onClose?: () => void;
}

function Terminal({ terminalId, onClose }: TerminalProps) {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    if (!terminalRef.current || !window.electronAPI) return;

    // Create xterm instance
    const xterm = new XTerm({
      cursorBlink: true,
      fontSize: 14,
      fontFamily: 'Cascadia Code, Menlo, Consolas, monospace',
      theme: {
        background: '#1e1e1e',
        foreground: '#d4d4d4',
        cursor: '#d4d4d4',
        cursorAccent: '#1e1e1e',
        black: '#000000',
        red: '#cd3131',
        green: '#0dbc79',
        yellow: '#e5e510',
        blue: '#2472c8',
        magenta: '#bc3fbc',
        cyan: '#11a8cd',
        white: '#e5e5e5',
        brightBlack: '#666666',
        brightRed: '#f14c4c',
        brightGreen: '#23d18b',
        brightYellow: '#f5f543',
        brightBlue: '#3b8eea',
        brightMagenta: '#d670d6',
        brightCyan: '#29b8db',
        brightWhite: '#e5e5e5',
      },
      scrollback: 10000,
      tabStopWidth: 4,
    });

    // Add fit addon
    const fitAddon = new FitAddon();
    xterm.loadAddon(fitAddon);

    // Add web links addon
    const webLinksAddon = new WebLinksAddon();
    xterm.loadAddon(webLinksAddon);

    // Open terminal in container
    xterm.open(terminalRef.current);

    // Fit terminal to container
    fitAddon.fit();

    xtermRef.current = xterm;
    fitAddonRef.current = fitAddon;

    // Create PTY in main process
    window.electronAPI.terminal
      .create(terminalId, xterm.cols, xterm.rows)
      .then(() => {
        // Set up data handler
        window.electronAPI.terminal.onData(terminalId, (data) => {
          xterm.write(data);
        });

        // Set up exit handler
        window.electronAPI.terminal.onExit(terminalId, (data) => {
          xterm.write(`\r\n\r\n[Process exited with code ${data.exitCode}]\r\n`);
          xterm.write('[Press any key to close]\r\n');
        });

        // Send input to PTY
        xterm.onData((data) => {
          window.electronAPI.terminal.write(terminalId, data);
        });
      })
      .catch((error) => {
        console.error('Error creating terminal:', error);
        xterm.write(`Error creating terminal: ${error.message}\r\n`);
      });

    // Handle resize
    const handleResize = () => {
      fitAddon.fit();
      window.electronAPI.terminal.resize(terminalId, xterm.cols, xterm.rows);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      window.electronAPI.terminal.kill(terminalId);
      xterm.dispose();
    };
  }, [terminalId]);

  return (
    <div className="terminal-wrapper">
      <div className="terminal-header">
        <span className="terminal-title">Terminal - {terminalId}</span>
        {onClose && (
          <button className="terminal-close" onClick={onClose}>
            ×
          </button>
        )}
      </div>
      <div ref={terminalRef} className="terminal-container" />
    </div>
  );
}

export default Terminal;
