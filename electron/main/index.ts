import { app, BrowserWindow, session } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSecureBrowserWindowOptions, contentSecurityPolicy } from './security/sandbox-config.js';
import { setupFileSystemHandlers } from './ipc-handlers/file-system.js';
import { setupSecureStorageHandlers } from './ipc-handlers/secure-storage.js';
import { setupAIHandlers } from './ipc-handlers/ai-api.js';
import { setupCodeExecutionHandlers } from './ipc-handlers/code-execution.js';
import { setupTerminalHandlers } from './ipc-handlers/terminal.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  const windowOptions = getSecureBrowserWindowOptions(isDev);

  mainWindow = new BrowserWindow(windowOptions);

  // Set Content Security Policy
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [contentSecurityPolicy],
      },
    });
  });

  // Load the app
  if (isDev) {
    // Development: Load from Vite dev server
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    // Production: Load from built files
    mainWindow.loadFile(path.join(__dirname, '../../dist-renderer/index.html'));
  }

  // Show window when ready
  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  // Handle window close
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// App lifecycle
app.whenReady().then(() => {
  // Set up IPC handlers
  setupFileSystemHandlers();
  setupSecureStorageHandlers();
  setupAIHandlers();
  setupCodeExecutionHandlers();
  setupTerminalHandlers();

  createWindow();

  app.on('activate', () => {
    // On macOS, re-create window when dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent navigation to external URLs
app.on('web-contents-created', (event, contents) => {
  contents.on('will-navigate', (navEvent, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);

    // Allow localhost in development
    if (isDev && parsedUrl.origin === 'http://localhost:5173') {
      return;
    }

    // Block all other navigation
    navEvent.preventDefault();
  });

  // Prevent opening new windows
  contents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });
});
