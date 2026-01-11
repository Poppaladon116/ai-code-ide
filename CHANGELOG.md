# Changelog

All notable changes to AI Code IDE will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-10

### Added

#### Phase 1-2: Foundation & File System
- Initial project setup with Electron + React + TypeScript
- Monaco Editor integration with offline support
- Multi-file tab system with unsaved changes indicator
- File system operations (open, save, watch)
- Zustand state management with localStorage persistence
- Resizable panel layout using react-resizable-panels

#### Phase 3: AI Integration
- Multi-provider AI support (Claude and OpenAI)
- Streaming AI responses with real-time display
- Syntax highlighting in AI responses
- Secure API key storage using Electron safeStorage
- AI conversation history management
- Model selection for different AI providers

#### Phase 4: Code Execution
- Multi-language code execution (Python, Node.js, Shell)
- Real-time stdout/stderr streaming
- Execution timeout protection (30 seconds)
- Temp file management with auto-cleanup
- Execution history tracking
- Command availability checking

#### Phase 5: Terminal Integration
- Full PTY terminal with xterm.js
- Multi-terminal instance support
- Auto-detected default shell per platform
- Terminal fit addon for responsive sizing
- Web links addon for clickable URLs
- Terminal tabs management

#### Phase 6: Live Preview
- HTML/CSS/JavaScript live preview in sandboxed iframe
- Markdown rendering with syntax highlighting
- Console.log capture via postMessage
- Auto-detection of file type for preview
- Hot reload on file changes
- Preview panel with tabs (AI Chat / Preview)

#### Phase 7: Polish & Features
- Complete theme system (light/dark mode)
- CSS variables for consistent theming
- Theme toggle button with smooth transitions
- Command palette (Ctrl+K) with fuzzy search
- Keyboard shortcuts system with platform awareness
- Keyboard shortcuts viewer (Ctrl+/)
- Error boundary for graceful error handling
- Loading spinner component
- Professional UI polish across all components

#### Phase 8: Testing & Packaging
- Vitest testing framework setup
- 48 unit and component tests
- Test coverage for store, hooks, and components
- electron-builder configuration
- Build scripts for Windows/Mac/Linux
- Application icons setup
- Comprehensive README documentation
- MIT license
- Changelog

### Security
- Sandboxed renderer process (contextIsolation + no nodeIntegration)
- All sensitive operations in main process only
- OS-level API key encryption
- IPC security with contextBridge
- No eval() or dynamic code execution
- Child process execution with timeouts

### Performance
- Debounced file saves (500ms)
- Virtual scrolling considerations
- Optimized Monaco rendering
- Efficient state management with Zustand

### Developer Experience
- TypeScript throughout for type safety
- Vite for fast development builds
- Hot module replacement in development
- Comprehensive error messages
- Clear project structure

## [Unreleased]

### Planned Features
- Search across files (Ctrl+Shift+F)
- Context menus (right-click)
- Git integration (status, commit, push)
- Project templates (React, Python, etc.)
- Plugin system
- Cloud synchronization
- Collaborative editing
- Additional AI providers (Gemini, Mistral)

## Version History

- **1.0.0** - Initial release with full feature set

---

For more details, see the [full documentation](README.md).
