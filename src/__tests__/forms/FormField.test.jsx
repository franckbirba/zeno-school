import { render, screen } from '@testing-library/react';
import FormField, { isFieldVisible, validateField } from '../../components/forms/FormField';

// Mock the fields index to provide a simple text field component
vi.mock('../../components/forms/fields', () => ({
  getFieldComponent: (type) => {
    // Return a simple stub component for any field type
    return function StubField({ field, value, onChange, error, disabled }) {
      return (
        <input
          data-testid={`field-${field.fieldId || field.type}`}
          type="text"
          value={value || ''}
          onChange={(e) => onChange?.(e.target.value)}
          disabled={disabled}
          aria-invalid={!!error}
          placeholder={field.placeholder || ''}
        />
      );
    };
  },
}));

describe('FormField component', () => {
  const baseField = {
    fieldId: 'test-1',
    type: 'text',
    label: 'Mon champ',
    validation: {},
    conditions: [],
  };

  it('renders without crashing', () => {
    const { container } = render(
      <FormField field={baseField} value="" onChange={() => {}} />
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders the label', () => {
    render(<FormField field={baseField} value="" onChange={() => {}} />);
    expect(screen.getByText('Mon champ')).toBeInTheDocument();
  });

  it('renders required indicator when validation.required is true', () => {
    const field = { ...baseField, validation: { required: true } };
    render(<FormField field={field} value="" onChange={() => {}} />);
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('does not render required indicator when not required', () => {
    render(<FormField field={baseField} value="" onChange={() => {}} />);
    expect(screen.queryByText('*')).not.toBeInTheDocument();
  });

  it('renders help text', () => {
    const field = { ...baseField, helpText: 'Remplissez ce champ' };
    render(<FormField field={field} value="" onChange={() => {}} />);
    expect(screen.getByText('Remplissez ce champ')).toBeInTheDocument();
  });

  it('renders description as help text', () => {
    const field = { ...baseField, description: 'Texte descriptif' };
    render(<FormField field={field} value="" onChange={() => {}} />);
    expect(screen.getByText('Texte descriptif')).toBeInTheDocument();
  });

  it('renders error message when error is provided', () => {
    render(
      <FormField field={baseField} value="" onChange={() => {}} error="Ce champ est requis" />
    );
    expect(screen.getByText('Ce champ est requis')).toBeInTheDocument();
  });

  it('does not render error message when no error', () => {
    render(<FormField field={baseField} value="" onChange={() => {}} />);
    expect(screen.queryByText('Ce champ est requis')).not.toBeInTheDocument();
  });

  it('renders the field component (stubbed)', () => {
    render(<FormField field={baseField} value="hello" onChange={() => {}} />);
    expect(screen.getByTestId('field-test-1')).toBeInTheDocument();
  });

  it('returns null when conditions are not met', () => {
    const field = {
      ...baseField,
      conditions: [{ fieldId: 'other', operator: 'equals', value: 'yes' }],
    };
    const { container } = render(
      <FormField field={field} value="" onChange={() => {}} values={{ other: 'no' }} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders when conditions are met', () => {
    const field = {
      ...baseField,
      conditions: [{ fieldId: 'other', operator: 'equals', value: 'yes' }],
    };
    render(
      <FormField field={field} value="" onChange={() => {}} values={{ other: 'yes' }} />
    );
    expect(screen.getByText('Mon champ')).toBeInTheDocument();
  });
});

describe('isFieldVisible', () => {
  it('returns true when no conditions', () => {
    expect(isFieldVisible({ conditions: [] }, {})).toBe(true);
    expect(isFieldVisible({}, {})).toBe(true);
  });

  it('returns true when equals condition is met', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'equals', value: 'x' }] };
    expect(isFieldVisible(field, { a: 'x' })).toBe(true);
  });

  it('returns false when equals condition is not met', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'equals', value: 'x' }] };
    expect(isFieldVisible(field, { a: 'y' })).toBe(false);
  });

  it('handles not_equals operator', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'not_equals', value: 'x' }] };
    expect(isFieldVisible(field, { a: 'y' })).toBe(true);
    expect(isFieldVisible(field, { a: 'x' })).toBe(false);
  });

  it('handles contains operator', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'contains', value: 'ello' }] };
    expect(isFieldVisible(field, { a: 'hello world' })).toBe(true);
    expect(isFieldVisible(field, { a: 'bye' })).toBe(false);
  });

  it('handles is_empty operator', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'is_empty' }] };
    expect(isFieldVisible(field, { a: '' })).toBe(true);
    expect(isFieldVisible(field, { a: null })).toBe(true);
    expect(isFieldVisible(field, {})).toBe(true);
    expect(isFieldVisible(field, { a: 'hi' })).toBe(false);
  });

  it('handles is_not_empty operator', () => {
    const field = { conditions: [{ fieldId: 'a', operator: 'is_not_empty' }] };
    expect(isFieldVisible(field, { a: 'hi' })).toBe(true);
    expect(isFieldVisible(field, { a: '' })).toBe(false);
    expect(isFieldVisible(field, {})).toBe(false);
  });

  it('requires ALL conditions to be true (AND logic)', () => {
    const field = {
      conditions: [
        { fieldId: 'a', operator: 'equals', value: '1' },
        { fieldId: 'b', operator: 'equals', value: '2' },
      ],
    };
    expect(isFieldVisible(field, { a: '1', b: '2' })).toBe(true);
    expect(isFieldVisible(field, { a: '1', b: '3' })).toBe(false);
  });
});

describe('validateField', () => {
  it('returns null when no validation rules', () => {
    expect(validateField({}, 'anything')).toBeNull();
    expect(validateField({ validation: null }, 'anything')).toBeNull();
  });

  it('returns error for required empty field', () => {
    const field = { validation: { required: true } };
    expect(validateField(field, '')).toBe('Ce champ est requis');
    expect(validateField(field, null)).toBe('Ce champ est requis');
    expect(validateField(field, undefined)).toBe('Ce champ est requis');
  });

  it('returns error for required empty array', () => {
    const field = { validation: { required: true } };
    expect(validateField(field, [])).toBe('Ce champ est requis');
  });

  it('returns null for required field with value', () => {
    const field = { validation: { required: true } };
    expect(validateField(field, 'hello')).toBeNull();
  });

  it('validates minLength', () => {
    const field = { validation: { minLength: 3 } };
    expect(validateField(field, 'ab')).toMatch(/Minimum 3/);
    expect(validateField(field, 'abc')).toBeNull();
  });

  it('validates maxLength', () => {
    const field = { validation: { maxLength: 5 } };
    expect(validateField(field, 'abcdef')).toMatch(/Maximum 5/);
    expect(validateField(field, 'abcde')).toBeNull();
  });

  it('validates min number', () => {
    const field = { validation: { min: 10 } };
    expect(validateField(field, 5)).toMatch(/Minimum 10/);
    expect(validateField(field, 10)).toBeNull();
  });

  it('validates max number', () => {
    const field = { validation: { max: 100 } };
    expect(validateField(field, 150)).toMatch(/Maximum 100/);
    expect(validateField(field, 100)).toBeNull();
  });

  it('validates pattern', () => {
    const field = { validation: { pattern: '^[A-Z]+$', patternMessage: 'Majuscules uniquement' } };
    expect(validateField(field, 'abc')).toBe('Majuscules uniquement');
    expect(validateField(field, 'ABC')).toBeNull();
  });

  it('returns generic message for pattern without patternMessage', () => {
    const field = { validation: { pattern: '^\\d+$' } };
    expect(validateField(field, 'abc')).toBe('Format invalide');
  });
});
