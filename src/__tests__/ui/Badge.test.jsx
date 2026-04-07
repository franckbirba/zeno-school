import { render, screen } from '@testing-library/react';
import { Badge, StatusBadge } from '../../components/ui/Badge';

describe('Badge', () => {
  it('renders children text', () => {
    render(<Badge>Active</Badge>);
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies default variant classes', () => {
    render(<Badge>Tag</Badge>);
    expect(screen.getByText('Tag').className).toContain('bg-[var(--bg-surface-high)]');
  });

  it('applies success variant', () => {
    render(<Badge variant="success">OK</Badge>);
    expect(screen.getByText('OK').className).toContain('text-[var(--accent-primary)]');
  });

  it('applies warning variant', () => {
    render(<Badge variant="warning">Warn</Badge>);
    expect(screen.getByText('Warn').className).toContain('text-[var(--accent-warning)]');
  });

  it('applies error variant', () => {
    render(<Badge variant="error">Err</Badge>);
    expect(screen.getByText('Err').className).toContain('text-[var(--accent-error)]');
  });

  it('applies size classes', () => {
    const { rerender } = render(<Badge size="sm">S</Badge>);
    expect(screen.getByText('S').className).toContain('px-2');

    rerender(<Badge size="lg">L</Badge>);
    expect(screen.getByText('L').className).toContain('px-5');
  });

  it('passes className through', () => {
    render(<Badge className="extra">X</Badge>);
    expect(screen.getByText('X').className).toContain('extra');
  });
});

describe('StatusBadge', () => {
  it('maps "active" status to success variant with French label', () => {
    render(<StatusBadge status="active" />);
    expect(screen.getByText('Actif')).toBeInTheDocument();
    expect(screen.getByText('Actif').className).toContain('text-[var(--accent-primary)]');
  });

  it('maps "pending" status to warning variant', () => {
    render(<StatusBadge status="pending" />);
    expect(screen.getByText('En attente')).toBeInTheDocument();
    expect(screen.getByText('En attente').className).toContain('text-[var(--accent-warning)]');
  });

  it('maps "suspended" status to error variant', () => {
    render(<StatusBadge status="suspended" />);
    expect(screen.getByText('Suspendu')).toBeInTheDocument();
    expect(screen.getByText('Suspendu').className).toContain('text-[var(--accent-error)]');
  });

  it('maps "completed" status to info variant', () => {
    render(<StatusBadge status="completed" />);
    expect(screen.getByText('Terminé')).toBeInTheDocument();
  });

  it('falls back to default variant for unknown status', () => {
    render(<StatusBadge status="unknown-status" />);
    expect(screen.getByText('unknown-status')).toBeInTheDocument();
  });
});
