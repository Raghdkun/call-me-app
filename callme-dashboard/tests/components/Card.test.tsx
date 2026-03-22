import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';

describe('Card', () => {
  it('renders card with all sub-components', () => {
    render(
      <Card data-testid="card">
        <CardHeader>
          <CardTitle>Test Title</CardTitle>
          <CardDescription>Test Description</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Card content here</p>
        </CardContent>
        <CardFooter>
          <button>Action</button>
        </CardFooter>
      </Card>
    );

    expect(screen.getByTestId('card')).toBeInTheDocument();
    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
    expect(screen.getByText('Card content here')).toBeInTheDocument();
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('applies custom className to Card', () => {
    render(
      <Card className="my-custom" data-testid="card">
        <CardContent>Content</CardContent>
      </Card>
    );
    expect(screen.getByTestId('card')).toHaveClass('my-custom');
  });

  it('renders card with base styling classes', () => {
    render(
      <Card data-testid="card">
        <CardContent>Content</CardContent>
      </Card>
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('rounded-xl', 'border', 'shadow');
  });

  it('renders CardTitle with font-semibold', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle data-testid="title">Title</CardTitle>
        </CardHeader>
      </Card>
    );
    expect(screen.getByTestId('title')).toHaveClass('font-semibold');
  });

  it('renders CardDescription with muted text', () => {
    render(
      <Card>
        <CardHeader>
          <CardDescription data-testid="desc">Description</CardDescription>
        </CardHeader>
      </Card>
    );
    expect(screen.getByTestId('desc')).toHaveClass('text-muted-foreground');
  });
});
