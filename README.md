# AI Code IDE

A powerful desktop IDE application with multi-provider AI integration, code execution, and live preview capabilities.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Electron](https://img.shields.io/badge/electron-28+-blue.svg)
![React](https://img.shields.io/badge/react-18+-blue.svg)

## Features

### 🤖 AI Integration
- **Multi-Provider Support**: Seamlessly switch between Claude and OpenAI
- **Streaming Responses**: Real-time AI responses with syntax highlighting
- **Conversation Management**: Save and manage multiple AI conversations
- **Secure API Key Storage**: OS-level encryption for API keys

### 📝 Code Editor
- **Monaco Editor**: Full-featured editor powered by VS Code
- **Multi-File Support**: Work with multiple files simultaneously
- **Syntax Highlighting**: Support for 50+ programming languages
- **Auto-Save**: Never lose your work with file watching
- **File Watching**: External changes automatically reflected

### ▶️ Code Execution
- **Multi-Language Support**: Python, Node.js, and shell scripts
- **Real-Time Output**: See stdout and stderr as your code runs
- **Execution History**: Track all your code executions
- **Safety Features**: 30-second timeout protection

### 💻 Integrated Terminal
- **Full PTY Support**: Real terminal with shell access
- **Multi-Terminal**: Create and manage multiple terminal instances
- **Customizable**: Choose your preferred shell (bash, zsh, PowerShell, cmd)

### 👁️ Live Preview
- **HTML/CSS/JS Preview**: Instant preview for web development
- **Markdown Rendering**: Beautiful GitHub-style markdown preview
- **Console Capture**: See console.log output from your previews
- **Auto-Refresh**: Updates automatically when files change

### 🎨 User Interface
- **Theme System**: Beautiful light and dark themes
- **Command Palette (Ctrl+K)**: Quick access to all commands
- **Keyboard Shortcuts**: Comprehensive keyboard navigation
- **Resizable Panels**: Customize your workspace layout
- **Error Boundaries**: Graceful error handling and recovery

## Installation

### Prerequisites
- Node.js 18+ and npm
- Python 3.x (for Python code execution)
- Git (optional, for version control)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-code-ide.git
   cd ai-code-ide
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run in development mode**
   ```bash
   npm run electron:dev
   ```

### Building Installers

**Windows:**
```bash
npm run electron:build:win
```

**macOS:**
```bash
npm run electron:build:mac
```

**Linux:**
```bash
npm run electron:build:linux
```

**All platforms:**
```bash
npm run electron:build
```

Installers will be created in the `release/` directory.

## Usage

### Getting Started

1. **Set up API Keys**
   - Click Settings in the menu bar
   - Enter your Claude API key (from anthropic.com)
   - Enter your OpenAI API key (from openai.com)
   - Keys are securely stored using OS-level encryption

2. **Open a File**
   - Click "Open File" or press `Ctrl+O`
   - Select a file from your system
   - Start coding!

3. **Chat with AI**
   - Click the "🤖 AI Chat" tab on the right
   - Select your preferred AI provider and model
   - Ask questions or request code assistance

4. **Run Your Code**
   - Click the "Terminal" tab at the bottom
   - Use the execution panel or terminal
   - See output in real-time

5. **Preview Your Work**
   - Open an HTML or Markdown file
   - Click the "👁️ Preview" tab on the right
   - See your work rendered instantly

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open Command Palette |
| `Ctrl+O` | Open File |
| `Ctrl+S` | Save File |
| `Ctrl+/` | Show All Keyboard Shortcuts |
| `Ctrl+Shift+F` | Search in Files |
| `Ctrl+` | Toggle Terminal |

*Press `Ctrl+/` in the app to see all shortcuts*

### Command Palette

Press `Ctrl+K` to open the command palette and quickly access:
- File operations
- Theme switching
- AI conversation management
- Terminal operations
- And more!

## Architecture

### Tech Stack

- **Electron 28+** - Desktop application framework
- **React 18+** - UI framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tooling
- **Monaco Editor** - VS Code's editor
- **Zustand** - State management
- **xterm.js + node-pty** - Terminal emulation
- **Vitest** - Testing framework

### Security

- **Sandboxed Renderer**: Browser process runs in strict sandbox mode
- **Context Isolation**: Renderer has no direct access to Node.js
- **IPC Bridge**: All sensitive operations happen in main process
- **Secure Storage**: API keys encrypted with OS-level encryption (Keychain/DPAPI/Keyring)
- **No eval()**: No dynamic code execution in renderer

### Project Structure

```
ai-code-ide/
├── electron/               # Electron main process
│   ├── main/              # Main process code
│   │   ├── index.ts       # Entry point
│   │   ├── ipc-handlers/  # IPC communication
│   │   └── security/      # Security configuration
│   └── preload/           # Preload script (IPC bridge)
├── src/                   # React application
│   ├── components/        # React components
│   │   ├── ai/           # AI chat components
│   │   ├── editor/       # Code editor components
│   │   ├── terminal/     # Terminal components
│   │   ├── preview/      # Preview components
│   │   └── ui/           # UI components
│   ├── hooks/            # Custom React hooks
│   ├── services/         # Business logic
│   ├── store/            # Zustand store
│   └── test/             # Test files
├── build/                # Build resources (icons, etc.)
└── release/              # Built installers
```

## Testing

### Run Tests

```bash
# Run tests in watch mode
npm test

# Run tests once
npm run test:run

# Run tests with UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Test Coverage

- ✅ Zustand store (19 tests)
- ✅ Custom hooks (7 tests)
- ✅ React components (22 tests)
- ✅ Total: 48 tests passing

## Configuration

### Environment Variables

Create a `.env` file in the root directory (optional):

```env
# Development settings
VITE_DEV_SERVER_PORT=5173
NODE_ENV=development

# API endpoints (if using custom endpoints)
VITE_CLAUDE_API_URL=https://api.anthropic.com
VITE_OPENAI_API_URL=https://api.openai.com
```

### Customization

**Monaco Editor Theme:**
Edit `src/components/editor/CodeEditor.tsx` to customize the editor theme.

**Terminal Shell:**
Default shell is auto-detected. Override in `electron/main/ipc-handlers/terminal.ts`.

**AI Providers:**
Add new providers by implementing the `AIProvider` interface in `src/services/ai/`.

## Troubleshooting

### Monaco Editor Not Loading

**Problem:** Editor shows blank or loading forever

**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run build:electron
```

### Terminal Not Working

**Problem:** Terminal shows errors or doesn't start

**Solution:**
- Ensure your shell is installed and in PATH
- Windows: Try running as Administrator
- macOS/Linux: Check terminal permissions

### API Keys Not Saving

**Problem:** API keys don't persist between sessions

**Solution:**
- Check that Electron safeStorage is available on your platform
- Try running the app from a signed installer (not development mode)

### Build Errors

**Problem:** electron-builder fails

**Solution:**
```bash
# Install build dependencies
npm install --save-dev electron-builder

# Windows: Install Windows Build Tools
npm install --global windows-build-tools

# macOS: Install Xcode Command Line Tools
xcode-select --install

# Linux: Install required packages
sudo apt-get install -y build-essential
```

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Write tests for new features
- Follow existing code style
- Update documentation as needed
- Ensure all tests pass before submitting

## Roadmap

### Future Features

- [ ] Git integration (status, commit, push)
- [ ] Project templates (React, Python, etc.)
- [ ] Search across files (Ctrl+Shift+F)
- [ ] Context menus (right-click)
- [ ] Collaborative editing
- [ ] Plugin system
- [ ] Cloud sync
- [ ] More AI providers (Gemini, Mistral, etc.)

## License

MIT License - see [LICENSE](LICENSE) file for details

## Acknowledgments

- **Monaco Editor** - Code editor component
- **Electron** - Desktop application framework
- **Anthropic** - Claude AI API
- **OpenAI** - GPT AI API
- **xterm.js** - Terminal emulator
- All other open-source libraries used in this project

## Support

- 📧 Email: support@aicodeside.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/ai-code-ide/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/ai-code-ide/discussions)

## Screenshots

*Add screenshots of your application here*

## Changelog

### Version 1.0.0 (2024-01-10)

- ✨ Initial release
- 🤖 Multi-provider AI integration (Claude, OpenAI)
- 📝 Monaco code editor with multi-file support
- ▶️ Multi-language code execution
- 💻 Integrated terminal with PTY
- 👁️ Live preview for HTML/Markdown
- 🎨 Light and dark themes
- ⌨️ Command palette and keyboard shortcuts
- 🔒 Secure API key storage
- ✅ Comprehensive test coverage (48 tests)

---

Built with ❤️ using Electron and React
