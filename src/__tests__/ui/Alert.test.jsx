import { render, screen, fireEvent, act } from '@testing-library/react';
import { Alert, Toast, useToast } from '../../components/ui/Alert';

describe('Alert', () => {
  it('renders children content', () => {
    render(<Alert>Something happened</Alert>);
    expect(screen.getByText('Something happened')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(<Alert title="Warning">Details here</Alert>);
    expect(screen.getByText('Warning')).toBeInTheDocument();
    expect(screen.getByText('Details here')).toBeInTheDocument();
  });

  it('shows Lucide icons per variant', () => {
    const { rerender, container } = render(<Alert variant="success">ok</Alert>);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert variant="warning">warn</Alert>);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert variant="error">err</Alert>);
    expect(container.querySelector('svg')).toBeInTheDocument();

    rerender(<Alert variant="info">info</Alert>);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('shows dismiss button when dismissible', () => {
    const onDismiss = vi.fn();
    const { container } = render(<Alert dismissible onDismiss={onDismiss}>Message</Alert>);
    const dismissBtn = container.querySelector('button');
    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('does not show dismiss button when not dismissible', () => {
    const { container } = render(<Alert>Message</Alert>);
    expect(container.querySelector('button')).not.toBeInTheDocument();
  });

  it('passes className through', () => {
    const { container } = render(<Alert className="custom">Test</Alert>);
    expect(container.firstChild.className).toContain('custom');
  });
});

describe('Toast', () => {
  it('returns null when not visible', () => {
    const { container } = render(
      <Toast message="Hello" isVisible={false} onClose={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders message when visible', () => {
    render(<Toast message="Saved!" isVisible={true} onClose={() => {}} />);
    expect(screen.getByText(/Saved!/)).toBeInTheDocument();
  });

  it('auto-closes after duration', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<Toast message="Auto" isVisible={true} onClose={onClose} duration={2000} />);

    act(() => { vi.advanceTimersByTime(2000); });
    expect(onClose).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it('applies position classes', () => {
    const { container } = render(
      <Toast message="Test" isVisible={true} onClose={() => {}} position="top-left" />
    );
    expect(container.firstChild.className).toContain('top-4');
    expect(container.firstChild.className).toContain('left-4');
  });
});

describe('useToast', () => {
  function TestComponent() {
    const { toast, showToast, hideToast, toastProps } = useToast();
    return (
      <div>
        <button onClick={() => showToast('Hello', 'success')}>Show</button>
        <button onClick={hideToast}>Hide</button>
        <span data-testid="visible">{String(toast.isVisible)}</span>
        <span data-testid="message">{toast.message}</span>
        <span data-testid="variant">{toast.variant}</span>
      </div>
    );
  }

  it('starts with invisible toast', () => {
    render(<TestComponent />);
    expect(screen.getByTestId('visible').textContent).toBe('false');
  });

  it('showToast sets message and variant', () => {
    render(<TestComponent />);
    fireEvent.click(screen.getByText('Show'));
    expect(screen.getByTestId('visible').textContent).toBe('true');
    expect(screen.getByTestId('message').textContent).toBe('Hello');
    expect(screen.getByTestId('variant').textContent).toBe('success');
  });

  it('hideToast hides the toast', () => {
    render(<TestComponent />);
    fireEvent.click(screen.getByText('Show'));
    fireEvent.click(screen.getByText('Hide'));
    expect(screen.getByTestId('visible').textContent).toBe('false');
  });
});
