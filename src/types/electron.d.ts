interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ElectronAPI {
  fs: {
    readFile: (filePath: string) => Promise<string>;
    writeFile: (filePath: string, content: string) => Promise<void>;
    openDialog: () => Promise<string | null>;
    saveDialog: () => Promise<string | null>;
    watchFile: (filePath: string) => Promise<void>;
    unwatchFile: (filePath: string) => Promise<void>;
    onFileChanged: (callback: (data: { filePath: string; content: string }) => void) => void;
  };
  secureStorage: {
    isAvailable: () => Promise<boolean>;
    set: (key: string, value: string) => Promise<void>;
    get: (key: string) => Promise<string | null>;
    delete: (key: string) => Promise<void>;
    keys: () => Promise<string[]>;
  };
  ai: {
    sendMessage: (
      provider: string,
      apiKey: string,
      messages: AIMessage[],
      model: string,
      options?: { temperature?: number; maxTokens?: number }
    ) => Promise<string>;
    streamMessage: (
      streamId: string,
      provider: string,
      apiKey: string,
      messages: AIMessage[],
      model: string,
      options?: { temperature?: number; maxTokens?: number }
    ) => Promise<void>;
    cancelStream: (streamId: string) => Promise<void>;
    validateKey: (provider: string, apiKey: string) => Promise<boolean>;
    onStreamChunk: (streamId: string, callback: (chunk: string) => void) => void;
    onStreamDone: (streamId: string, callback: () => void) => void;
    onStreamError: (streamId: string, callback: (error: string) => void) => void;
  };
  execute: {
    run: (
      executionId: string,
      language: string,
      code: string,
      filePath?: string
    ) => Promise<{ stdout: string; stderr: string; exitCode: number; executionTime: number }>;
    kill: (executionId: string) => Promise<void>;
    checkCommand: (command: string) => Promise<boolean>;
    onStdout: (executionId: string, callback: (chunk: string) => void) => void;
    onStderr: (executionId: string, callback: (chunk: string) => void) => void;
    onComplete: (executionId: string, callback: (data: { exitCode: number; executionTime: number }) => void) => void;
    onError: (executionId: string, callback: (error: string) => void) => void;
  };
  terminal: {
    create: (terminalId: string, cols: number, rows: number, shell?: string) => Promise<{ success: boolean }>;
    write: (terminalId: string, data: string) => Promise<void>;
    resize: (terminalId: string, cols: number, rows: number) => Promise<void>;
    kill: (terminalId: string) => Promise<void>;
    getShells: () => Promise<Array<{ name: string; path: string }>>;
    getProcess: (terminalId: string) => Promise<{ pid: number; process: string } | null>;
    onData: (terminalId: string, callback: (data: string) => void) => void;
    onExit: (terminalId: string, callback: (data: { exitCode: number; signal?: number }) => void) => void;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export {};
