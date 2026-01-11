import { getAllShortcuts, formatShortcut } from '../../hooks/useKeyboardShortcuts';
import './KeyboardShortcuts.css';

interface KeyboardShortcutsProps {
  isOpen: boolean;
  onClose: () => void;
}

function KeyboardShortcuts({ isOpen, onClose }: KeyboardShortcutsProps) {
  const shortcutGroups = getAllShortcuts();

  if (!isOpen) return null;

  return (
    <div className="shortcuts-overlay" onClick={onClose}>
      <div className="shortcuts-modal" onClick={(e) => e.stopPropagation()}>
        <div className="shortcuts-header">
          <h2>⌨️ Keyboard Shortcuts</h2>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="shortcuts-content">
          {shortcutGroups.map((group) => (
            <div key={group.name} className="shortcut-group">
              <h3 className="group-name">{group.name}</h3>
              <div className="shortcut-list">
                {group.shortcuts
                  .filter((s) => s.description) // Only show shortcuts with descriptions
                  .map((shortcut, index) => (
                    <div key={`${group.name}-${index}`} className="shortcut-item">
                      <span className="shortcut-description">{shortcut.description}</span>
                      <kbd className="shortcut-keys">{formatShortcut(shortcut)}</kbd>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="shortcuts-footer">
          <p>
            Press <kbd>Ctrl+K</kbd> (or <kbd>⌘K</kbd> on Mac) to open the command palette
          </p>
        </div>
      </div>
    </div>
  );
}

export default KeyboardShortcuts;
