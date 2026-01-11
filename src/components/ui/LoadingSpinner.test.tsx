import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import LoadingSpinner from './LoadingSpinner';

describe('LoadingSpinner', () => {
  it('should render loading spinner', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('.loading-spinner')).toBeInTheDocument();
  });

  it('should render with medium size by default', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('.spinner-medium')).toBeInTheDocument();
  });

  it('should render with small size', () => {
    const { container } = render(<LoadingSpinner size="small" />);
    expect(container.querySelector('.spinner-small')).toBeInTheDocument();
  });

  it('should render with large size', () => {
    const { container } = render(<LoadingSpinner size="large" />);
    expect(container.querySelector('.spinner-large')).toBeInTheDocument();
  });

  it('should display message when provided', () => {
    render(<LoadingSpinner message="Loading files..." />);
    expect(screen.getByText('Loading files...')).toBeInTheDocument();
  });

  it('should not display message when not provided', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.querySelector('.loading-message')).not.toBeInTheDocument();
  });

  it('should render as fullscreen overlay when fullScreen is true', () => {
    const { container } = render(<LoadingSpinner fullScreen={true} />);
    expect(container.querySelector('.loading-overlay')).toBeInTheDocument();
  });

  it('should not render overlay when fullScreen is false', () => {
    const { container } = render(<LoadingSpinner fullScreen={false} />);
    expect(container.querySelector('.loading-overlay')).not.toBeInTheDocument();
  });

  it('should render three spinner circles', () => {
    const { container } = render(<LoadingSpinner />);
    const circles = container.querySelectorAll('.spinner-circle');
    expect(circles).toHaveLength(3);
  });
});
