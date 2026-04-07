import { render, screen } from '@testing-library/react';
import { Text, Heading, Label, Caption, Small, TextLink, Code, Strong } from '../../components/ui/Typography';

describe('Text', () => {
  it('renders body variant as <p> by default', () => {
    render(<Text>Hello</Text>);
    expect(screen.getByText('Hello').tagName).toBe('P');
  });

  it('renders h1 variant as <h1>', () => {
    render(<Text variant="h1">Title</Text>);
    expect(screen.getByText('Title').tagName).toBe('H1');
  });

  it('renders h2 variant as <h2>', () => {
    render(<Text variant="h2">Subtitle</Text>);
    expect(screen.getByText('Subtitle').tagName).toBe('H2');
  });

  it('renders code variant as <code>', () => {
    render(<Text variant="code">const x = 1</Text>);
    const el = screen.getByText('const x = 1');
    expect(el.tagName).toBe('CODE');
    expect(el.className).toContain('font-mono');
  });

  it('uses as prop to override element', () => {
    render(<Text variant="body" as="span">Span text</Text>);
    expect(screen.getByText('Span text').tagName).toBe('SPAN');
  });

  it('applies muted modifier', () => {
    render(<Text muted>Muted text</Text>);
    expect(screen.getByText('Muted text').className).toContain('text-muted');
  });

  it('passes className through', () => {
    render(<Text className="extra">Test</Text>);
    expect(screen.getByText('Test').className).toContain('extra');
  });
});

describe('Heading', () => {
  it('renders as h2 by default', () => {
    render(<Heading>Section</Heading>);
    expect(screen.getByText('Section').tagName).toBe('H2');
  });

  it('renders as h1 when level=1', () => {
    render(<Heading level={1}>Page Title</Heading>);
    expect(screen.getByText('Page Title').tagName).toBe('H1');
  });

  it('renders as h3 when level=3', () => {
    render(<Heading level={3}>Sub</Heading>);
    expect(screen.getByText('Sub').tagName).toBe('H3');
  });
});

describe('Label', () => {
  it('renders as <label>', () => {
    render(<Label>Field name</Label>);
    expect(screen.getByText('Field name').closest('label')).toBeInTheDocument();
  });

  it('shows required asterisk', () => {
    render(<Label required>Email</Label>);
    expect(screen.getByText('*')).toBeInTheDocument();
  });
});

describe('Caption', () => {
  it('renders caption text', () => {
    render(<Caption>Updated 2 hours ago</Caption>);
    expect(screen.getByText('Updated 2 hours ago')).toBeInTheDocument();
  });
});

describe('Small', () => {
  it('renders small text', () => {
    render(<Small>Fine print</Small>);
    expect(screen.getByText('Fine print')).toBeInTheDocument();
  });

  it('applies muted when requested', () => {
    render(<Small muted>Muted fine print</Small>);
    expect(screen.getByText('Muted fine print').className).toContain('text-muted');
  });
});

describe('TextLink', () => {
  it('renders a link', () => {
    render(<TextLink href="/page">Go</TextLink>);
    const link = screen.getByText('Go');
    expect(link.tagName).toBe('A');
    expect(link).toHaveAttribute('href', '/page');
  });

  it('opens external links in new tab', () => {
    render(<TextLink href="https://example.com" external>External</TextLink>);
    const link = screen.getByText('External');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('does not add target for internal links', () => {
    render(<TextLink href="/internal">Internal</TextLink>);
    expect(screen.getByText('Internal')).not.toHaveAttribute('target');
  });
});

describe('Code', () => {
  it('renders as <code>', () => {
    render(<Code>npm install</Code>);
    expect(screen.getByText('npm install').tagName).toBe('CODE');
  });
});

describe('Strong', () => {
  it('renders bold text', () => {
    render(<Strong>Important</Strong>);
    const el = screen.getByText('Important');
    expect(el.tagName).toBe('SPAN');
    expect(el.className).toContain('font-semibold');
  });
});
