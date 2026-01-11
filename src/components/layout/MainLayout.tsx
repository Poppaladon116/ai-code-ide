import { useEffect, useState } from 'react';
import * as ResizablePanels from 'react-resizable-panels';
const { Panel, PanelGroup, PanelResizeHandle } = ResizablePanels;
import CodeEditor from '../editor/CodeEditor';
import EditorTabs from '../editor/EditorTabs';
import ApiKeyManager from '../ai/ApiKeyManager';
import BottomPanel from './BottomPanel';
import RightPanel from './RightPanel';
import ThemeToggle from '../ui/ThemeToggle';
import CommandPalette from '../ui/CommandPalette';
import KeyboardShortcuts from '../ui/KeyboardShortcuts';
import { useStore } from '../../store';
import { useFileSystem } from '../../hooks/useFileSystem';
import './MainLayout.css';

function MainLayout() {
  const { openFiles, activeFilePath, updateFileContent, getActiveFile, openFile } = useStore();
  const { openFileDialog, saveFile } = useFileSystem();
  const [showSettings, setShowSettings] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);

  const activeFile = getActiveFile();
  const hasOpenFiles = openFiles.size > 0;

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K / Cmd+K - Open command palette
      if ((e.ctrlKey || e.metaKey) && e.key === 'k' && !e.shiftKey) {
        e.preventDefault();
        setShowCommandPalette(true);
      }
      // Ctrl+Shift+K / Cmd+Shift+K - Show keyboard shortcuts
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'K') {
        e.preventDefault();
        setShowKeyboardShortcuts(true);
      }
      // Ctrl+/ / Cmd+/ - Show keyboard shortcuts (alternative)
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setShowKeyboardShortcuts(true);
      }
      // Ctrl+O / Cmd+O - Open file
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        handleOpenFile();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Set up file watching for all open files
  useEffect(() => {
    if (!window.electronAPI) return;

    // Watch all open files
    const filePaths = Array.from(openFiles.keys());
    filePaths.forEach((filePath) => {
      window.electronAPI.fs.watchFile(filePath);
    });

    // Set up file change listener
    const handleFileChanged = (data: { filePath: string; content: string }) => {
      const file = openFiles.get(data.filePath);
      if (file && !file.isDirty) {
        // Only update if file is not dirty (has no unsaved changes)
        openFile(data.filePath, data.content);
      }
    };

    window.electronAPI.fs.onFileChanged(handleFileChanged);

    // Cleanup: unwatch files when component unmounts or files change
    return () => {
      filePaths.forEach((filePath) => {
        window.electronAPI.fs.unwatchFile(filePath);
      });
    };
  }, [openFiles, openFile]);

  const handleOpenFile = async () => {
    try {
      await openFileDialog();
    } catch (error) {
      console.error('Error opening file:', error);
      alert('Failed to open file');
    }
  };

  const handleSaveFile = async () => {
    if (!activeFilePath || !activeFile) return;

    try {
      await saveFile(activeFilePath, activeFile.content);
      console.log('File saved:', activeFilePath);
    } catch (error) {
      console.error('Error saving file:', error);
      alert('Failed to save file');
    }
  };

  const handleContentChange = (value: string | undefined) => {
    if (value !== undefined && activeFilePath) {
      updateFileContent(activeFilePath, value);
    }
  };

  const getFileName = (path: string | null) => {
    if (!path) return '';
    return path.split(/[\\/]/).pop() || path;
  };

  return (
    <div className="main-layout">
      {/* Top menu bar */}
      <div className="menu-bar">
        <div className="menu-item" onClick={handleOpenFile}>
          Open File
        </div>
        <div className="menu-item" onClick={handleSaveFile}>
          Save {activeFile?.isDirty && '•'}
        </div>
        <div className="menu-item" onClick={() => setShowSettings(true)}>
          Settings
        </div>
        <div className="menu-spacer" />
        <ThemeToggle />
        <div className="title">
          AI Code IDE {activeFilePath && `- ${getFileName(activeFilePath)}`}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <div className="modal-overlay" onClick={() => setShowSettings(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Settings</h2>
              <button className="close-btn" onClick={() => setShowSettings(false)}>
                ×
              </button>
            </div>
            <ApiKeyManager />
          </div>
        </div>
      )}

      {/* Command Palette */}
      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onShowKeyboardShortcuts={() => setShowKeyboardShortcuts(true)}
      />

      {/* Keyboard Shortcuts */}
      <KeyboardShortcuts
        isOpen={showKeyboardShortcuts}
        onClose={() => setShowKeyboardShortcuts(false)}
      />

      {/* Main content area with resizable panels */}
      <PanelGroup direction="horizontal" className="content-area">
        {/* Sidebar */}
        <Panel defaultSize={15} minSize={10} maxSize={30}>
          <div className="sidebar">
            <div className="sidebar-section">
              <h3>Explorer</h3>
              <button onClick={handleOpenFile} className="btn">
                Open File
              </button>
            </div>
          </div>
        </Panel>

        <PanelResizeHandle className="resize-handle" />

        {/* Main editor area */}
        <Panel defaultSize={60} minSize={30}>
          <PanelGroup direction="vertical">
            {/* Editor */}
            <Panel defaultSize={70} minSize={30}>
              <div className="editor-wrapper">
                <EditorTabs />
                <div className="editor-container">
                  {hasOpenFiles && activeFile ? (
                    <CodeEditor
                      filePath={activeFilePath}
                      content={activeFile.content}
                      onChange={handleContentChange}
                      onSave={handleSaveFile}
                    />
                  ) : (
                    <div className="editor-placeholder">
                      <h2>Welcome to AI Code IDE</h2>
                      <p>Open a file to get started</p>
                      <button onClick={handleOpenFile} className="btn-large">
                        Open File
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Panel>

            <PanelResizeHandle className="resize-handle-horizontal" />

            {/* Bottom panel - Terminal/Output */}
            <Panel defaultSize={30} minSize={15}>
              <BottomPanel />
            </Panel>
          </PanelGroup>
        </Panel>

        <PanelResizeHandle className="resize-handle" />

        {/* Right panel - AI Chat & Preview */}
        <Panel defaultSize={25} minSize={15} maxSize={40}>
          <RightPanel />
        </Panel>
      </PanelGroup>
    </div>
  );
}

export default MainLayout;
