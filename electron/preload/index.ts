import { contextBridge, ipcRenderer } from 'electron';

// AI Message type
interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Define the API shape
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

// Expose safe APIs to renderer
const electronAPI: ElectronAPI = {
  fs: {
    readFile: (filePath: string) => ipcRenderer.invoke('fs:readFile', filePath),
    writeFile: (filePath: string, content: string) =>
      ipcRenderer.invoke('fs:writeFile', filePath, content),
    openDialog: () => ipcRenderer.invoke('fs:openDialog'),
    saveDialog: () => ipcRenderer.invoke('fs:saveDialog'),
    watchFile: (filePath: string) => ipcRenderer.invoke('fs:watchFile', filePath),
    unwatchFile: (filePath: string) => ipcRenderer.invoke('fs:unwatchFile', filePath),
    onFileChanged: (callback) => {
      ipcRenderer.on('fs:fileChanged', (event, data) => callback(data));
    },
  },
  secureStorage: {
    isAvailable: () => ipcRenderer.invoke('secure-storage:isAvailable'),
    set: (key: string, value: string) =>
      ipcRenderer.invoke('secure-storage:set', key, value),
    get: (key: string) => ipcRenderer.invoke('secure-storage:get', key),
    delete: (key: string) => ipcRenderer.invoke('secure-storage:delete', key),
    keys: () => ipcRenderer.invoke('secure-storage:keys'),
  },
  ai: {
    sendMessage: (provider, apiKey, messages, model, options) =>
      ipcRenderer.invoke('ai:sendMessage', provider, apiKey, messages, model, options),
    streamMessage: (streamId, provider, apiKey, messages, model, options) =>
      ipcRenderer.invoke('ai:streamMessage', streamId, provider, apiKey, messages, model, options),
    cancelStream: (streamId) => ipcRenderer.invoke('ai:cancelStream', streamId),
    validateKey: (provider, apiKey) =>
      ipcRenderer.invoke('ai:validateKey', provider, apiKey),
    onStreamChunk: (streamId, callback) => {
      ipcRenderer.on(`ai:streamChunk:${streamId}`, (event, chunk) => callback(chunk));
    },
    onStreamDone: (streamId, callback) => {
      ipcRenderer.on(`ai:streamDone:${streamId}`, () => callback());
    },
    onStreamError: (streamId, callback) => {
      ipcRenderer.on(`ai:streamError:${streamId}`, (event, error) => callback(error));
    },
  },
  execute: {
    run: (executionId, language, code, filePath) =>
      ipcRenderer.invoke('execute:run', executionId, language, code, filePath),
    kill: (executionId) => ipcRenderer.invoke('execute:kill', executionId),
    checkCommand: (command) => ipcRenderer.invoke('execute:checkCommand', command),
    onStdout: (executionId, callback) => {
      ipcRenderer.on(`execute:stdout:${executionId}`, (event, chunk) => callback(chunk));
    },
    onStderr: (executionId, callback) => {
      ipcRenderer.on(`execute:stderr:${executionId}`, (event, chunk) => callback(chunk));
    },
    onComplete: (executionId, callback) => {
      ipcRenderer.on(`execute:complete:${executionId}`, (event, data) => callback(data));
    },
    onError: (executionId, callback) => {
      ipcRenderer.on(`execute:error:${executionId}`, (event, error) => callback(error));
    },
  },
  terminal: {
    create: (terminalId, cols, rows, shell) =>
      ipcRenderer.invoke('terminal:create', terminalId, cols, rows, shell),
    write: (terminalId, data) => ipcRenderer.invoke('terminal:write', terminalId, data),
    resize: (terminalId, cols, rows) =>
      ipcRenderer.invoke('terminal:resize', terminalId, cols, rows),
    kill: (terminalId) => ipcRenderer.invoke('terminal:kill', terminalId),
    getShells: () => ipcRenderer.invoke('terminal:getShells'),
    getProcess: (terminalId) => ipcRenderer.invoke('terminal:getProcess', terminalId),
    onData: (terminalId, callback) => {
      ipcRenderer.on(`terminal:data:${terminalId}`, (event, data) => callback(data));
    },
    onExit: (terminalId, callback) => {
      ipcRenderer.on(`terminal:exit:${terminalId}`, (event, data) => callback(data));
    },
  },
};

// Expose to window object
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Type declarations for renderer
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
