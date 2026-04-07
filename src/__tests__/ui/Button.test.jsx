import { render, screen, fireEvent } from '@testing-library/react';
import { Button, IconButton } from '../../components/ui/Button';
import { Plus, Trash2 } from 'lucide-react';

describe('Button', () => {
  it('renders children text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });

  it('defaults to type="button"', () => {
    render(<Button>OK</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  it('fires onClick handler', () => {
    const handler = vi.fn();
    render(<Button onClick={handler}>Go</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('applies variant classes', () => {
    const { rerender } = render(<Button variant="danger">Del</Button>);
    expect(screen.getByRole('button').className).toContain('accent-error');

    rerender(<Button variant="ghost">Ghost</Button>);
    expect(screen.getByRole('button').className).toContain('text-secondary');
  });

  it('applies size classes', () => {
    render(<Button size="sm">Small</Button>);
    expect(screen.getByRole('button').className).toContain('px-4');
  });

  it('renders icon on the left by default', () => {
    render(<Button icon={Plus}>Add</Button>);
    const button = screen.getByRole('button');
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  it('renders icon on the right when iconPosition="right"', () => {
    render(<Button icon={Plus} iconPosition="right">Add</Button>);
    const button = screen.getByRole('button');
    // SVG should come after text
    const children = [...button.childNodes];
    expect(children[children.length - 1].tagName).toBe('svg');
  });

  it('shows spinner when loading', () => {
    render(<Button loading>Saving</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(button.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    const handler = vi.fn();
    render(<Button disabled onClick={handler}>Nope</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(handler).not.toHaveBeenCalled();
  });

  it('passes className through', () => {
    render(<Button className="my-custom">Test</Button>);
    expect(screen.getByRole('button').className).toContain('my-custom');
  });
});

describe('IconButton', () => {
  it('renders an icon-only button', () => {
    render(<IconButton icon={Trash2} />);
    const button = screen.getByRole('button');
    expect(button.querySelector('svg')).toBeInTheDocument();
  });

  it('applies variant and size classes', () => {
    render(<IconButton icon={Plus} variant="danger" size="lg" />);
    const button = screen.getByRole('button');
    expect(button.className).toContain('accent-error');
    expect(button.className).toContain('p-2');
  });

  it('passes extra props through', () => {
    const handler = vi.fn();
    render(<IconButton icon={Plus} onClick={handler} />);
    fireEvent.click(screen.getByRole('button'));
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
