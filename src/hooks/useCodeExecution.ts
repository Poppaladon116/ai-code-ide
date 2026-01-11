import { useStore } from '../store';
import { useState } from 'react';

export interface ExecutionOutput {
  stdout: string;
  stderr: string;
  exitCode?: number;
  executionTime?: number;
  isRunning: boolean;
  error?: string;
}

export const useCodeExecution = () => {
  const { addExecutionResult, startExecution, stopExecution } = useStore();
  const [outputs, setOutputs] = useState<Map<string, ExecutionOutput>>(new Map());

  const detectLanguage = (filePath: string): string => {
    const ext = filePath.split('.').pop()?.toLowerCase();
    const languageMap: Record<string, string> = {
      py: 'python',
      js: 'javascript',
      ts: 'javascript',
      jsx: 'javascript',
      tsx: 'javascript',
      sh: 'shell',
      bash: 'shell',
    };
    return languageMap[ext || ''] || 'javascript';
  };

  const executeCode = async (
    code: string,
    language: string,
    filePath?: string
  ): Promise<string> => {
    if (!window.electronAPI) {
      throw new Error('Electron API not available');
    }

    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Initialize output
    setOutputs((prev) => {
      const newOutputs = new Map(prev);
      newOutputs.set(executionId, {
        stdout: '',
        stderr: '',
        isRunning: true,
      });
      return newOutputs;
    });

    startExecution(executionId);

    return new Promise((resolve, reject) => {
      // Set up listeners
      window.electronAPI.execute.onStdout(executionId, (chunk) => {
        setOutputs((prev) => {
          const newOutputs = new Map(prev);
          const current = newOutputs.get(executionId);
          if (current) {
            newOutputs.set(executionId, {
              ...current,
              stdout: current.stdout + chunk,
            });
          }
          return newOutputs;
        });
      });

      window.electronAPI.execute.onStderr(executionId, (chunk) => {
        setOutputs((prev) => {
          const newOutputs = new Map(prev);
          const current = newOutputs.get(executionId);
          if (current) {
            newOutputs.set(executionId, {
              ...current,
              stderr: current.stderr + chunk,
            });
          }
          return newOutputs;
        });
      });

      window.electronAPI.execute.onComplete(executionId, (data) => {
        setOutputs((prev) => {
          const newOutputs = new Map(prev);
          const current = newOutputs.get(executionId);
          if (current) {
            newOutputs.set(executionId, {
              ...current,
              exitCode: data.exitCode,
              executionTime: data.executionTime,
              isRunning: false,
            });

            // Add to store
            addExecutionResult({
              id: executionId,
              output: current.stdout,
              error: current.stderr,
              exitCode: data.exitCode,
              executionTime: data.executionTime,
            });
          }
          return newOutputs;
        });

        stopExecution(executionId);
        resolve(executionId);
      });

      window.electronAPI.execute.onError(executionId, (error) => {
        setOutputs((prev) => {
          const newOutputs = new Map(prev);
          const current = newOutputs.get(executionId);
          if (current) {
            newOutputs.set(executionId, {
              ...current,
              error,
              isRunning: false,
            });
          }
          return newOutputs;
        });

        stopExecution(executionId);
        reject(new Error(error));
      });

      // Start execution
      window.electronAPI.execute
        .run(executionId, language, code, filePath)
        .catch((error) => {
          setOutputs((prev) => {
            const newOutputs = new Map(prev);
            const current = newOutputs.get(executionId);
            if (current) {
              newOutputs.set(executionId, {
                ...current,
                error: error.message,
                isRunning: false,
              });
            }
            return newOutputs;
          });

          stopExecution(executionId);
          reject(error);
        });
    });
  };

  const executeActiveFile = async (code: string, filePath: string): Promise<string> => {
    const language = detectLanguage(filePath);
    return executeCode(code, language, filePath);
  };

  const killExecution = async (executionId: string) => {
    if (!window.electronAPI) return;

    await window.electronAPI.execute.kill(executionId);
    setOutputs((prev) => {
      const newOutputs = new Map(prev);
      const current = newOutputs.get(executionId);
      if (current) {
        newOutputs.set(executionId, {
          ...current,
          isRunning: false,
          error: 'Execution killed by user',
        });
      }
      return newOutputs;
    });
    stopExecution(executionId);
  };

  const checkCommand = async (command: string): Promise<boolean> => {
    if (!window.electronAPI) return false;
    return await window.electronAPI.execute.checkCommand(command);
  };

  const clearOutput = (executionId: string) => {
    setOutputs((prev) => {
      const newOutputs = new Map(prev);
      newOutputs.delete(executionId);
      return newOutputs;
    });
  };

  const clearAllOutputs = () => {
    setOutputs(new Map());
  };

  return {
    outputs,
    executeCode,
    executeActiveFile,
    killExecution,
    checkCommand,
    clearOutput,
    clearAllOutputs,
    detectLanguage,
  };
};
