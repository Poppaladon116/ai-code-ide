import { ipcMain, dialog, BrowserWindow } from 'electron';
import fs from 'fs/promises';
import chokidar from 'chokidar';

// Store active file watchers
const watchers = new Map<string, chokidar.FSWatcher>();

export function setupFileSystemHandlers() {
  // Read file
  ipcMain.handle('fs:readFile', async (event, filePath: string) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      return content;
    } catch (error) {
      console.error('Error reading file:', error);
      throw new Error(`Failed to read file: ${(error as Error).message}`);
    }
  });

  // Write file
  ipcMain.handle('fs:writeFile', async (event, filePath: string, content: string) => {
    try {
      await fs.writeFile(filePath, content, 'utf-8');
    } catch (error) {
      console.error('Error writing file:', error);
      throw new Error(`Failed to write file: ${(error as Error).message}`);
    }
  });

  // Open dialog
  ipcMain.handle('fs:openDialog', async () => {
    try {
      const result = await dialog.showOpenDialog({
        properties: ['openFile'],
        filters: [
          { name: 'All Files', extensions: ['*'] },
          { name: 'JavaScript', extensions: ['js', 'jsx', 'ts', 'tsx'] },
          { name: 'Python', extensions: ['py'] },
          { name: 'HTML', extensions: ['html', 'htm'] },
          { name: 'CSS', extensions: ['css', 'scss', 'sass'] },
          { name: 'JSON', extensions: ['json'] },
          { name: 'Markdown', extensions: ['md'] },
        ],
      });

      if (!result.canceled && result.filePaths.length > 0) {
        return result.filePaths[0];
      }
      return null;
    } catch (error) {
      console.error('Error opening dialog:', error);
      throw new Error(`Failed to open dialog: ${(error as Error).message}`);
    }
  });

  // Save dialog
  ipcMain.handle('fs:saveDialog', async () => {
    try {
      const result = await dialog.showSaveDialog({
        filters: [
          { name: 'All Files', extensions: ['*'] },
          { name: 'JavaScript', extensions: ['js', 'jsx', 'ts', 'tsx'] },
          { name: 'Python', extensions: ['py'] },
          { name: 'HTML', extensions: ['html'] },
          { name: 'CSS', extensions: ['css'] },
          { name: 'JSON', extensions: ['json'] },
          { name: 'Markdown', extensions: ['md'] },
        ],
      });

      if (!result.canceled && result.filePath) {
        return result.filePath;
      }
      return null;
    } catch (error) {
      console.error('Error opening save dialog:', error);
      throw new Error(`Failed to open save dialog: ${(error as Error).message}`);
    }
  });

  // Watch file for changes
  ipcMain.handle('fs:watchFile', async (event, filePath: string) => {
    try {
      // Don't create duplicate watchers
      if (watchers.has(filePath)) {
        return;
      }

      const watcher = chokidar.watch(filePath, {
        persistent: true,
        ignoreInitial: true,
        awaitWriteFinish: {
          stabilityThreshold: 100,
          pollInterval: 50,
        },
      });

      watcher.on('change', async () => {
        try {
          const content = await fs.readFile(filePath, 'utf-8');
          // Notify renderer about file change
          const windows = BrowserWindow.getAllWindows();
          windows.forEach((window) => {
            window.webContents.send('fs:fileChanged', { filePath, content });
          });
        } catch (error) {
          console.error('Error reading changed file:', error);
        }
      });

      watchers.set(filePath, watcher);
    } catch (error) {
      console.error('Error watching file:', error);
      throw new Error(`Failed to watch file: ${(error as Error).message}`);
    }
  });

  // Stop watching file
  ipcMain.handle('fs:unwatchFile', async (event, filePath: string) => {
    try {
      const watcher = watchers.get(filePath);
      if (watcher) {
        await watcher.close();
        watchers.delete(filePath);
      }
    } catch (error) {
      console.error('Error unwatching file:', error);
      throw new Error(`Failed to unwatch file: ${(error as Error).message}`);
    }
  });
}
