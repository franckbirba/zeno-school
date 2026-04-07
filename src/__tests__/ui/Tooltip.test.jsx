import { render, screen, fireEvent, act } from '@testing-library/react';
import { Tooltip } from '../../components/ui/Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders children', () => {
    render(<Tooltip content="Help text"><button>Hover me</button></Tooltip>);
    expect(screen.getByText('Hover me')).toBeInTheDocument();
  });

  it('does not show tooltip content initially', () => {
    render(<Tooltip content="Help text"><button>Hover me</button></Tooltip>);
    expect(screen.queryByText('Help text')).not.toBeInTheDocument();
  });

  it('shows tooltip on mouse enter after delay', () => {
    render(<Tooltip content="Help text" delay={200}><button>Hover me</button></Tooltip>);
    fireEvent.mouseEnter(screen.getByText('Hover me').parentElement);
    act(() => { vi.advanceTimersByTime(200); });
    expect(screen.getByText('Help text')).toBeInTheDocument();
  });

  it('hides tooltip on mouse leave', () => {
    render(<Tooltip content="Help text" delay={0}><button>Hover me</button></Tooltip>);
    const wrapper = screen.getByText('Hover me').parentElement;
    fireEvent.mouseEnter(wrapper);
    act(() => { vi.advanceTimersByTime(0); });
    expect(screen.getByText('Help text')).toBeInTheDocument();

    fireEvent.mouseLeave(wrapper);
    expect(screen.queryByText('Help text')).not.toBeInTheDocument();
  });

  it('does not render tooltip when content is empty', () => {
    render(<Tooltip content=""><button>Hover me</button></Tooltip>);
    const wrapper = screen.getByText('Hover me').parentElement;
    fireEvent.mouseEnter(wrapper);
    act(() => { vi.advanceTimersByTime(300); });
    // Empty content should not render the tooltip div
    expect(wrapper.querySelectorAll('.absolute')).toHaveLength(0);
  });
});
