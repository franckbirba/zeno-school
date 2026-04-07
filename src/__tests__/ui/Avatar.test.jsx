import { render, screen } from '@testing-library/react';
import { Avatar, AvatarGroup } from '../../components/ui/Avatar';

describe('Avatar', () => {
  it('renders image when src is provided', () => {
    render(<Avatar src="/photo.jpg" alt="John Doe" />);
    const img = screen.getByAltText('John Doe');
    expect(img.tagName).toBe('IMG');
    expect(img).toHaveAttribute('src', '/photo.jpg');
  });

  it('renders initials from firstName + lastName', () => {
    render(<Avatar firstName="John" lastName="Doe" />);
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('renders initials prop directly', () => {
    render(<Avatar initials="AB" />);
    expect(screen.getByText('AB')).toBeInTheDocument();
  });

  it('renders first letter only when only firstName given', () => {
    render(<Avatar firstName="Alice" />);
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('renders ? when no name info provided', () => {
    render(<Avatar />);
    expect(screen.getByText('?')).toBeInTheDocument();
  });

  it('uppercases initials', () => {
    render(<Avatar initials="ab" />);
    expect(screen.getByText('AB')).toBeInTheDocument();
  });

  it('applies size classes', () => {
    const { container } = render(<Avatar initials="X" size="lg" />);
    expect(container.firstChild.className).toContain('w-12');
  });

  it('applies shape classes', () => {
    const { container } = render(<Avatar initials="X" shape="square" />);
    expect(container.firstChild.className).toContain('rounded');
    expect(container.firstChild.className).not.toContain('rounded-full');
  });

  it('applies consistent color for same name', () => {
    const { container: c1 } = render(<Avatar firstName="John" lastName="Doe" />);
    const { container: c2 } = render(<Avatar firstName="John" lastName="Doe" />);
    const color1 = c1.firstChild.style.color;
    const color2 = c2.firstChild.style.color;
    expect(color1).toBe(color2);
  });
});

describe('AvatarGroup', () => {
  it('renders visible avatars up to max', () => {
    render(
      <AvatarGroup max={2}>
        <Avatar initials="A" />
        <Avatar initials="B" />
        <Avatar initials="C" />
      </AvatarGroup>
    );
    expect(screen.getByText('A')).toBeInTheDocument();
    expect(screen.getByText('B')).toBeInTheDocument();
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('does not show overflow when within max', () => {
    render(
      <AvatarGroup max={3}>
        <Avatar initials="A" />
        <Avatar initials="B" />
      </AvatarGroup>
    );
    expect(screen.queryByText(/^\+/)).not.toBeInTheDocument();
  });
});
