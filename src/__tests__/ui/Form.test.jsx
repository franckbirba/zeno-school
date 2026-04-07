import { render, screen, fireEvent } from '@testing-library/react';
import { FormField, Input, SearchInput, Select, Textarea } from '../../components/ui/Form';

describe('FormField', () => {
  it('renders label text', () => {
    render(<FormField label="Name"><input /></FormField>);
    expect(screen.getByText('Name')).toBeInTheDocument();
  });

  it('shows required asterisk', () => {
    render(<FormField label="Email" required><input /></FormField>);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('shows error message', () => {
    render(<FormField label="Field" error="This is required"><input /></FormField>);
    expect(screen.getByText('This is required')).toBeInTheDocument();
  });

  it('renders children', () => {
    render(<FormField label="Test"><span data-testid="child">Child</span></FormField>);
    expect(screen.getByTestId('child')).toBeInTheDocument();
  });

  it('renders without label', () => {
    const { container } = render(<FormField>Content</FormField>);
    expect(container.querySelector('label')).not.toBeInTheDocument();
  });
});

describe('Input', () => {
  it('renders an input element', () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText('Enter text')).toBeInTheDocument();
  });

  it('handles value changes', () => {
    const handler = vi.fn();
    render(<Input onChange={handler} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'hello' } });
    expect(handler).toHaveBeenCalled();
  });

  it('passes className through', () => {
    render(<Input className="custom-input" placeholder="test" />);
    expect(screen.getByPlaceholderText('test').className).toContain('custom-input');
  });
});

describe('SearchInput', () => {
  it('renders with default placeholder', () => {
    render(<SearchInput value="" onChange={() => {}} />);
    expect(screen.getByPlaceholderText('Rechercher...')).toBeInTheDocument();
  });

  it('renders with custom placeholder', () => {
    render(<SearchInput value="" onChange={() => {}} placeholder="Search here" />);
    expect(screen.getByPlaceholderText('Search here')).toBeInTheDocument();
  });

  it('calls onChange on input', () => {
    const handler = vi.fn();
    render(<SearchInput value="" onChange={handler} />);
    fireEvent.change(screen.getByPlaceholderText('Rechercher...'), { target: { value: 'test' } });
    expect(handler).toHaveBeenCalled();
  });
});

describe('Select', () => {
  it('renders with options prop', () => {
    const options = [
      { value: 'a', label: 'Option A' },
      { value: 'b', label: 'Option B' },
    ];
    render(<Select options={options} />);
    expect(screen.getByText('Option A')).toBeInTheDocument();
    expect(screen.getByText('Option B')).toBeInTheDocument();
  });

  it('renders with children', () => {
    render(
      <Select>
        <option value="x">Child X</option>
        <option value="y">Child Y</option>
      </Select>
    );
    expect(screen.getByText('Child X')).toBeInTheDocument();
  });

  it('calls onChange with value when using options prop', () => {
    const handler = vi.fn();
    const options = [
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
    ];
    render(<Select options={options} onChange={handler} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'b' } });
    expect(handler).toHaveBeenCalledWith('b');
  });

  it('applies fullWidth class', () => {
    render(<Select fullWidth options={[{ value: '1', label: 'One' }]} />);
    expect(screen.getByRole('combobox').className).toContain('w-full');
  });
});

describe('Textarea', () => {
  it('renders a textarea', () => {
    render(<Textarea placeholder="Write here" />);
    expect(screen.getByPlaceholderText('Write here')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Write here').tagName).toBe('TEXTAREA');
  });

  it('passes props through', () => {
    render(<Textarea rows={5} placeholder="test" />);
    expect(screen.getByPlaceholderText('test')).toHaveAttribute('rows', '5');
  });
});
