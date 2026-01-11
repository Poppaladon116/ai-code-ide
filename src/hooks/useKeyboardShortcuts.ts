import { useEffect, useCallback } from 'react';

export interface KeyboardShortcut {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  handler: (event: KeyboardEvent) => void;
  description?: string;
  preventDefault?: boolean;
}

export interface ShortcutGroup {
  name: string;
  shortcuts: KeyboardShortcut[];
}

// Registry of all keyboard shortcuts
export const SHORTCUTS: ShortcutGroup[] = [
  {
    name: 'File',
    shortcuts: [
      {
        key: 'o',
        ctrl: true,
        meta: true,
        description: 'Open File',
        preventDefault: true,
        handler: () => {}, // Implemented in MainLayout
      },
      {
        key: 's',
        ctrl: true,
        meta: true,
        description: 'Save File',
        preventDefault: true,
        handler: () => {}, // Implemented in CodeEditor
      },
      {
        key: 's',
        ctrl: true,
        shift: true,
        meta: true,
        description: 'Save All Files',
        preventDefault: true,
        handler: () => {},
      },
    ],
  },
  {
    name: 'Edit',
    shortcuts: [
      {
        key: 'f',
        ctrl: true,
        meta: true,
        description: 'Find',
        preventDefault: true,
        handler: () => {}, // Handled by Monaco
      },
      {
        key: 'h',
        ctrl: true,
        meta: true,
        description: 'Replace',
        preventDefault: true,
        handler: () => {}, // Handled by Monaco
      },
      {
        key: 'z',
        ctrl: true,
        meta: true,
        description: 'Undo',
        handler: () => {}, // Handled by Monaco
      },
      {
        key: 'y',
        ctrl: true,
        meta: true,
        description: 'Redo',
        handler: () => {}, // Handled by Monaco
      },
    ],
  },
  {
    name: 'View',
    shortcuts: [
      {
        key: 'k',
        ctrl: true,
        meta: true,
        description: 'Command Palette',
        preventDefault: true,
        handler: () => {}, // Implemented in MainLayout
      },
      {
        key: 'b',
        ctrl: true,
        meta: true,
        description: 'Toggle Sidebar',
        preventDefault: true,
        handler: () => {},
      },
      {
        key: 'j',
        ctrl: true,
        meta: true,
        description: 'Toggle Terminal',
        preventDefault: true,
        handler: () => {},
      },
    ],
  },
  {
    name: 'Search',
    shortcuts: [
      {
        key: 'f',
        ctrl: true,
        shift: true,
        meta: true,
        description: 'Search in Files',
        preventDefault: true,
        handler: () => {},
      },
    ],
  },
  {
    name: 'Terminal',
    shortcuts: [
      {
        key: '`',
        ctrl: true,
        description: 'Toggle Terminal',
        preventDefault: true,
        handler: () => {},
      },
      {
        key: 't',
        ctrl: true,
        shift: true,
        meta: true,
        description: 'New Terminal',
        preventDefault: true,
        handler: () => {},
      },
    ],
  },
];

/**
 * Hook to register keyboard shortcuts
 */
export function useKeyboardShortcuts(shortcuts: KeyboardShortcut[]) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      for (const shortcut of shortcuts) {
        const ctrlMatch = shortcut.ctrl !== undefined ? event.ctrlKey === shortcut.ctrl : true;
        const metaMatch = shortcut.meta !== undefined ? event.metaKey === shortcut.meta : true;
        const shiftMatch = shortcut.shift !== undefined ? event.shiftKey === shortcut.shift : true;
        const altMatch = shortcut.alt !== undefined ? event.altKey === shortcut.alt : true;

        // On Mac, use metaKey (Cmd) instead of ctrlKey
        const modifierMatch = (shortcut.ctrl || shortcut.meta)
          ? (event.ctrlKey || event.metaKey)
          : ctrlMatch && metaMatch;

        if (
          event.key.toLowerCase() === shortcut.key.toLowerCase() &&
          modifierMatch &&
          shiftMatch &&
          altMatch
        ) {
          if (shortcut.preventDefault) {
            event.preventDefault();
            event.stopPropagation();
          }
          shortcut.handler(event);
          break;
        }
      }
    },
    [shortcuts]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);
}

/**
 * Format shortcut for display
 */
export function formatShortcut(shortcut: KeyboardShortcut): string {
  const keys: string[] = [];
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  if (shortcut.ctrl || shortcut.meta) {
    keys.push(isMac ? '⌘' : 'Ctrl');
  }
  if (shortcut.shift) {
    keys.push(isMac ? '⇧' : 'Shift');
  }
  if (shortcut.alt) {
    keys.push(isMac ? '⌥' : 'Alt');
  }

  keys.push(shortcut.key.toUpperCase());

  return keys.join('+');
}

/**
 * Get all shortcuts grouped by category
 */
export function getAllShortcuts(): ShortcutGroup[] {
  return SHORTCUTS;
}
