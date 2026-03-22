import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StarRating } from '@/components/ui/StarRating';

// Mock lucide-react Star icon
vi.mock('lucide-react', () => ({
  Star: (props: React.SVGAttributes<SVGElement>) => (
    <svg data-testid="star-icon" {...props} />
  ),
}));

describe('StarRating', () => {
  it('renders correct number of stars', () => {
    render(<StarRating rating={3} />);
    const stars = screen.getAllByTestId('star-icon');
    // 5 default max stars
    expect(stars.length).toBeGreaterThanOrEqual(5);
  });

  it('renders custom max rating', () => {
    render(<StarRating rating={3} maxRating={10} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(10);
  });

  it('shows rating value when showValue is true', () => {
    render(<StarRating rating={4.5} showValue />);
    expect(screen.getByText('4.5')).toBeDefined();
  });

  it('does not show value when showValue is false', () => {
    render(<StarRating rating={4.5} />);
    expect(screen.queryByText('4.5')).toBeNull();
  });

  it('disables buttons when not interactive', () => {
    render(<StarRating rating={3} />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => {
      expect(btn).toBeDisabled();
    });
  });

  it('enables buttons when interactive', () => {
    render(<StarRating rating={3} interactive onChange={() => {}} />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => {
      expect(btn).not.toBeDisabled();
    });
  });

  it('calls onChange when interactive star is clicked', () => {
    const handleChange = vi.fn();
    render(<StarRating rating={2} interactive onChange={handleChange} />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[3]); // Click 4th star
    expect(handleChange).toHaveBeenCalledWith(4);
  });

  it('applies custom className', () => {
    const { container } = render(
      <StarRating rating={3} className="custom-class" />
    );
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('formats rating to 1 decimal place in display', () => {
    render(<StarRating rating={3.333} showValue />);
    expect(screen.getByText('3.3')).toBeDefined();
  });
});
