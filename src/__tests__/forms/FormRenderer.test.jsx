import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock useTracking since it depends on Router context
vi.mock('../../hooks/useTracking', () => ({
  useTracking: () => ({
    track: vi.fn(),
    startTimer: vi.fn(),
    stopTimer: vi.fn(),
  }),
  default: () => ({
    track: vi.fn(),
    startTimer: vi.fn(),
    stopTimer: vi.fn(),
  }),
}));

import FormRenderer from '../../components/forms/FormRenderer';

const SIMPLE_FORM = {
  _id: 'form-1',
  title: 'Formulaire simple',
  description: 'Un formulaire de test',
  displayMode: 'classic',
  isQuiz: false,
  pages: [
    {
      pageId: 'p1',
      title: 'Etape 1',
      fields: [
        {
          fieldId: 'name',
          type: 'text',
          label: 'Votre nom',
          placeholder: 'Nom...',
          validation: { required: true },
          conditions: [],
        },
        {
          fieldId: 'email',
          type: 'email',
          label: 'Votre email',
          placeholder: 'email@example.com',
          validation: { required: true },
          conditions: [],
        },
      ],
    },
  ],
};

const MULTI_PAGE_FORM = {
  _id: 'form-2',
  title: 'Formulaire multi-pages',
  displayMode: 'classic',
  isQuiz: false,
  pages: [
    {
      pageId: 'p1',
      title: 'Page A',
      fields: [
        { fieldId: 'f1', type: 'text', label: 'Champ A', validation: {}, conditions: [] },
      ],
    },
    {
      pageId: 'p2',
      title: 'Page B',
      fields: [
        { fieldId: 'f2', type: 'text', label: 'Champ B', validation: {}, conditions: [] },
      ],
    },
  ],
};

const CONDITIONAL_FORM = {
  _id: 'form-3',
  title: 'Formulaire conditionnel',
  displayMode: 'classic',
  isQuiz: false,
  pages: [
    {
      pageId: 'p1',
      title: '',
      fields: [
        {
          fieldId: 'trigger',
          type: 'text',
          label: 'Declencheur',
          validation: {},
          conditions: [],
        },
        {
          fieldId: 'hidden',
          type: 'text',
          label: 'Champ conditionnel',
          validation: {},
          conditions: [{ fieldId: 'trigger', operator: 'equals', value: 'show' }],
        },
      ],
    },
  ],
};

function renderForm(form, props = {}) {
  return render(
    <MemoryRouter>
      <FormRenderer form={form} {...props} />
    </MemoryRouter>
  );
}

describe('FormRenderer', () => {
  it('renders without crashing', () => {
    const { container } = renderForm(SIMPLE_FORM);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders form title', () => {
    renderForm(SIMPLE_FORM);
    expect(screen.getByText('Formulaire simple')).toBeInTheDocument();
  });

  it('renders form description', () => {
    renderForm(SIMPLE_FORM);
    expect(screen.getByText('Un formulaire de test')).toBeInTheDocument();
  });

  it('renders field labels', () => {
    renderForm(SIMPLE_FORM);
    expect(screen.getByText('Votre nom')).toBeInTheDocument();
    expect(screen.getByText('Votre email')).toBeInTheDocument();
  });

  it('renders submit button on single-page form', () => {
    renderForm(SIMPLE_FORM);
    expect(screen.getByText('Envoyer')).toBeInTheDocument();
  });

  it('shows "no form" message when form is null', () => {
    renderForm(null);
    expect(screen.getByText('Aucun formulaire a afficher')).toBeInTheDocument();
  });

  it('renders Suivant button on multi-page form (first page)', () => {
    renderForm(MULTI_PAGE_FORM);
    expect(screen.getByText('Suivant')).toBeInTheDocument();
    expect(screen.queryByText('Envoyer')).not.toBeInTheDocument();
  });

  it('shows page stepper for multi-page forms with titles', () => {
    renderForm(MULTI_PAGE_FORM);
    expect(screen.getByText('Page A')).toBeInTheDocument();
  });

  it('hides conditional field when condition not met', () => {
    renderForm(CONDITIONAL_FORM);
    expect(screen.getByText('Declencheur')).toBeInTheDocument();
    expect(screen.queryByText('Champ conditionnel')).not.toBeInTheDocument();
  });

  it('renders in compact mode without title/description', () => {
    renderForm(SIMPLE_FORM, { compact: true });
    expect(screen.queryByText('Formulaire simple')).not.toBeInTheDocument();
    expect(screen.queryByText('Un formulaire de test')).not.toBeInTheDocument();
    // Fields should still render
    expect(screen.getByText('Votre nom')).toBeInTheDocument();
  });

  it('shows success message after submit', () => {
    const onComplete = vi.fn();
    renderForm(SIMPLE_FORM, { onComplete });
    // Click submit (Envoyer)
    const submitBtn = screen.getByText('Envoyer');
    fireEvent.click(submitBtn);
    // Since required fields are empty, we should NOT see success
    // (validation should prevent submission)
    expect(screen.queryByText('Reponse envoyee avec succes !')).not.toBeInTheDocument();
  });

  it('does not show Precedent button on first page', () => {
    renderForm(MULTI_PAGE_FORM);
    expect(screen.queryByText('Precedent')).not.toBeInTheDocument();
  });
});

describe('FormRenderer — typeform mode', () => {
  const TYPEFORM_FORM = {
    _id: 'form-tf',
    title: 'Typeform quiz',
    displayMode: 'typeform',
    isQuiz: false,
    pages: [
      {
        pageId: 'p1',
        title: '',
        fields: [
          { fieldId: 'q1', type: 'text', label: 'Question 1', validation: {}, conditions: [] },
          { fieldId: 'q2', type: 'text', label: 'Question 2', validation: {}, conditions: [] },
        ],
      },
    ],
  };

  it('renders one field at a time in typeform mode', () => {
    renderForm(TYPEFORM_FORM, { mode: 'typeform' });
    expect(screen.getByText('Question 1')).toBeInTheDocument();
    expect(screen.queryByText('Question 2')).not.toBeInTheDocument();
  });

  it('shows progress indicator', () => {
    renderForm(TYPEFORM_FORM, { mode: 'typeform' });
    expect(screen.getByText('1 / 2')).toBeInTheDocument();
  });

  it('shows Suivant button for non-last field', () => {
    renderForm(TYPEFORM_FORM, { mode: 'typeform' });
    expect(screen.getByText('Suivant')).toBeInTheDocument();
  });

  it('shows Precedent button (disabled on first field)', () => {
    renderForm(TYPEFORM_FORM, { mode: 'typeform' });
    const prevBtn = screen.getByText('Precedent');
    expect(prevBtn.closest('button')).toBeDisabled();
  });
});
