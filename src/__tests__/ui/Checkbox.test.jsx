import { render, screen, fireEvent } from '@testing-library/react';
import { Checkbox, CheckboxGroup } from '../../components/ui/Checkbox';

describe('Checkbox', () => {
  it('renders with label', () => {
    render(<Checkbox label="Accept terms" onChange={() => {}} />);
    expect(screen.getByText('Accept terms')).toBeInTheDocument();
  });

  it('has a hidden native checkbox', () => {
    render(<Checkbox checked={true} onChange={() => {}} />);
    const nativeCheckbox = screen.getByRole('checkbox', { hidden: true });
    expect(nativeCheckbox).toBeInTheDocument();
  });

  it('calls onChange with toggled value when div is clicked', () => {
    const handler = vi.fn();
    const { container } = render(<Checkbox checked={false} onChange={handler} label="Test" />);
    // Click the visual checkbox div (the first div inside label)
    const visualDiv = container.querySelector('div');
    fireEvent.click(visualDiv);
    expect(handler).toHaveBeenCalledWith(true);
  });

  it('does not call onChange when disabled', () => {
    const handler = vi.fn();
    const { container } = render(<Checkbox disabled onChange={handler} label="Test" />);
    const visualDiv = container.querySelector('div');
    fireEvent.click(visualDiv);
    expect(handler).not.toHaveBeenCalled();
  });

  it('renders without label', () => {
    const { container } = render(<Checkbox onChange={() => {}} />);
    expect(container.querySelector('span')).not.toBeInTheDocument();
  });
});

describe('CheckboxGroup', () => {
  const options = [
    { value: 'js', label: 'JavaScript' },
    { value: 'py', label: 'Python' },
    { value: 'go', label: 'Go' },
  ];

  it('renders all options', () => {
    render(<CheckboxGroup options={options} value={[]} onChange={() => {}} />);
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();
    expect(screen.getByText('Go')).toBeInTheDocument();
  });

  it('renders group label', () => {
    render(<CheckboxGroup options={options} value={[]} onChange={() => {}} label="Languages" />);
    expect(screen.getByText('// Languages')).toBeInTheDocument();
  });

  it('calls onChange adding a value', () => {
    const handler = vi.fn();
    render(<CheckboxGroup options={options} value={['js']} onChange={handler} />);
    // Click the visual div of the second checkbox (Python)
    const checkboxDivs = screen.getByText('Python').closest('label').querySelector('div');
    fireEvent.click(checkboxDivs);
    expect(handler).toHaveBeenCalledWith(['js', 'py']);
  });

  it('calls onChange removing a value', () => {
    const handler = vi.fn();
    render(<CheckboxGroup options={options} value={['js', 'py']} onChange={handler} />);
    // Click JavaScript's visual checkbox to uncheck it
    const checkboxDiv = screen.getByText('JavaScript').closest('label').querySelector('div');
    fireEvent.click(checkboxDiv);
    expect(handler).toHaveBeenCalledWith(['py']);
  });
});
