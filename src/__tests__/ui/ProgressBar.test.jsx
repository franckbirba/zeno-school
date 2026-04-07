import { render, screen } from '@testing-library/react';
import { ProgressBar, CircularProgress } from '../../components/ui/ProgressBar';

describe('ProgressBar', () => {
  it('renders with correct width percentage', () => {
    const { container } = render(<ProgressBar value={50} max={100} />);
    const bar = container.querySelector('[style]');
    expect(bar.style.width).toBe('50%');
  });

  it('clamps value between 0 and 100%', () => {
    const { container: c1 } = render(<ProgressBar value={150} max={100} />);
    expect(c1.querySelector('[style]').style.width).toBe('100%');

    const { container: c2 } = render(<ProgressBar value={-10} max={100} />);
    expect(c2.querySelector('[style]').style.width).toBe('0%');
  });

  it('shows label when showLabel is true', () => {
    render(<ProgressBar value={75} showLabel label="Progress" />);
    expect(screen.getByText('Progress')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('does not show label by default', () => {
    render(<ProgressBar value={50} label="Hidden" />);
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  });

  it('applies size classes', () => {
    const { container } = render(<ProgressBar value={50} size="lg" />);
    expect(container.querySelector('.h-3')).toBeInTheDocument();
  });

  it('uses auto color based on percentage', () => {
    const { container: c1 } = render(<ProgressBar value={90} color="auto" />);
    expect(c1.querySelector('[style]').className).toContain('accent-primary');

    const { container: c2 } = render(<ProgressBar value={60} color="auto" />);
    expect(c2.querySelector('[style]').className).toContain('accent-warning');

    const { container: c3 } = render(<ProgressBar value={30} color="auto" />);
    expect(c3.querySelector('[style]').className).toContain('accent-error');
  });
});

describe('CircularProgress', () => {
  it('renders SVG', () => {
    const { container } = render(<CircularProgress value={50} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('shows percentage value by default', () => {
    render(<CircularProgress value={75} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('hides value when showValue is false', () => {
    render(<CircularProgress value={75} showValue={false} />);
    expect(screen.queryByText('75%')).not.toBeInTheDocument();
  });

  it('clamps percentage', () => {
    render(<CircularProgress value={200} max={100} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });
});
