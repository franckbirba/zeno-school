import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination, SimplePagination, FullPagination } from '../../components/ui/Pagination';

describe('Pagination', () => {
  it('returns null when totalPages <= 1', () => {
    const { container } = render(
      <Pagination currentPage={1} totalPages={1} onPageChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders page buttons for small page count', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('calls onPageChange when clicking a page', () => {
    const handler = vi.fn();
    render(<Pagination currentPage={1} totalPages={5} onPageChange={handler} />);
    fireEvent.click(screen.getByText('3'));
    expect(handler).toHaveBeenCalledWith(3);
  });

  it('disables prev button on first page', () => {
    render(<Pagination currentPage={1} totalPages={5} onPageChange={() => {}} />);
    const buttons = screen.getAllByRole('button');
    // First button is prev
    expect(buttons[0]).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(<Pagination currentPage={5} totalPages={5} onPageChange={() => {}} />);
    const buttons = screen.getAllByRole('button');
    // Last button is next
    expect(buttons[buttons.length - 1]).toBeDisabled();
  });

  it('shows ellipsis for many pages', () => {
    render(<Pagination currentPage={5} totalPages={20} onPageChange={() => {}} />);
    const ellipses = screen.getAllByText('...');
    expect(ellipses.length).toBeGreaterThanOrEqual(1);
  });

  it('navigates to next page', () => {
    const handler = vi.fn();
    render(<Pagination currentPage={3} totalPages={10} onPageChange={handler} />);
    fireEvent.click(screen.getByTitle('Page suivante'));
    expect(handler).toHaveBeenCalledWith(4);
  });

  it('navigates to first page via page number', () => {
    const handler = vi.fn();
    render(<Pagination currentPage={5} totalPages={10} onPageChange={handler} />);
    fireEvent.click(screen.getByText('1'));
    expect(handler).toHaveBeenCalledWith(1);
  });
});

describe('SimplePagination', () => {
  it('returns null when totalPages <= 1', () => {
    const { container } = render(
      <SimplePagination currentPage={1} totalPages={1} onPageChange={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders page buttons', () => {
    render(<SimplePagination currentPage={1} totalPages={3} onPageChange={() => {}} />);
    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});

describe('FullPagination', () => {
  it('shows item count info', () => {
    render(
      <FullPagination
        currentPage={1}
        totalPages={3}
        totalItems={45}
        pageSize={15}
        onPageChange={() => {}}
      />
    );
    expect(screen.getByText(/1-15/)).toBeInTheDocument();
    expect(screen.getByText(/Showing/)).toBeInTheDocument();
  });

  it('shows "Aucun element" when totalItems is 0', () => {
    render(
      <FullPagination
        currentPage={1}
        totalPages={0}
        totalItems={0}
        pageSize={15}
        onPageChange={() => {}}
      />
    );
    expect(screen.getByText(/Aucun element/)).toBeInTheDocument();
  });

  it('renders pagination controls when multiple pages exist', () => {
    render(
      <FullPagination
        currentPage={1}
        totalPages={3}
        totalItems={45}
        pageSize={15}
        onPageChange={() => {}}
      />
    );
    // Page numbers should be rendered via nested Pagination component
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
