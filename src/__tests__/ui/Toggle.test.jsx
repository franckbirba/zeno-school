import { render, screen, fireEvent } from '@testing-library/react';
import { Toggle, ToggleGroup } from '../../components/ui/Toggle';

describe('Toggle', () => {
  it('renders a switch with role="switch"', () => {
    render(<Toggle onChange={() => {}} />);
    expect(screen.getByRole('switch')).toBeInTheDocument();
  });

  it('reflects checked state via aria-checked', () => {
    const { rerender } = render(<Toggle checked={false} onChange={() => {}} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'false');

    rerender(<Toggle checked={true} onChange={() => {}} />);
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true');
  });

  it('calls onChange with toggled value on click', () => {
    const handler = vi.fn();
    render(<Toggle checked={false} onChange={handler} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(handler).toHaveBeenCalledWith(true);
  });

  it('renders label text', () => {
    render(<Toggle label="Dark mode" onChange={() => {}} />);
    expect(screen.getByText('Dark mode')).toBeInTheDocument();
  });

  it('does not fire onChange when disabled', () => {
    const handler = vi.fn();
    render(<Toggle disabled onChange={handler} />);
    fireEvent.click(screen.getByRole('switch'));
    expect(handler).not.toHaveBeenCalled();
  });

  it('applies disabled attribute', () => {
    render(<Toggle disabled onChange={() => {}} />);
    expect(screen.getByRole('switch')).toBeDisabled();
  });
});

describe('ToggleGroup', () => {
  const options = [
    { value: 'a', label: 'Option A' },
    { value: 'b', label: 'Option B' },
    { value: 'c', label: 'Option C', disabled: true },
  ];

  it('renders all options', () => {
    render(<ToggleGroup options={options} values={{}} onChange={() => {}} />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
    expect(screen.getByText('Option B')).toBeInTheDocument();
    expect(screen.getByText('Option C')).toBeInTheDocument();
  });

  it('renders group label', () => {
    render(<ToggleGroup options={options} values={{}} onChange={() => {}} label="Settings" />);
    expect(screen.getByText('// Settings')).toBeInTheDocument();
  });

  it('calls onChange with updated values', () => {
    const handler = vi.fn();
    render(<ToggleGroup options={options} values={{ a: false, b: true }} onChange={handler} />);
    // Click the first toggle (Option A)
    const switches = screen.getAllByRole('switch');
    fireEvent.click(switches[0]);
    expect(handler).toHaveBeenCalledWith({ a: true, b: true });
  });
});
