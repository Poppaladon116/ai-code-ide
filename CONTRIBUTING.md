# Contributing to AI Code IDE

Thank you for considering contributing to AI Code IDE! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates.

**When reporting bugs, include:**
- Clear, descriptive title
- Steps to reproduce
- Expected vs actual behavior
- Screenshots if applicable
- System information (OS, Electron version, Node version)
- Console errors (if any)

### Suggesting Enhancements

Enhancement suggestions are welcome! Please:
- Use a clear, descriptive title
- Explain the expected behavior and why it would be useful
- Provide examples of how it would work
- Note if you're willing to implement it yourself

### Pull Requests

1. **Fork the repository** and create your branch from `main`
2. **Follow the development setup** in README.md
3. **Make your changes**
   - Write clear, concise commit messages
   - Follow existing code style
   - Add tests for new features
   - Update documentation as needed
4. **Test your changes**
   - Run `npm run test:run` to ensure all tests pass
   - Test manually in the application
   - Check for console errors
5. **Submit the pull request**
   - Fill out the PR template completely
   - Link related issues
   - Request review from maintainers

## Development Guidelines

### Code Style

**TypeScript:**
- Use TypeScript for all new code
- Define proper types (avoid `any` when possible)
- Use interfaces for component props
- Document complex types with comments

**React:**
- Use functional components with hooks
- Keep components small and focused
- Extract reusable logic into custom hooks
- Use meaningful component and prop names

**Naming Conventions:**
- Components: PascalCase (`MyComponent.tsx`)
- Hooks: camelCase with 'use' prefix (`useMyHook.ts`)
- Utilities: camelCase (`myUtility.ts`)
- Constants: UPPER_SNAKE_CASE (`MAX_RETRIES`)

**File Structure:**
```
src/
├── components/        # React components
│   └── feature/      # Grouped by feature
│       ├── Component.tsx
│       ├── Component.css
│       └── Component.test.tsx
├── hooks/            # Custom hooks
├── services/         # Business logic
├── store/            # State management
└── test/             # Test utilities
```

### Testing

**Write tests for:**
- New features and bug fixes
- Components with complex logic
- Utility functions
- Store actions and state changes

**Test naming:**
```typescript
describe('ComponentName', () => {
  it('should do something specific', () => {
    // test code
  });
});
```

**Run tests:**
```bash
npm test              # Watch mode
npm run test:run      # Run once
npm run test:coverage # With coverage
```

### Commit Messages

Follow conventional commits format:

```
type(scope): subject

body (optional)

footer (optional)
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

**Examples:**
```
feat(editor): add line number toggle

fix(terminal): resolve PTY crash on Windows

docs(readme): update installation instructions

test(store): add tests for conversation management
```

### Documentation

**Update documentation when:**
- Adding new features
- Changing existing functionality
- Modifying APIs or interfaces
- Adding new configuration options

**Documentation files:**
- `README.md`: Main documentation
- `CHANGELOG.md`: Version history
- `CONTRIBUTING.md`: This file
- Code comments: Complex logic

## Project Architecture

### Main Process (Electron)
Located in `electron/main/`:
- Handles all Node.js operations
- Manages IPC communication
- Implements security features
- Controls file system, execution, terminal

### Renderer Process (React)
Located in `src/`:
- Sandboxed browser environment
- No direct Node.js access
- Communicates via IPC bridge
- Handles all UI logic

### Security

**Critical security rules:**
- Never expose Node.js APIs to renderer
- All sensitive operations in main process
- Use contextBridge for IPC
- Validate all IPC messages
- Never use eval() or Function()
- Sanitize all user input

### State Management

**Zustand store structure:**
```typescript
// Store slices
interface EditorState { /* editor state */ }
interface AIState { /* AI state */ }
interface ExecutionState { /* execution state */ }
interface UIState { /* UI state */ }

type StoreState = EditorState & AIState & ExecutionState & UIState;
```

**State update rules:**
- Use set() for updates
- Keep state flat when possible
- Use get() for reading in actions
- Persist only necessary state

## Adding New Features

### Adding a New AI Provider

1. Create provider file in `src/services/ai/providers/`
2. Implement `AIProvider` interface
3. Add to `AIService` registry
4. Update UI model selector
5. Add tests
6. Update documentation

### Adding New Language Support

1. Add executor in `electron/main/ipc-handlers/code-execution.ts`
2. Update language detection
3. Add to language selector UI
4. Test execution
5. Document in README

### Adding New Keyboard Shortcuts

1. Add to `src/hooks/useKeyboardShortcuts.ts`
2. Implement handler
3. Add to command palette
4. Document shortcut
5. Test on all platforms

## Building and Testing

### Development Build
```bash
npm run electron:dev
```

### Production Build
```bash
# All platforms
npm run electron:build

# Specific platform
npm run electron:build:win
npm run electron:build:mac
npm run electron:build:linux
```

### Testing Checklist

Before submitting PR:
- [ ] All tests pass (`npm run test:run`)
- [ ] No TypeScript errors (`npm run build`)
- [ ] No console errors in dev mode
- [ ] Tested on target platform(s)
- [ ] Documentation updated
- [ ] CHANGELOG.md updated

## Getting Help

- **Questions**: Open a GitHub Discussion
- **Bugs**: Open a GitHub Issue
- **Chat**: Join our Discord (if available)
- **Email**: support@aicodeside.com

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in commit history

Thank you for contributing to AI Code IDE! 🎉
