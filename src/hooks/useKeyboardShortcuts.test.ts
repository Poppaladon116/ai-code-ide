import { describe, it, expect, vi } from 'vitest';
import { formatShortcut, getAllShortcuts } from './useKeyboardShortcuts';

describe('useKeyboardShortcuts', () => {
  describe('formatShortcut', () => {
    it('should format simple shortcut', () => {
      const shortcut = {
        key: 'k',
        ctrl: true,
        handler: vi.fn(),
      };

      const formatted = formatShortcut(shortcut);
      expect(formatted).toMatch(/Ctrl\+K|⌘\+K/);
    });

    it('should format shortcut with shift', () => {
      const shortcut = {
        key: 'f',
        ctrl: true,
        shift: true,
        handler: vi.fn(),
      };

      const formatted = formatShortcut(shortcut);
      expect(formatted).toMatch(/Ctrl\+Shift\+F|⌘\+⇧\+F/);
    });

    it('should format shortcut with alt', () => {
      const shortcut = {
        key: 'a',
        ctrl: true,
        alt: true,
        handler: vi.fn(),
      };

      const formatted = formatShortcut(shortcut);
      expect(formatted).toMatch(/Ctrl\+Alt\+A|⌘\+⌥\+A/);
    });
  });

  describe('getAllShortcuts', () => {
    it('should return all shortcut groups', () => {
      const groups = getAllShortcuts();

      expect(groups.length).toBeGreaterThan(0);
      expect(groups[0]).toHaveProperty('name');
      expect(groups[0]).toHaveProperty('shortcuts');
    });

    it('should have File shortcuts group', () => {
      const groups = getAllShortcuts();
      const fileGroup = groups.find((g) => g.name === 'File');

      expect(fileGroup).toBeDefined();
      expect(fileGroup?.shortcuts.length).toBeGreaterThan(0);
    });

    it('should have View shortcuts group', () => {
      const groups = getAllShortcuts();
      const viewGroup = groups.find((g) => g.name === 'View');

      expect(viewGroup).toBeDefined();
      expect(viewGroup?.shortcuts.length).toBeGreaterThan(0);
    });

    it('should include command palette shortcut', () => {
      const groups = getAllShortcuts();
      const viewGroup = groups.find((g) => g.name === 'View');
      const commandPaletteShortcut = viewGroup?.shortcuts.find(
        (s) => s.description === 'Command Palette'
      );

      expect(commandPaletteShortcut).toBeDefined();
      expect(commandPaletteShortcut?.key).toBe('k');
      expect(commandPaletteShortcut?.ctrl).toBe(true);
    });
  });
});
