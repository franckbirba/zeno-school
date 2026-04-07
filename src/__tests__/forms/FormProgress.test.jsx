import { render, screen } from '@testing-library/react';
import FormProgress from '../../components/forms/FormProgress';

describe('FormProgress', () => {
  it('renders without crashing', () => {
    const { container } = render(<FormProgress current={1} total={3} />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('shows page count text', () => {
    render(<FormProgress current={2} total={5} />);
    expect(screen.getByText('Page 2 / 5')).toBeInTheDocument();
  });

  it('shows percentage', () => {
    render(<FormProgress current={1} total={4} />);
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('shows 100% on last page', () => {
    render(<FormProgress current={3} total={3} />);
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('returns null when total is 1 (single page)', () => {
    const { container } = render(<FormProgress current={1} total={1} />);
    expect(container.firstChild).toBeNull();
  });

  it('applies custom className', () => {
    const { container } = render(<FormProgress current={1} total={2} className="my-class" />);
    expect(container.firstChild.className).toContain('my-class');
  });
});
