import { render, screen } from '@testing-library/react';
import FormTimer from '../../components/forms/FormTimer';

describe('FormTimer', () => {
  it('renders without crashing', () => {
    const { container } = render(<FormTimer duration={120} onExpire={() => {}} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('displays formatted time (mm:ss)', () => {
    render(<FormTimer duration={90} onExpire={() => {}} />);
    expect(screen.getByText('01:30')).toBeInTheDocument();
  });

  it('displays 00:00 when duration is 0', () => {
    render(<FormTimer duration={0} onExpire={() => {}} />);
    expect(screen.getByText('00:00')).toBeInTheDocument();
  });

  it('displays large durations correctly', () => {
    render(<FormTimer duration={3661} onExpire={() => {}} />);
    // 3661 seconds = 61 minutes, 1 second => formatted as 61:01
    expect(screen.getByText('61:01')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(
      <FormTimer duration={60} onExpire={() => {}} className="custom-timer" />
    );
    expect(container.firstChild.className).toContain('custom-timer');
  });

  it('renders the progress bar element', () => {
    const { container } = render(<FormTimer duration={300} onExpire={() => {}} />);
    // The mini progress bar is a nested div with rounded-full class
    const progressBar = container.querySelector('.rounded-full');
    expect(progressBar).toBeInTheDocument();
  });
});
