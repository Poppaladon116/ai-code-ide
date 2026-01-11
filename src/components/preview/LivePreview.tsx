import { useEffect, useRef, useState } from 'react';
import './LivePreview.css';

interface LivePreviewProps {
  html: string;
  css: string;
  javascript: string;
  onConsoleLog?: (log: any[]) => void;
}

function LivePreview({ html, css, javascript, onConsoleLog }: LivePreviewProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!iframeRef.current) return;

    const iframe = iframeRef.current;
    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;

    if (!iframeDoc) return;

    try {
      setError(null);

      // Build the complete HTML document
      const fullHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body {
      margin: 0;
      padding: 16px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
    }
    ${css}
  </style>
</head>
<body>
  ${html}
  <script>
    // Capture console logs
    (function() {
      const originalLog = console.log;
      const originalError = console.error;
      const originalWarn = console.warn;
      const originalInfo = console.info;

      console.log = function(...args) {
        window.parent.postMessage({ type: 'console', level: 'log', data: args }, '*');
        originalLog.apply(console, args);
      };

      console.error = function(...args) {
        window.parent.postMessage({ type: 'console', level: 'error', data: args }, '*');
        originalError.apply(console, args);
      };

      console.warn = function(...args) {
        window.parent.postMessage({ type: 'console', level: 'warn', data: args }, '*');
        originalWarn.apply(console, args);
      };

      console.info = function(...args) {
        window.parent.postMessage({ type: 'console', level: 'info', data: args }, '*');
        originalInfo.apply(console, args);
      };

      // Capture errors
      window.addEventListener('error', function(e) {
        window.parent.postMessage({
          type: 'console',
          level: 'error',
          data: [e.message + ' at ' + e.filename + ':' + e.lineno]
        }, '*');
      });

      // Capture unhandled promise rejections
      window.addEventListener('unhandledrejection', function(e) {
        window.parent.postMessage({
          type: 'console',
          level: 'error',
          data: ['Unhandled Promise Rejection:', e.reason]
        }, '*');
      });
    })();
  </script>
  <script>
    ${javascript}
  </script>
</body>
</html>
      `;

      // Write to iframe
      iframeDoc.open();
      iframeDoc.write(fullHTML);
      iframeDoc.close();
    } catch (err) {
      console.error('Error rendering preview:', err);
      setError((err as Error).message);
    }
  }, [html, css, javascript]);

  // Listen for console messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'console' && onConsoleLog) {
        onConsoleLog([event.data.level, ...event.data.data]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onConsoleLog]);

  return (
    <div className="live-preview">
      {error && (
        <div className="preview-error">
          <strong>Preview Error:</strong> {error}
        </div>
      )}
      <iframe
        ref={iframeRef}
        className="preview-iframe"
        sandbox="allow-scripts allow-same-origin allow-modals"
        title="Live Preview"
      />
    </div>
  );
}

export default LivePreview;
