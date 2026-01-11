import { useState, useEffect } from 'react';
import LivePreview from './LivePreview';
import MarkdownPreview from './MarkdownPreview';
import { useStore } from '../../store';
import './PreviewPanel.css';

type PreviewType = 'html' | 'markdown' | 'none';

function PreviewPanel() {
  const { activeFilePath, getActiveFile } = useStore();
  const activeFile = getActiveFile();
  const [previewType, setPreviewType] = useState<PreviewType>('none');
  const [consoleLogs, setConsoleLogs] = useState<any[]>([]);

  // Detect preview type based on file extension
  useEffect(() => {
    if (!activeFilePath) {
      setPreviewType('none');
      return;
    }

    const extension = activeFilePath.split('.').pop()?.toLowerCase();

    if (extension === 'html' || extension === 'htm') {
      setPreviewType('html');
    } else if (extension === 'md' || extension === 'markdown') {
      setPreviewType('markdown');
    } else {
      setPreviewType('none');
    }

    // Clear console logs when switching files
    setConsoleLogs([]);
  }, [activeFilePath]);

  const handleConsoleLog = (log: any[]) => {
    setConsoleLogs((prev) => [...prev, log]);
  };

  const clearConsole = () => {
    setConsoleLogs([]);
  };

  const getFileIcon = (type: PreviewType) => {
    switch (type) {
      case 'html':
        return '🌐';
      case 'markdown':
        return '📝';
      default:
        return '👁️';
    }
  };

  const getFileName = (path: string | null) => {
    if (!path) return 'No file selected';
    return path.split(/[\\/]/).pop() || path;
  };

  // Extract HTML, CSS, and JS from the file content for LivePreview
  const parseHTMLContent = (content: string) => {
    // Extract style tags
    const styleRegex = /<style[^>]*>([\s\S]*?)<\/style>/gi;
    const styles = [];
    let match;
    while ((match = styleRegex.exec(content)) !== null) {
      styles.push(match[1]);
    }
    const css = styles.join('\n');

    // Extract script tags
    const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
    const scripts = [];
    while ((match = scriptRegex.exec(content)) !== null) {
      scripts.push(match[1]);
    }
    const javascript = scripts.join('\n');

    // Remove style and script tags from HTML
    let html = content
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');

    // If the content is a full HTML document, extract just the body
    const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
    if (bodyMatch) {
      html = bodyMatch[1];
    } else {
      // Remove html, head, and body tags if present
      html = html
        .replace(/<!DOCTYPE[^>]*>/i, '')
        .replace(/<html[^>]*>/i, '')
        .replace(/<\/html>/i, '')
        .replace(/<head[^>]*>[\s\S]*?<\/head>/i, '')
        .replace(/<body[^>]*>/i, '')
        .replace(/<\/body>/i, '');
    }

    return { html: html.trim(), css, javascript };
  };

  const renderPreview = () => {
    if (!activeFile) {
      return (
        <div className="preview-placeholder">
          <h3>👁️ Preview</h3>
          <p>Open a file to see a preview</p>
        </div>
      );
    }

    switch (previewType) {
      case 'html': {
        const { html, css, javascript } = parseHTMLContent(activeFile.content);
        return (
          <div className="preview-content">
            <LivePreview
              html={html}
              css={css}
              javascript={javascript}
              onConsoleLog={handleConsoleLog}
            />
          </div>
        );
      }
      case 'markdown':
        return (
          <div className="preview-content">
            <MarkdownPreview content={activeFile.content} />
          </div>
        );
      case 'none':
        return (
          <div className="preview-placeholder">
            <h3>👁️ Preview</h3>
            <p>Preview not available for this file type</p>
            <small>Supported: .html, .md</small>
          </div>
        );
    }
  };

  return (
    <div className="preview-panel">
      {/* Header */}
      <div className="preview-header">
        <div className="preview-title">
          <span className="preview-icon">{getFileIcon(previewType)}</span>
          <span className="preview-filename">{getFileName(activeFilePath)}</span>
        </div>
        {previewType === 'html' && (
          <button className="clear-console-btn" onClick={clearConsole} title="Clear Console">
            🗑️
          </button>
        )}
      </div>

      {/* Preview Area */}
      <div className="preview-area">
        {renderPreview()}
      </div>

      {/* Console Output (only for HTML preview) */}
      {previewType === 'html' && consoleLogs.length > 0 && (
        <div className="console-output">
          <div className="console-header">
            <span>Console</span>
            <button onClick={clearConsole} className="clear-btn">
              Clear
            </button>
          </div>
          <div className="console-logs">
            {consoleLogs.map((log, index) => {
              const [level, ...args] = log;
              const levelClass = `console-${level}`;
              return (
                <div key={index} className={`console-log ${levelClass}`}>
                  <span className="console-level">[{level}]</span>
                  <span className="console-message">
                    {args.map((arg) => {
                      if (typeof arg === 'object') {
                        return JSON.stringify(arg, null, 2);
                      }
                      return String(arg);
                    }).join(' ')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default PreviewPanel;
