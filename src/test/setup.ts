import { expect, afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// Cleanup after each test
afterEach(() => {
  cleanup();
});

// Mock window.electronAPI
global.window.electronAPI = {
  fs: {
    readFile: vi.fn(),
    writeFile: vi.fn(),
    openDialog: vi.fn(),
    saveDialog: vi.fn(),
    watchFile: vi.fn(),
    unwatchFile: vi.fn(),
    onFileChanged: vi.fn(),
  },
  secureStorage: {
    isAvailable: vi.fn(() => true),
    set: vi.fn(),
    get: vi.fn(),
    delete: vi.fn(),
    keys: vi.fn(),
  },
  ai: {
    sendMessage: vi.fn(),
    streamMessage: vi.fn(),
    cancelStream: vi.fn(),
    validateKey: vi.fn(),
    onStreamChunk: vi.fn(),
    onStreamDone: vi.fn(),
    onStreamError: vi.fn(),
  },
  execute: {
    run: vi.fn(),
    kill: vi.fn(),
    checkCommand: vi.fn(),
    onStdout: vi.fn(),
    onStderr: vi.fn(),
    onComplete: vi.fn(),
    onError: vi.fn(),
  },
  terminal: {
    create: vi.fn(),
    write: vi.fn(),
    resize: vi.fn(),
    kill: vi.fn(),
    getShells: vi.fn(() => []),
    getProcess: vi.fn(),
    onData: vi.fn(),
    onExit: vi.fn(),
  },
} as any;

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
global.localStorage = localStorageMock as any;

// Suppress console errors in tests
global.console = {
  ...console,
  error: vi.fn(),
  warn: vi.fn(),
};
