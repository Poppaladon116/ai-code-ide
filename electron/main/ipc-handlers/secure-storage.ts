import { ipcMain, safeStorage } from 'electron';
import fs from 'fs/promises';
import path from 'path';
import { app } from 'electron';

// Store encrypted API keys in user data directory
const getStoragePath = () => {
  return path.join(app.getPath('userData'), 'api-keys.enc');
};

// In-memory cache of decrypted keys
let keysCache: Record<string, string> = {};

export function setupSecureStorageHandlers() {
  // Check if encryption is available
  ipcMain.handle('secure-storage:isAvailable', async () => {
    return safeStorage.isEncryptionAvailable();
  });

  // Set API key (encrypt and save)
  ipcMain.handle(
    'secure-storage:set',
    async (event, key: string, value: string) => {
      try {
        if (!safeStorage.isEncryptionAvailable()) {
          throw new Error('Encryption not available on this platform');
        }

        // Update cache
        keysCache[key] = value;

        // Encrypt all keys
        const encrypted = safeStorage.encryptString(JSON.stringify(keysCache));

        // Save to file
        await fs.writeFile(getStoragePath(), encrypted);
      } catch (error) {
        console.error('Error setting secure storage:', error);
        throw new Error(
          `Failed to save API key: ${(error as Error).message}`
        );
      }
    }
  );

  // Get API key (decrypt and return)
  ipcMain.handle('secure-storage:get', async (event, key: string) => {
    try {
      // Check cache first
      if (keysCache[key]) {
        return keysCache[key];
      }

      // Read from file
      const storagePath = getStoragePath();
      try {
        const encrypted = await fs.readFile(storagePath);
        const decrypted = safeStorage.decryptString(encrypted);
        keysCache = JSON.parse(decrypted);
        return keysCache[key] || null;
      } catch (error) {
        // File doesn't exist or is corrupted
        return null;
      }
    } catch (error) {
      console.error('Error getting secure storage:', error);
      return null;
    }
  });

  // Delete API key
  ipcMain.handle('secure-storage:delete', async (event, key: string) => {
    try {
      delete keysCache[key];

      // Save updated cache
      if (Object.keys(keysCache).length > 0) {
        const encrypted = safeStorage.encryptString(JSON.stringify(keysCache));
        await fs.writeFile(getStoragePath(), encrypted);
      } else {
        // Delete file if no keys left
        try {
          await fs.unlink(getStoragePath());
        } catch {
          // File doesn't exist, ignore
        }
      }
    } catch (error) {
      console.error('Error deleting secure storage:', error);
      throw new Error(
        `Failed to delete API key: ${(error as Error).message}`
      );
    }
  });

  // Get all stored key names (not values)
  ipcMain.handle('secure-storage:keys', async () => {
    try {
      const storagePath = getStoragePath();
      try {
        const encrypted = await fs.readFile(storagePath);
        const decrypted = safeStorage.decryptString(encrypted);
        keysCache = JSON.parse(decrypted);
        return Object.keys(keysCache);
      } catch {
        return [];
      }
    } catch (error) {
      console.error('Error getting secure storage keys:', error);
      return [];
    }
  });
}
