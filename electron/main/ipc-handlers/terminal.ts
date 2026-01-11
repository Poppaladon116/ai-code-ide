import { ipcMain } from 'electron';
import * as pty from 'node-pty';
import os from 'os';

// Store active terminal sessions
const terminals = new Map<string, pty.IPty>();

// Get default shell based on OS
function getDefaultShell(): string {
  if (process.platform === 'win32') {
    return process.env.COMSPEC || 'cmd.exe';
  }
  return process.env.SHELL || '/bin/bash';
}

export function setupTerminalHandlers() {
  // Create new terminal
  ipcMain.handle(
    'terminal:create',
    async (event, terminalId: string, cols: number, rows: number, shell?: string) => {
      try {
        const shellCommand = shell || getDefaultShell();
        const shellArgs: string[] = [];

        // Add shell-specific args
        if (process.platform === 'win32') {
          // Windows shells
          if (shellCommand.includes('powershell')) {
            shellArgs.push('-NoLogo');
          }
        } else {
          // Unix shells
          shellArgs.push('-l'); // Login shell
        }

        const ptyProcess = pty.spawn(shellCommand, shellArgs, {
          name: 'xterm-color',
          cols: cols || 80,
          rows: rows || 24,
          cwd: process.env.HOME || process.env.USERPROFILE || os.homedir(),
          env: process.env as { [key: string]: string },
        });

        terminals.set(terminalId, ptyProcess);

        // Send data to renderer
        ptyProcess.onData((data) => {
          event.sender.send(`terminal:data:${terminalId}`, data);
        });

        // Handle exit
        ptyProcess.onExit(({ exitCode, signal }) => {
          event.sender.send(`terminal:exit:${terminalId}`, { exitCode, signal });
          terminals.delete(terminalId);
        });

        return { success: true };
      } catch (error) {
        console.error('Error creating terminal:', error);
        throw error;
      }
    }
  );

  // Write data to terminal
  ipcMain.handle('terminal:write', async (event, terminalId: string, data: string) => {
    try {
      const terminal = terminals.get(terminalId);
      if (terminal) {
        terminal.write(data);
      }
    } catch (error) {
      console.error('Error writing to terminal:', error);
      throw error;
    }
  });

  // Resize terminal
  ipcMain.handle(
    'terminal:resize',
    async (event, terminalId: string, cols: number, rows: number) => {
      try {
        const terminal = terminals.get(terminalId);
        if (terminal) {
          terminal.resize(cols, rows);
        }
      } catch (error) {
        console.error('Error resizing terminal:', error);
        throw error;
      }
    }
  );

  // Kill terminal
  ipcMain.handle('terminal:kill', async (event, terminalId: string) => {
    try {
      const terminal = terminals.get(terminalId);
      if (terminal) {
        terminal.kill();
        terminals.delete(terminalId);
      }
    } catch (error) {
      console.error('Error killing terminal:', error);
      throw error;
    }
  });

  // Get available shells
  ipcMain.handle('terminal:getShells', async () => {
    const shells: Array<{ name: string; path: string }> = [];

    if (process.platform === 'win32') {
      // Windows shells
      const commonShells = [
        { name: 'Command Prompt', path: 'cmd.exe' },
        { name: 'PowerShell', path: 'powershell.exe' },
        { name: 'PowerShell Core', path: 'pwsh.exe' },
        { name: 'Git Bash', path: 'C:\\Program Files\\Git\\bin\\bash.exe' },
      ];

      for (const shell of commonShells) {
        shells.push(shell);
      }
    } else {
      // Unix shells
      const commonShells = [
        { name: 'Bash', path: '/bin/bash' },
        { name: 'Zsh', path: '/bin/zsh' },
        { name: 'Fish', path: '/usr/bin/fish' },
        { name: 'Sh', path: '/bin/sh' },
      ];

      const fs = await import('fs/promises');
      for (const shell of commonShells) {
        try {
          await fs.access(shell.path);
          shells.push(shell);
        } catch {
          // Shell doesn't exist, skip
        }
      }
    }

    return shells;
  });

  // Get process info
  ipcMain.handle('terminal:getProcess', async (event, terminalId: string) => {
    const terminal = terminals.get(terminalId);
    if (terminal) {
      return {
        pid: terminal.pid,
        process: terminal.process,
      };
    }
    return null;
  });
}
