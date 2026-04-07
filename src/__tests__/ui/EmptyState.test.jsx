import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState, NoResults, LoadingPlaceholder } from '../../components/ui/EmptyState';
import { Inbox, Plus } from 'lucide-react';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No data" />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('renders description', () => {
    render(<EmptyState title="Empty" description="Nothing to show" />);
    expect(screen.getByText('Nothing to show')).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    const { container } = render(<EmptyState title="Empty" icon={Inbox} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('renders action button', () => {
    const handler = vi.fn();
    render(<EmptyState title="Empty" action={handler} actionLabel="Add item" />);
    const btn = screen.getByText('Add item');
    fireEvent.click(btn);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not render action without both action and actionLabel', () => {
    render(<EmptyState title="Empty" actionLabel="No handler" />);
    expect(screen.queryByText('No handler')).not.toBeInTheDocument();
  });
});

describe('NoResults', () => {
  it('renders generic no results message', () => {
    render(<NoResults />);
    expect(screen.getByText('Aucun resultat')).toBeInTheDocument();
  });

  it('renders query in message', () => {
    render(<NoResults query="test" />);
    expect(screen.getByText('Aucun resultat pour "test"')).toBeInTheDocument();
  });

  it('renders clear button and calls onClear', () => {
    const handler = vi.fn();
    render(<NoResults query="test" onClear={handler} />);
    fireEvent.click(screen.getByText('Effacer la recherche'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not render clear button without onClear', () => {
    render(<NoResults query="test" />);
    expect(screen.queryByText('Effacer la recherche')).not.toBeInTheDocument();
  });
});

describe('LoadingPlaceholder', () => {
  it('renders skeleton lines', () => {
    const { container } = render(<LoadingPlaceholder lines={4} />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons).toHaveLength(4);
  });

  it('defaults to 3 lines', () => {
    const { container } = render(<LoadingPlaceholder />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons).toHaveLength(3);
  });

  it('decreases width for subsequent lines', () => {
    const { container } = render(<LoadingPlaceholder lines={3} />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    const width0 = skeletons[0].style.width;
    const width2 = skeletons[2].style.width;
    expect(parseInt(width0)).toBeGreaterThan(parseInt(width2));
  });
});
