import { useStore } from '../store';

export const useFileSystem = () => {
  const { openFile, updateFileContent, markFileSaved, activeFilePath } = useStore();

  const openFileDialog = async () => {
    if (!window.electronAPI) {
      console.error('Electron API not available');
      return null;
    }

    try {
      const filePath = await window.electronAPI.fs.openDialog();
      if (filePath) {
        const content = await window.electronAPI.fs.readFile(filePath);
        openFile(filePath, content);
        return { filePath, content };
      }
      return null;
    } catch (error) {
      console.error('Error opening file:', error);
      throw error;
    }
  };

  const saveFile = async (filePath: string, content: string) => {
    if (!window.electronAPI) {
      console.error('Electron API not available');
      return false;
    }

    try {
      await window.electronAPI.fs.writeFile(filePath, content);
      markFileSaved(filePath);
      return true;
    } catch (error) {
      console.error('Error saving file:', error);
      throw error;
    }
  };

  const saveFileAs = async (content: string) => {
    if (!window.electronAPI) {
      console.error('Electron API not available');
      return null;
    }

    try {
      const filePath = await window.electronAPI.fs.saveDialog();
      if (filePath) {
        await window.electronAPI.fs.writeFile(filePath, content);
        openFile(filePath, content);
        return filePath;
      }
      return null;
    } catch (error) {
      console.error('Error saving file as:', error);
      throw error;
    }
  };

  const saveActiveFile = async () => {
    if (!activeFilePath) {
      console.warn('No active file to save');
      return false;
    }

    const activeFile = useStore.getState().getActiveFile();
    if (!activeFile) {
      console.warn('Active file not found in store');
      return false;
    }

    return saveFile(activeFilePath, activeFile.content);
  };

  return {
    openFileDialog,
    saveFile,
    saveFileAs,
    saveActiveFile,
  };
};
