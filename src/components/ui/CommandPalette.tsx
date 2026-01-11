import { useState, useEffect, useRef } from 'react';
import { useStore } from '../../store';
import { useFileSystem } from '../../hooks/useFileSystem';
import './CommandPalette.css';

export interface Command {
  id: string;
  label: string;
  description?: string;
  icon?: string;
  shortcut?: string;
  action: () => void | Promise<void>;
  category?: string;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onShowKeyboardShortcuts?: () => void;
}

function CommandPalette({ isOpen, onClose, onShowKeyboardShortcuts }: CommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const { toggleTheme, theme } = useStore();
  const { openFileDialog, saveActiveFile } = useFileSystem();

  // Define all available commands
  const commands: Command[] = [
    {
      id: 'file.open',
      label: 'Open File',
      description: 'Open a file from your system',
      icon: '📂',
      shortcut: 'Ctrl+O',
      action: async () => {
        await openFileDialog();
        onClose();
      },
      category: 'File',
    },
    {
      id: 'file.save',
      label: 'Save File',
      description: 'Save the current file',
      icon: '💾',
      shortcut: 'Ctrl+S',
      action: async () => {
        await saveActiveFile();
        onClose();
      },
      category: 'File',
    },
    {
      id: 'theme.toggle',
      label: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      description: `Currently using ${theme} theme`,
      icon: theme === 'dark' ? '☀️' : '🌙',
      action: () => {
        toggleTheme();
        onClose();
      },
      category: 'View',
    },
    {
      id: 'search.files',
      label: 'Search in Files',
      description: 'Search for text across all files',
      icon: '🔍',
      shortcut: 'Ctrl+Shift+F',
      action: () => {
        // TODO: Open search panel
        console.log('Search in files coming soon');
        onClose();
      },
      category: 'Search',
    },
    {
      id: 'terminal.new',
      label: 'New Terminal',
      description: 'Open a new terminal instance',
      icon: '💻',
      action: () => {
        // TODO: Create new terminal
        console.log('New terminal coming soon');
        onClose();
      },
      category: 'Terminal',
    },
    {
      id: 'ai.clear',
      label: 'Clear AI Conversation',
      description: 'Start a new AI conversation',
      icon: '🤖',
      action: () => {
        const { createConversation } = useStore.getState();
        createConversation();
        onClose();
      },
      category: 'AI',
    },
    {
      id: 'help.shortcuts',
      label: 'Show Keyboard Shortcuts',
      description: 'View all available keyboard shortcuts',
      icon: '⌨️',
      shortcut: 'Ctrl+/',
      action: () => {
        onClose();
        if (onShowKeyboardShortcuts) {
          onShowKeyboardShortcuts();
        }
      },
      category: 'Help',
    },
  ];

  // Filter commands based on search query
  const filteredCommands = commands.filter((command) => {
    const query = searchQuery.toLowerCase();
    return (
      command.label.toLowerCase().includes(query) ||
      command.description?.toLowerCase().includes(query) ||
      command.category?.toLowerCase().includes(query)
    );
  });

  // Reset selected index when filtered commands change
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Focus input when palette opens
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < filteredCommands.length - 1 ? prev + 1 : prev
          );
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredCommands[selectedIndex]) {
            executeCommand(filteredCommands[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredCommands, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current) {
      const selectedElement = listRef.current.querySelector('.command-item.selected');
      if (selectedElement) {
        selectedElement.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }
  }, [selectedIndex]);

  const executeCommand = async (command: Command) => {
    try {
      await command.action();
    } catch (error) {
      console.error('Error executing command:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="command-palette-overlay" onClick={onClose}>
      <div className="command-palette" onClick={(e) => e.stopPropagation()}>
        {/* Search Input */}
        <div className="command-search">
          <span className="search-icon">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="command-input"
            placeholder="Type a command or search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <kbd className="kbd-hint">ESC</kbd>
        </div>

        {/* Command List */}
        <div className="command-list" ref={listRef}>
          {filteredCommands.length > 0 ? (
            filteredCommands.map((command, index) => (
              <div
                key={command.id}
                className={`command-item ${index === selectedIndex ? 'selected' : ''}`}
                onClick={() => executeCommand(command)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="command-icon">{command.icon}</div>
                <div className="command-details">
                  <div className="command-label">{command.label}</div>
                  {command.description && (
                    <div className="command-description">{command.description}</div>
                  )}
                </div>
                <div className="command-meta">
                  {command.category && (
                    <span className="command-category">{command.category}</span>
                  )}
                  {command.shortcut && <kbd className="command-shortcut">{command.shortcut}</kbd>}
                </div>
              </div>
            ))
          ) : (
            <div className="command-empty">
              <p>No commands found</p>
              <small>Try a different search term</small>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="command-footer">
          <div className="footer-hints">
            <span>
              <kbd>↑</kbd> <kbd>↓</kbd> to navigate
            </span>
            <span>
              <kbd>↵</kbd> to select
            </span>
            <span>
              <kbd>ESC</kbd> to close
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CommandPalette;
