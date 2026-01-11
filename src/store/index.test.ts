import { describe, it, expect, beforeEach } from 'vitest';
import { useStore } from './index';

describe('Store', () => {
  beforeEach(() => {
    // Reset store state before each test
    const { openFiles, conversations, executionHistory } = useStore.getState();
    openFiles.clear();
    useStore.setState({
      openFiles: new Map(),
      activeFilePath: null,
      conversations: [],
      activeConversationId: null,
      executionHistory: [],
      runningProcesses: new Set(),
    });
  });

  describe('Editor State', () => {
    it('should open a file', () => {
      const { openFile } = useStore.getState();
      openFile('/test/file.js', 'console.log("test");');

      const { openFiles } = useStore.getState();
      expect(openFiles.size).toBe(1);
      expect(openFiles.get('/test/file.js')).toEqual({
        path: '/test/file.js',
        content: 'console.log("test");',
        isDirty: false,
      });
    });

    it('should set active file when opening', () => {
      const { openFile, activeFilePath } = useStore.getState();
      openFile('/test/file.js', 'test content');

      expect(useStore.getState().activeFilePath).toBe('/test/file.js');
    });

    it('should update file content and mark as dirty', () => {
      const { openFile, updateFileContent, openFiles } = useStore.getState();
      openFile('/test/file.js', 'original');
      updateFileContent('/test/file.js', 'modified');

      const file = useStore.getState().openFiles.get('/test/file.js');
      expect(file?.content).toBe('modified');
      expect(file?.isDirty).toBe(true);
    });

    it('should mark file as saved', () => {
      const { openFile, updateFileContent, markFileSaved } = useStore.getState();
      openFile('/test/file.js', 'content');
      updateFileContent('/test/file.js', 'modified');
      markFileSaved('/test/file.js');

      const file = useStore.getState().openFiles.get('/test/file.js');
      expect(file?.isDirty).toBe(false);
    });

    it('should close a file', () => {
      const { openFile, closeFile } = useStore.getState();
      openFile('/test/file1.js', 'content1');
      openFile('/test/file2.js', 'content2');
      closeFile('/test/file1.js');

      expect(useStore.getState().openFiles.size).toBe(1);
      expect(useStore.getState().openFiles.has('/test/file1.js')).toBe(false);
    });

    it('should switch active file when closing active file', () => {
      const { openFile, closeFile } = useStore.getState();
      openFile('/test/file1.js', 'content1');
      openFile('/test/file2.js', 'content2');
      closeFile('/test/file2.js');

      expect(useStore.getState().activeFilePath).toBe('/test/file1.js');
    });

    it('should return active file', () => {
      const { openFile, getActiveFile } = useStore.getState();
      openFile('/test/file.js', 'test content');

      const activeFile = getActiveFile();
      expect(activeFile).toEqual({
        path: '/test/file.js',
        content: 'test content',
        isDirty: false,
      });
    });
  });

  describe('AI State', () => {
    it('should create a new conversation', () => {
      const { createConversation, conversations } = useStore.getState();
      const conversationId = createConversation();

      expect(useStore.getState().conversations.length).toBe(1);
      expect(conversationId).toBeDefined();
      expect(useStore.getState().activeConversationId).toBe(conversationId);
    });

    it('should add message to conversation', () => {
      const { createConversation, addMessage } = useStore.getState();
      const convId = createConversation();
      addMessage(convId, { role: 'user', content: 'Hello' });

      const conversation = useStore.getState().conversations.find((c) => c.id === convId);
      expect(conversation?.messages.length).toBe(1);
      expect(conversation?.messages[0].content).toBe('Hello');
      expect(conversation?.messages[0].timestamp).toBeDefined();
    });

    it('should auto-generate conversation title from first message', () => {
      const { createConversation, addMessage } = useStore.getState();
      const convId = createConversation();
      addMessage(convId, { role: 'user', content: 'This is a test message' });

      const conversation = useStore.getState().conversations.find((c) => c.id === convId);
      expect(conversation?.title).toContain('This is a test message');
    });

    it('should delete a conversation', () => {
      const { createConversation, deleteConversation } = useStore.getState();
      const convId = createConversation();
      deleteConversation(convId);

      expect(useStore.getState().conversations.length).toBe(0);
      expect(useStore.getState().activeConversationId).toBeNull();
    });

    it('should set active provider and model', () => {
      const { setActiveProvider } = useStore.getState();
      setActiveProvider('OpenAI', 'gpt-4');

      expect(useStore.getState().activeProvider).toBe('OpenAI');
      expect(useStore.getState().activeModel).toBe('gpt-4');
    });
  });

  describe('Execution State', () => {
    it('should add execution result', () => {
      const { addExecutionResult } = useStore.getState();
      addExecutionResult({
        id: 'exec_1',
        output: 'Hello World',
        exitCode: 0,
      });

      const history = useStore.getState().executionHistory;
      expect(history.length).toBe(1);
      expect(history[0].output).toBe('Hello World');
      expect(history[0].timestamp).toBeDefined();
    });

    it('should track running processes', () => {
      const { startExecution, stopExecution, runningProcesses } = useStore.getState();
      startExecution('exec_1');

      expect(useStore.getState().runningProcesses.has('exec_1')).toBe(true);

      stopExecution('exec_1');
      expect(useStore.getState().runningProcesses.has('exec_1')).toBe(false);
    });

    it('should clear execution history', () => {
      const { addExecutionResult, clearHistory } = useStore.getState();
      addExecutionResult({ id: 'exec_1', output: 'test' });
      addExecutionResult({ id: 'exec_2', output: 'test2' });
      clearHistory();

      expect(useStore.getState().executionHistory.length).toBe(0);
    });
  });

  describe('UI State', () => {
    it('should toggle theme', () => {
      const { toggleTheme } = useStore.getState();
      const initialTheme = useStore.getState().theme;

      toggleTheme();
      expect(useStore.getState().theme).toBe(initialTheme === 'dark' ? 'light' : 'dark');
    });

    it('should toggle sidebar', () => {
      const { toggleSidebar } = useStore.getState();
      const initialState = useStore.getState().sidebarCollapsed;

      toggleSidebar();
      expect(useStore.getState().sidebarCollapsed).toBe(!initialState);
    });

    it('should toggle AI panel', () => {
      const { toggleAIPanel } = useStore.getState();
      const initialState = useStore.getState().aiPanelCollapsed;

      toggleAIPanel();
      expect(useStore.getState().aiPanelCollapsed).toBe(!initialState);
    });

    it('should toggle terminal', () => {
      const { toggleTerminal } = useStore.getState();
      const initialState = useStore.getState().terminalCollapsed;

      toggleTerminal();
      expect(useStore.getState().terminalCollapsed).toBe(!initialState);
    });
  });
});
