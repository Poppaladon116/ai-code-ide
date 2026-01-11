import { ipcMain } from 'electron';
import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';

// Store active processes
const activeProcesses = new Map<string, any>();

export function setupCodeExecutionHandlers() {
  // Execute code
  ipcMain.handle(
    'execute:run',
    async (
      event,
      executionId: string,
      language: string,
      code: string,
      filePath?: string
    ) => {
      try {
        let command: string;
        let args: string[];
        let tempFile: string | null = null;

        // Determine command based on language
        if (language === 'python') {
          command = 'python';
          if (filePath) {
            args = [filePath];
          } else {
            // Write to temp file
            tempFile = path.join(os.tmpdir(), `temp_${Date.now()}.py`);
            await fs.writeFile(tempFile, code);
            args = [tempFile];
          }
        } else if (language === 'javascript' || language === 'node') {
          command = 'node';
          if (filePath) {
            args = [filePath];
          } else {
            // Write to temp file
            tempFile = path.join(os.tmpdir(), `temp_${Date.now()}.js`);
            await fs.writeFile(tempFile, code);
            args = [tempFile];
          }
        } else if (language === 'shell' || language === 'bash') {
          command = process.platform === 'win32' ? 'cmd' : 'bash';
          if (process.platform === 'win32') {
            args = ['/c', code];
          } else {
            tempFile = path.join(os.tmpdir(), `temp_${Date.now()}.sh`);
            await fs.writeFile(tempFile, code);
            await fs.chmod(tempFile, 0o755);
            args = [tempFile];
          }
        } else {
          throw new Error(`Unsupported language: ${language}`);
        }

        const startTime = Date.now();

        // Spawn process
        const childProcess = spawn(command, args, {
          timeout: 30000, // 30 second timeout
          shell: false,
        });

        activeProcesses.set(executionId, { process: childProcess, tempFile });

        let stdout = '';
        let stderr = '';

        // Capture stdout
        childProcess.stdout?.on('data', (data) => {
          const chunk = data.toString();
          stdout += chunk;
          event.sender.send(`execute:stdout:${executionId}`, chunk);
        });

        // Capture stderr
        childProcess.stderr?.on('data', (data) => {
          const chunk = data.toString();
          stderr += chunk;
          event.sender.send(`execute:stderr:${executionId}`, chunk);
        });

        // Handle process completion
        return new Promise((resolve, reject) => {
          childProcess.on('close', async (code) => {
            const executionTime = Date.now() - startTime;

            // Clean up temp file
            if (tempFile) {
              try {
                await fs.unlink(tempFile);
              } catch (err) {
                console.error('Error deleting temp file:', err);
              }
            }

            activeProcesses.delete(executionId);

            event.sender.send(`execute:complete:${executionId}`, {
              exitCode: code,
              executionTime,
            });

            resolve({
              stdout,
              stderr,
              exitCode: code,
              executionTime,
            });
          });

          childProcess.on('error', async (error) => {
            // Clean up temp file
            if (tempFile) {
              try {
                await fs.unlink(tempFile);
              } catch (err) {
                console.error('Error deleting temp file:', err);
              }
            }

            activeProcesses.delete(executionId);
            event.sender.send(`execute:error:${executionId}`, error.message);
            reject(error);
          });

          // Handle timeout
          setTimeout(() => {
            if (activeProcesses.has(executionId)) {
              childProcess.kill('SIGTERM');
              event.sender.send(
                `execute:error:${executionId}`,
                'Execution timeout (30 seconds)'
              );
            }
          }, 30000);
        });
      } catch (error) {
        console.error('Error executing code:', error);
        throw error;
      }
    }
  );

  // Kill execution
  ipcMain.handle('execute:kill', async (event, executionId: string) => {
    const processData = activeProcesses.get(executionId);
    if (processData) {
      processData.process.kill('SIGTERM');

      // Clean up temp file
      if (processData.tempFile) {
        try {
          await fs.unlink(processData.tempFile);
        } catch (err) {
          console.error('Error deleting temp file:', err);
        }
      }

      activeProcesses.delete(executionId);
    }
  });

  // Check if command exists
  ipcMain.handle('execute:checkCommand', async (event, command: string) => {
    return new Promise((resolve) => {
      const checkCmd = process.platform === 'win32' ? 'where' : 'which';
      const checkProcess = spawn(checkCmd, [command]);

      checkProcess.on('close', (code) => {
        resolve(code === 0);
      });

      checkProcess.on('error', () => {
        resolve(false);
      });
    });
  });
}
