import { render, screen, fireEvent } from '@testing-library/react';
import FormResults from '../../components/forms/FormResults';

describe('FormResults', () => {
  it('renders without crashing', () => {
    const { container } = render(<FormResults />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('displays the score percentage', () => {
    render(<FormResults score={75} />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('shows "Reussi !" when score >= passingScore', () => {
    render(<FormResults score={80} passingScore={50} />);
    expect(screen.getByText('Reussi !')).toBeInTheDocument();
  });

  it('shows "Non reussi" when score < passingScore', () => {
    render(<FormResults score={30} passingScore={50} />);
    expect(screen.getByText('Non reussi')).toBeInTheDocument();
  });

  it('displays the passing score requirement', () => {
    render(<FormResults score={60} passingScore={70} />);
    expect(screen.getByText('Score minimum requis : 70%')).toBeInTheDocument();
  });

  it('displays breakdown stats when total > 0', () => {
    render(
      <FormResults
        score={66}
        breakdown={{ correct: 2, incorrect: 1, total: 3 }}
      />
    );
    expect(screen.getByText('Questions totales')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Correctes')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('Incorrectes')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('does not show breakdown stats when total is 0', () => {
    render(<FormResults score={50} breakdown={{ correct: 0, incorrect: 0, total: 0 }} />);
    expect(screen.queryByText('Questions totales')).not.toBeInTheDocument();
  });

  it('renders section breakdown when bySection is provided', () => {
    render(
      <FormResults
        score={80}
        breakdown={{
          correct: 4,
          incorrect: 1,
          total: 5,
          bySection: [
            { label: 'Logique', correct: 3, total: 3 },
            { label: 'Culture', correct: 1, total: 2 },
          ],
        }}
      />
    );
    expect(screen.getByText('Detail par section')).toBeInTheDocument();
    expect(screen.getByText('Logique')).toBeInTheDocument();
    expect(screen.getByText('Culture')).toBeInTheDocument();
    expect(screen.getByText('3/3')).toBeInTheDocument();
    expect(screen.getByText('1/2')).toBeInTheDocument();
  });

  it('renders Recommencer button when onRetry is provided', () => {
    const handleRetry = vi.fn();
    render(<FormResults score={40} onRetry={handleRetry} />);
    const retryBtn = screen.getByText('Recommencer');
    expect(retryBtn).toBeInTheDocument();
    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });

  it('renders Fermer button when onClose is provided', () => {
    const handleClose = vi.fn();
    render(<FormResults score={80} onClose={handleClose} />);
    const closeBtn = screen.getByText('Fermer');
    expect(closeBtn).toBeInTheDocument();
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it('does not render Recommencer when onRetry is not provided', () => {
    render(<FormResults score={50} />);
    expect(screen.queryByText('Recommencer')).not.toBeInTheDocument();
  });

  it('does not render Fermer when onClose is not provided', () => {
    render(<FormResults score={50} />);
    expect(screen.queryByText('Fermer')).not.toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<FormResults score={50} className="my-custom" />);
    expect(container.firstChild.className).toContain('my-custom');
  });

  it('uses custom title (rendered as quiz title context)', () => {
    render(<FormResults score={50} title="Mon Quiz" />);
    // The title prop doesn't render visually in current implementation
    // but the component accepts it without crashing
    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
