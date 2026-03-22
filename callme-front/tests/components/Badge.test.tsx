import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Badge } from '@/components/ui/Badge';

describe('Badge', () => {
  it('renders children text', () => {
    render(<Badge>Sale</Badge>);
    expect(screen.getByText('Sale')).toBeInTheDocument();
  });

  it('applies default variant classes', () => {
    render(<Badge>Default</Badge>);
    const badge = screen.getByText('Default');
    expect(badge).toHaveClass('bg-primary/10', 'text-primary');
  });

  it('applies error variant classes', () => {
    render(<Badge variant="error">-20%</Badge>);
    const badge = screen.getByText('-20%');
    expect(badge).toHaveClass('bg-error/10', 'text-error');
  });

  it('applies success variant classes', () => {
    render(<Badge variant="success">New</Badge>);
    const badge = screen.getByText('New');
    expect(badge).toHaveClass('bg-success/10', 'text-success');
  });

  it('applies custom className', () => {
    render(<Badge className="my-custom-class">Custom</Badge>);
    expect(screen.getByText('Custom')).toHaveClass('my-custom-class');
  });
});
