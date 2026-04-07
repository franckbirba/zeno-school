import { render, screen, fireEvent } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText('Card content')).toBeInTheDocument();
  });

  it('applies base classes', () => {
    const { container } = render(<Card>Test</Card>);
    expect(container.firstChild.className).toContain('bg-[var(--bg-card)]');
    expect(container.firstChild.className).toContain('rounded-2xl');
  });

  it('applies flat style without shadow', () => {
    const { container } = render(<Card flat>Test</Card>);
    expect(container.firstChild.className).not.toContain('shadow-ambient');
  });

  it('applies shadow by default (not flat)', () => {
    const { container } = render(<Card>Test</Card>);
    expect(container.firstChild.className).toContain('shadow-ambient');
  });

  it('adds hover classes when hover is true', () => {
    const { container } = render(<Card hover>Test</Card>);
    expect(container.firstChild.className).toContain('hover:shadow-lg');
    expect(container.firstChild.className).toContain('cursor-pointer');
  });

  it('fires onClick handler', () => {
    const handler = vi.fn();
    render(<Card onClick={handler}>Click me</Card>);
    fireEvent.click(screen.getByText('Click me'));
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('passes className through', () => {
    const { container } = render(<Card className="extra-class">Test</Card>);
    expect(container.firstChild.className).toContain('extra-class');
  });
});

describe('Card subcomponents', () => {
  it('renders CardHeader', () => {
    render(<CardHeader>Header</CardHeader>);
    expect(screen.getByText('Header')).toBeInTheDocument();
  });

  it('renders CardTitle as h3', () => {
    render(<CardTitle>Title</CardTitle>);
    const title = screen.getByText('Title');
    expect(title.tagName).toBe('H3');
  });

  it('renders CardDescription', () => {
    render(<CardDescription>Desc</CardDescription>);
    expect(screen.getByText('Desc').tagName).toBe('P');
  });

  it('renders CardContent', () => {
    render(<CardContent>Content body</CardContent>);
    expect(screen.getByText('Content body')).toBeInTheDocument();
  });

  it('renders CardFooter with top margin', () => {
    const { container } = render(<CardFooter>Footer</CardFooter>);
    expect(container.firstChild.className).toContain('mt-4');
    expect(container.firstChild.className).toContain('pt-4');
  });

  it('composes full card', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>My Card</CardTitle>
          <CardDescription>A description</CardDescription>
        </CardHeader>
        <CardContent>Body text</CardContent>
        <CardFooter>Footer actions</CardFooter>
      </Card>
    );
    expect(screen.getByText('My Card')).toBeInTheDocument();
    expect(screen.getByText('A description')).toBeInTheDocument();
    expect(screen.getByText('Body text')).toBeInTheDocument();
    expect(screen.getByText('Footer actions')).toBeInTheDocument();
  });
});
