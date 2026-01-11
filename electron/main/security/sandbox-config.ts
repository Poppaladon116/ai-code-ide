import { BrowserWindowConstructorOptions } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getSecureBrowserWindowOptions = (
  isDev: boolean
): BrowserWindowConstructorOptions => {
  return {
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, '../../preload/index.js'),
      contextIsolation: true, // REQUIRED - Isolates renderer from Node.js
      nodeIntegration: false, // REQUIRED - Disables Node.js in renderer
      sandbox: true, // REQUIRED - Sandboxes renderer process
      webSecurity: true, // Enable web security
      allowRunningInsecureContent: false,
      enableBlinkFeatures: '', // Disable experimental features
      disableBlinkFeatures: '', // No features to disable
    },
    show: false, // Don't show until ready
    backgroundColor: '#1e1e1e',
  };
};

export const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'", // Monaco needs eval
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://api.anthropic.com https://api.openai.com",
  "worker-src 'self' blob:", // Monaco workers
].join('; ');
