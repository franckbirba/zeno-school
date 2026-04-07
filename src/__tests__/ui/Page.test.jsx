import { render, screen } from '@testing-library/react';
import { Page, PageSection, PageContent } from '../../components/ui/Page';

describe('Page', () => {
  it('renders children', () => {
    render(<Page>Page content</Page>);
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });

  it('applies space-y-6 for regular pages', () => {
    const { container } = render(<Page>Content</Page>);
    expect(container.firstChild.className).toContain('space-y-6');
  });

  it('applies flex layout when fillHeight is true', () => {
    const { container } = render(<Page fillHeight>Content</Page>);
    expect(container.firstChild.className).toContain('flex');
    expect(container.firstChild.className).toContain('flex-col');
    expect(container.firstChild.className).toContain('h-full');
  });

  it('passes className through', () => {
    const { container } = render(<Page className="custom">Content</Page>);
    expect(container.firstChild.className).toContain('custom');
  });
});

describe('PageSection', () => {
  it('renders children', () => {
    render(<PageSection>Section content</PageSection>);
    expect(screen.getByText('Section content')).toBeInTheDocument();
  });

  it('applies border-t when bordered', () => {
    const { container } = render(<PageSection bordered>Content</PageSection>);
    expect(container.firstChild.className).toContain('border-t');
  });

  it('does not apply border-t by default', () => {
    const { container } = render(<PageSection>Content</PageSection>);
    expect(container.firstChild.className).not.toContain('border-t');
  });
});

describe('PageContent', () => {
  it('renders children', () => {
    render(<PageContent>Inner content</PageContent>);
    expect(screen.getByText('Inner content')).toBeInTheDocument();
  });

  it('applies max-width when centered', () => {
    const { container } = render(<PageContent centered>Content</PageContent>);
    expect(container.firstChild.className).toContain('max-w-4xl');
    expect(container.firstChild.className).toContain('mx-auto');
  });

  it('does not apply max-width by default', () => {
    const { container } = render(<PageContent>Content</PageContent>);
    expect(container.firstChild.className).not.toContain('max-w-4xl');
  });
});
