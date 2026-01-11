# Development Guide

This document provides detailed information for developers working on AI Code IDE.

## Quick Start

```bash
# Install dependencies
npm install

# Run in development mode
npm run electron:dev

# Run tests
npm test

# Build for production
npm run electron:build
```

## Project Status

✅ **Version 1.0.0 - Production Ready**

All 8 implementation phases completed:
- ✅ Phase 1: Foundation (Electron + React + Monaco)
- ✅ Phase 2: File System & State (Multi-file, Zustand)
- ✅ Phase 3: AI Integration (Claude, OpenAI, streaming)
- ✅ Phase 4: Code Execution (Python, Node.js, Shell)
- ✅ Phase 5: Terminal Integration (PTY, xterm.js)
- ✅ Phase 6: Live Preview (HTML, Markdown)
- ✅ Phase 7: Polish & Features (Themes, Command Palette)
- ✅ Phase 8: Testing & Packaging (48 tests, electron-builder)

## Architecture Overview

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Desktop Framework | Electron 28+ | Cross-platform desktop app |
| UI Framework | React 18+ | Component-based UI |
| Language | TypeScript 5+ | Type-safe development |
| Build Tool | Vite 7+ | Fast builds and HMR |
| Editor | Monaco Editor | VS Code's editor component |
| State Management | Zustand 5+ | Lightweight global state |
| Terminal | xterm.js + node-pty | Full terminal emulation |
| Testing | Vitest | Unit and component tests |
| Packaging | electron-builder | Multi-platform installers |

### Security Architecture

```
┌─────────────────────────────────────────┐
│         Main Process (Trusted)          │
│  - Full Node.js access                  │
│  - File system operations               │
│  - Child process execution              │
│  - API calls to Claude/OpenAI           │
│  - Secure API key storage               │
└──────────────┬──────────────────────────┘
               │ IPC (contextBridge)
┌──────────────┴──────────────────────────┐
│      Renderer Process (Sandboxed)       │
│  - React UI only                        │
│  - No Node.js access                    │
│  - contextIsolation: true               │
│  - nodeIntegration: false               │
└─────────────────────────────────────────┘
```

## Development Workflow

### 1. Setting Up Development Environment

```bash
# Clone repository
git clone <repository-url>
cd ai-code-ide

# Install dependencies
npm install

# Verify installation
npm run build:electron
npm run test:run
```

### 2. Running Development Server

```bash
# Start dev server (recommended)
npm run electron:dev

# This runs:
# 1. Vite dev server on http://localhost:5173
# 2. Electron main process compilation
# 3. Electron app with hot reload
```

### 3. Development Tools

**Chrome DevTools:**
- Press `F12` or `Ctrl+Shift+I` in the app
- Console for debugging
- Network tab for API calls
- React DevTools (install extension)

**VS Code Extensions:**
- ESLint
- Prettier
- TypeScript
- Vite
- React

### 4. Testing

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### 5. Building

```bash
# Build Vite app
npm run build

# Build Electron
npm run build:electron

# Build installer (current platform)
npm run electron:build

# Build for specific platform
npm run electron:build:win
npm run electron:build:mac
npm run electron:build:linux

# Build without installer (for testing)
npm run pack
```

## Code Organization

### Main Process (`electron/main/`)

```
electron/main/
├── index.ts              # Entry point, window creation
├── security/
│   └── sandbox-config.ts # Security settings
└── ipc-handlers/
    ├── file-system.ts    # File operations, watching
    ├── code-execution.ts # Code execution
    ├── ai-api.ts         # AI API calls
    ├── secure-storage.ts # API key encryption
    └── terminal.ts       # Terminal PTY
```

### Preload (`electron/preload/`)

```
electron/preload/
└── index.ts              # IPC bridge (contextBridge)
```

### Renderer (`src/`)

```
src/
├── components/
│   ├── ai/              # AI chat UI
│   ├── editor/          # Monaco editor
│   ├── terminal/        # Terminal UI
│   ├── preview/         # Preview panel
│   ├── execution/       # Code execution UI
│   ├── layout/          # Layout components
│   ├── ui/              # Reusable UI components
│   └── error/           # Error boundaries
├── hooks/               # Custom React hooks
├── services/
│   └── ai/             # AI provider implementations
├── store/              # Zustand state management
├── styles/             # Global styles, themes
└── test/               # Test setup and utilities
```

## Common Development Tasks

### Adding a New Component

1. Create component file:
   ```typescript
   // src/components/feature/MyComponent.tsx
   import './MyComponent.css';

   interface MyComponentProps {
     prop1: string;
     prop2?: number;
   }

   function MyComponent({ prop1, prop2 = 0 }: MyComponentProps) {
     return <div>{prop1}</div>;
   }

   export default MyComponent;
   ```

2. Create CSS file:
   ```css
   /* src/components/feature/MyComponent.css */
   .my-component {
     color: var(--text-primary);
   }
   ```

3. Create test file:
   ```typescript
   // src/components/feature/MyComponent.test.tsx
   import { render, screen } from '@testing-library/react';
   import MyComponent from './MyComponent';

   describe('MyComponent', () => {
     it('should render', () => {
       render(<MyComponent prop1="test" />);
       expect(screen.getByText('test')).toBeInTheDocument();
     });
   });
   ```

### Adding an IPC Handler

1. Add handler in main process:
   ```typescript
   // electron/main/ipc-handlers/my-feature.ts
   import { ipcMain } from 'electron';

   export function setupMyFeatureHandlers() {
     ipcMain.handle('myFeature:doSomething', async (event, arg) => {
       // Do something with Node.js APIs
       return result;
     });
   }
   ```

2. Register in main.ts:
   ```typescript
   import { setupMyFeatureHandlers } from './ipc-handlers/my-feature';

   app.whenReady().then(() => {
     setupMyFeatureHandlers();
     // ...
   });
   ```

3. Add to preload:
   ```typescript
   // electron/preload/index.ts
   const electronAPI = {
     // ...
     myFeature: {
       doSomething: (arg: string) => ipcRenderer.invoke('myFeature:doSomething', arg),
     },
   };
   ```

4. Use in React:
   ```typescript
   const result = await window.electronAPI.myFeature.doSomething('arg');
   ```

### Adding a New Theme Color

1. Add to CSS variables:
   ```css
   /* src/styles/themes.css */
   :root[data-theme='dark'] {
     --my-new-color: #123456;
   }

   :root[data-theme='light'] {
     --my-new-color: #654321;
   }
   ```

2. Use in components:
   ```css
   .my-component {
     color: var(--my-new-color);
   }
   ```

## Debugging

### Main Process

Add debug configuration to `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "launch",
  "name": "Electron: Main",
  "runtimeExecutable": "npm",
  "runtimeArgs": ["run", "electron:dev"],
  "outputCapture": "std"
}
```

### Renderer Process

1. Open DevTools in the app (`F12`)
2. Use React DevTools
3. Add breakpoints in Chrome DevTools
4. Use `console.log` (will appear in terminal too)

### Common Issues

**Monaco Editor not loading:**
- Check that assets are copied correctly
- Verify loader.config paths
- Check browser console for errors

**Terminal not working:**
- Verify node-pty is installed correctly
- Check platform-specific requirements
- Ensure shell exists and is in PATH

**IPC not working:**
- Verify handler is registered in main process
- Check preload is exposing method correctly
- Look for TypeScript errors

## Performance Optimization

### React Performance

```typescript
// Use React.memo for expensive components
const ExpensiveComponent = React.memo(({ data }) => {
  // ...
});

// Use useMemo for expensive calculations
const result = useMemo(() => expensiveCalculation(data), [data]);

// Use useCallback for stable function references
const handleClick = useCallback(() => {
  // ...
}, [dependencies]);
```

### State Updates

```typescript
// Batch state updates
set((state) => ({
  ...state,
  field1: value1,
  field2: value2,
}));

// Instead of multiple set() calls
```

### Bundle Size

```bash
# Analyze bundle
npm run build
# Check dist/ folder sizes

# Consider code splitting for large features
const LazyComponent = lazy(() => import('./LazyComponent'));
```

## Release Process

### 1. Update Version

```bash
# Update package.json version
npm version patch  # 1.0.0 -> 1.0.1
npm version minor  # 1.0.0 -> 1.1.0
npm version major  # 1.0.0 -> 2.0.0
```

### 2. Update Changelog

Add new section to `CHANGELOG.md`:

```markdown
## [1.1.0] - 2024-02-01

### Added
- New feature description

### Fixed
- Bug fix description
```

### 3. Run Tests

```bash
npm run test:run
npm run build
npm run build:electron
```

### 4. Build Installers

```bash
# Build for all platforms
npm run electron:build

# Or build for specific platform
npm run electron:build:win
npm run electron:build:mac
npm run electron:build:linux
```

### 5. Test Installers

- Install on clean system
- Test all major features
- Check for console errors
- Verify API keys work
- Test file operations

### 6. Create Git Tag

```bash
git add .
git commit -m "Release v1.1.0"
git tag v1.1.0
git push origin main --tags
```

### 7. Publish Release

- Create GitHub release
- Attach installers
- Copy changelog
- Announce release

## Troubleshooting Development Issues

### Build Errors

**Error:** "Cannot find module 'electron'"
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Error:** "react-resizable-panels" import error
```bash
# Update imports to use namespace import
import * as ResizablePanels from 'react-resizable-panels';
```

### Runtime Errors

**Error:** "Failed to fetch" in AI requests
- Check API keys are set correctly
- Verify internet connection
- Check API provider status

**Error:** Terminal won't start
- Verify node-pty is compiled correctly
- On Windows: May need to run as Administrator
- Check that default shell exists

## Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://react.dev)
- [Monaco Editor API](https://microsoft.github.io/monaco-editor/)
- [Vitest Documentation](https://vitest.dev)
- [electron-builder](https://www.electron.build)

## Getting Help

- Check existing GitHub Issues
- Read CONTRIBUTING.md
- Join Discord community
- Email: support@aicodeside.com

---

Last updated: 2024-01-10
