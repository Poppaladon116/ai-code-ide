import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Types
export interface FileData {
  path: string;
  content: string;
  isDirty: boolean;
  language?: string;
}

export interface AIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface Conversation {
  id: string;
  title: string;
  messages: AIMessage[];
  createdAt: number;
}

export interface ExecutionResult {
  id: string;
  output: string;
  error?: string;
  exitCode?: number;
  executionTime?: number;
  timestamp: number;
}

// Editor State Slice
interface EditorState {
  openFiles: Map<string, FileData>;
  activeFilePath: string | null;

  openFile: (path: string, content: string) => void;
  closeFile: (path: string) => void;
  updateFileContent: (path: string, content: string) => void;
  setActiveFile: (path: string) => void;
  markFileSaved: (path: string) => void;
  getActiveFile: () => FileData | null;
}

// AI State Slice
interface AIState {
  conversations: Conversation[];
  activeConversationId: string | null;
  activeProvider: string;
  activeModel: string;

  createConversation: () => string;
  deleteConversation: (id: string) => void;
  setActiveConversation: (id: string) => void;
  addMessage: (conversationId: string, message: Omit<AIMessage, 'timestamp'>) => void;
  setActiveProvider: (provider: string, model: string) => void;
}

// Execution State Slice
interface ExecutionState {
  executionHistory: ExecutionResult[];
  runningProcesses: Set<string>;

  addExecutionResult: (result: Omit<ExecutionResult, 'timestamp'>) => void;
  startExecution: (id: string) => void;
  stopExecution: (id: string) => void;
  clearHistory: () => void;
}

// UI State Slice
interface UIState {
  theme: 'dark' | 'light';
  sidebarCollapsed: boolean;
  aiPanelCollapsed: boolean;
  terminalCollapsed: boolean;

  toggleTheme: () => void;
  toggleSidebar: () => void;
  toggleAIPanel: () => void;
  toggleTerminal: () => void;
}

// Combined Store Type
type StoreState = EditorState & AIState & ExecutionState & UIState;

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      // Editor State
      openFiles: new Map(),
      activeFilePath: null,

      openFile: (path, content) =>
        set((state) => {
          const newOpenFiles = new Map(state.openFiles);
          if (!newOpenFiles.has(path)) {
            newOpenFiles.set(path, {
              path,
              content,
              isDirty: false,
            });
          }
          return {
            openFiles: newOpenFiles,
            activeFilePath: path,
          };
        }),

      closeFile: (path) =>
        set((state) => {
          const newOpenFiles = new Map(state.openFiles);
          newOpenFiles.delete(path);

          // If closing active file, switch to another open file
          let newActivePath = state.activeFilePath;
          if (state.activeFilePath === path) {
            const remainingFiles = Array.from(newOpenFiles.keys());
            newActivePath = remainingFiles.length > 0 ? remainingFiles[0] : null;
          }

          return {
            openFiles: newOpenFiles,
            activeFilePath: newActivePath,
          };
        }),

      updateFileContent: (path, content) =>
        set((state) => {
          const newOpenFiles = new Map(state.openFiles);
          const file = newOpenFiles.get(path);
          if (file) {
            newOpenFiles.set(path, {
              ...file,
              content,
              isDirty: true,
            });
          }
          return { openFiles: newOpenFiles };
        }),

      setActiveFile: (path) =>
        set(() => ({ activeFilePath: path })),

      markFileSaved: (path) =>
        set((state) => {
          const newOpenFiles = new Map(state.openFiles);
          const file = newOpenFiles.get(path);
          if (file) {
            newOpenFiles.set(path, {
              ...file,
              isDirty: false,
            });
          }
          return { openFiles: newOpenFiles };
        }),

      getActiveFile: () => {
        const state = get();
        if (!state.activeFilePath) return null;
        return state.openFiles.get(state.activeFilePath) || null;
      },

      // AI State
      conversations: [],
      activeConversationId: null,
      activeProvider: 'Claude',
      activeModel: 'claude-3-5-sonnet-20241022',

      createConversation: () => {
        const id = `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        set((state) => ({
          conversations: [
            ...state.conversations,
            {
              id,
              title: 'New Conversation',
              messages: [],
              createdAt: Date.now(),
            },
          ],
          activeConversationId: id,
        }));
        return id;
      },

      deleteConversation: (id) =>
        set((state) => ({
          conversations: state.conversations.filter((c) => c.id !== id),
          activeConversationId:
            state.activeConversationId === id ? null : state.activeConversationId,
        })),

      setActiveConversation: (id) =>
        set(() => ({ activeConversationId: id })),

      addMessage: (conversationId, message) =>
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId
              ? {
                  ...conv,
                  messages: [
                    ...conv.messages,
                    { ...message, timestamp: Date.now() },
                  ],
                  // Auto-generate title from first user message
                  title:
                    conv.messages.length === 0 && message.role === 'user'
                      ? message.content.slice(0, 50) + '...'
                      : conv.title,
                }
              : conv
          ),
        })),

      setActiveProvider: (provider, model) =>
        set(() => ({ activeProvider: provider, activeModel: model })),

      // Execution State
      executionHistory: [],
      runningProcesses: new Set(),

      addExecutionResult: (result) =>
        set((state) => ({
          executionHistory: [
            ...state.executionHistory,
            { ...result, timestamp: Date.now() },
          ],
        })),

      startExecution: (id) =>
        set((state) => ({
          runningProcesses: new Set([...state.runningProcesses, id]),
        })),

      stopExecution: (id) =>
        set((state) => {
          const newProcesses = new Set(state.runningProcesses);
          newProcesses.delete(id);
          return { runningProcesses: newProcesses };
        }),

      clearHistory: () =>
        set(() => ({ executionHistory: [] })),

      // UI State
      theme: 'dark',
      sidebarCollapsed: false,
      aiPanelCollapsed: false,
      terminalCollapsed: false,

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),

      toggleSidebar: () =>
        set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

      toggleAIPanel: () =>
        set((state) => ({ aiPanelCollapsed: !state.aiPanelCollapsed })),

      toggleTerminal: () =>
        set((state) => ({ terminalCollapsed: !state.terminalCollapsed })),
    }),
    {
      name: 'ai-ide-storage',
      storage: createJSONStorage(() => localStorage),
      // Custom serialization for Map
      partialize: (state) => ({
        // Convert Map to array for persistence
        openFiles: Array.from(state.openFiles.entries()),
        activeFilePath: state.activeFilePath,
        conversations: state.conversations,
        activeConversationId: state.activeConversationId,
        activeProvider: state.activeProvider,
        activeModel: state.activeModel,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        aiPanelCollapsed: state.aiPanelCollapsed,
        terminalCollapsed: state.terminalCollapsed,
      }),
      // Custom deserialization
      onRehydrateStorage: () => (state) => {
        if (state && Array.isArray(state.openFiles)) {
          // Convert array back to Map
          state.openFiles = new Map(state.openFiles as any);
        }
        if (state && state.runningProcesses) {
          state.runningProcesses = new Set();
        }
      },
    }
  )
);
