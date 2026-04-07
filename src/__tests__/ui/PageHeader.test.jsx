import { render, screen, fireEvent } from '@testing-library/react';
import { PageHeader, SectionHeader, SubHeader } from '../../components/ui/PageHeader';

describe('PageHeader', () => {
  it('renders title', () => {
    render(<PageHeader title="Students" />);
    expect(screen.getByText('Students')).toBeInTheDocument();
    expect(screen.getByText('Students').tagName).toBe('H1');
  });

  it('renders subtitle', () => {
    render(<PageHeader title="Students" subtitle="Manage all students" />);
    expect(screen.getByText('Manage all students')).toBeInTheDocument();
  });

  it('renders badge', () => {
    render(<PageHeader title="Students" badge="42" />);
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders actions slot', () => {
    render(<PageHeader title="Test" actions={<button>Add</button>} />);
    expect(screen.getByText('Add')).toBeInTheDocument();
  });

  it('renders back button and calls backAction', () => {
    const handler = vi.fn();
    const { container } = render(<PageHeader title="Detail" backAction={handler} />);
    const backButton = container.querySelector('button');
    fireEvent.click(backButton);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not render back button without backAction', () => {
    const { container } = render(<PageHeader title="No Back" />);
    const buttons = container.querySelectorAll('button');
    expect(buttons).toHaveLength(0);
  });
});

describe('SectionHeader', () => {
  it('renders title as h2', () => {
    render(<SectionHeader title="Section" />);
    expect(screen.getByText('Section').tagName).toBe('H2');
  });

  it('renders subtitle', () => {
    render(<SectionHeader title="Section" subtitle="Details" />);
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('renders actions', () => {
    render(<SectionHeader title="Section" actions={<button>Edit</button>} />);
    expect(screen.getByText('Edit')).toBeInTheDocument();
  });
});

describe('SubHeader', () => {
  it('renders as h3', () => {
    render(<SubHeader>Sub section</SubHeader>);
    expect(screen.getByText('Sub section').tagName).toBe('H3');
  });

  it('applies uppercase tracking styles', () => {
    render(<SubHeader>Label</SubHeader>);
    expect(screen.getByText('Label').className).toContain('uppercase');
    expect(screen.getByText('Label').className).toContain('tracking-wide');
  });
});
