import { useStore } from '../../store';
import './EditorTabs.css';

function EditorTabs() {
  const { openFiles, activeFilePath, setActiveFile, closeFile } = useStore();

  const handleCloseTab = (path: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const file = openFiles.get(path);
    if (file?.isDirty) {
      const confirmed = window.confirm(
        `"${getFileName(path)}" has unsaved changes. Close anyway?`
      );
      if (!confirmed) return;
    }

    closeFile(path);
  };

  const getFileName = (path: string) => {
    return path.split(/[\\/]/).pop() || path;
  };

  const getFileExtension = (path: string): string => {
    const fileName = getFileName(path);
    const parts = fileName.split('.');
    return parts.length > 1 ? parts.pop()! : '';
  };

  const getFileIcon = (extension: string): string => {
    const iconMap: Record<string, string> = {
      js: '📜',
      jsx: '⚛️',
      ts: '📘',
      tsx: '⚛️',
      py: '🐍',
      html: '🌐',
      css: '🎨',
      json: '📋',
      md: '📝',
      txt: '📄',
    };
    return iconMap[extension.toLowerCase()] || '📄';
  };

  // Convert Map to Array for rendering
  const filesArray = Array.from(openFiles.values());

  if (filesArray.length === 0) {
    return null;
  }

  return (
    <div className="editor-tabs">
      {filesArray.map((file) => (
        <div
          key={file.path}
          className={`tab ${activeFilePath === file.path ? 'active' : ''} ${
            file.isDirty ? 'dirty' : ''
          }`}
          onClick={() => setActiveFile(file.path)}
        >
          <span className="tab-icon">
            {getFileIcon(getFileExtension(file.path))}
          </span>
          <span className="tab-name">{getFileName(file.path)}</span>
          {file.isDirty && <span className="dirty-indicator">●</span>}
          <button
            className="tab-close"
            onClick={(e) => handleCloseTab(file.path, e)}
            aria-label="Close"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}

export default EditorTabs;
