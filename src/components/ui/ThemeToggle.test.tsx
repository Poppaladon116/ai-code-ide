import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ThemeToggle from './ThemeToggle';
import { useStore } from '../../store';

describe('ThemeToggle', () => {
  beforeEach(() => {
    // Reset store before each test
    useStore.setState({ theme: 'dark' });
  });

  it('should render theme toggle button', () => {
    render(<ThemeToggle />);
    const button = screen.getByRole('button', { name: /toggle theme/i });
    expect(button).toBeInTheDocument();
  });

  it('should show correct icon for dark theme', () => {
    useStore.setState({ theme: 'dark' });
    render(<ThemeToggle />);

    expect(screen.getByText('Light')).toBeInTheDocument();
  });

  it('should show correct icon for light theme', () => {
    useStore.setState({ theme: 'light' });
    render(<ThemeToggle />);

    expect(screen.getByText('Dark')).toBeInTheDocument();
  });

  it('should toggle theme when clicked', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: /toggle theme/i });
    const initialTheme = useStore.getState().theme;

    await user.click(button);

    const newTheme = useStore.getState().theme;
    expect(newTheme).toBe(initialTheme === 'dark' ? 'light' : 'dark');
  });

  it('should have correct title attribute', () => {
    useStore.setState({ theme: 'dark' });
    render(<ThemeToggle />);

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('title', 'Switch to light mode');
  });
});
