import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Mock useToast
vi.mock('../../components/ui', async () => {
  const actual = await vi.importActual('../../components/ui');
  return {
    ...actual,
    useToast: () => ({ showToast: vi.fn() }),
  };
});

// Mock the API config
vi.mock('../../config/api', () => ({
  getApiUrl: () => 'http://localhost:3000/api',
  apiUrl: (path) => `http://localhost:3000/api/${path}`,
  API_BASE_URL: 'http://localhost:3000/api',
  default: { url: (path) => `http://localhost:3000/api/${path}` },
}));

// Mock FormFlowView since it's a separate component
vi.mock('../../pages/forms/FormFlowView', () => ({
  default: ({ form }) => <div data-testid="flow-view">Flow: {form?.title}</div>,
}));

// Mock fetch globally
const mockFetch = vi.fn(() =>
  Promise.resolve({ ok: true, json: () => Promise.resolve({ data: [] }) })
);
global.fetch = mockFetch;

import FormBuilder from '../../pages/forms/FormBuilder';

function renderBuilder(route = '/forms/new') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="/forms/new" element={<FormBuilder />} />
        <Route path="/forms/:id/edit" element={<FormBuilder />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('FormBuilder', () => {
  beforeEach(() => {
    mockFetch.mockClear();
  });

  it('renders without crashing', () => {
    const { container } = renderBuilder();
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders the title input placeholder', () => {
    renderBuilder();
    const titleInput = screen.getByPlaceholderText('Nom du formulaire...');
    expect(titleInput).toBeInTheDocument();
    expect(titleInput.value).toBe('');
  });

  it('shows the mode badge (Formulaire by default)', () => {
    renderBuilder();
    const matches = screen.getAllByText('Formulaire');
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });

  it('shows the status badge (Brouillon by default)', () => {
    renderBuilder();
    expect(screen.getByText('Brouillon')).toBeInTheDocument();
  });

  it('shows field count as "0 champ"', () => {
    renderBuilder();
    // With 0 fields, should display something about fields count
    expect(screen.getByText(/0 champ/)).toBeInTheDocument();
  });

  it('displays the editor/flow view toggle buttons', () => {
    renderBuilder();
    expect(screen.getByText('Editeur')).toBeInTheDocument();
    expect(screen.getByText('Flow')).toBeInTheDocument();
  });

  it('shows empty state message when no fields exist', () => {
    renderBuilder();
    expect(screen.getByText('Commencez a construire')).toBeInTheDocument();
    expect(screen.getByText('Ajoutez des champs ci-dessous')).toBeInTheDocument();
  });

  it('renders Sauver and Publier action buttons', () => {
    renderBuilder();
    expect(screen.getByText('Sauver')).toBeInTheDocument();
    expect(screen.getByText('Publier')).toBeInTheDocument();
  });

  it('shows step tab (Etape 1)', () => {
    renderBuilder();
    expect(screen.getByText('Etape 1')).toBeInTheDocument();
  });

  it('shows step title and description placeholders', () => {
    renderBuilder();
    expect(screen.getByPlaceholderText("Titre de l'etape 1")).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Description (optionnel)')).toBeInTheDocument();
  });

  it('allows typing a form title', () => {
    renderBuilder();
    const titleInput = screen.getByPlaceholderText('Nom du formulaire...');
    fireEvent.change(titleInput, { target: { value: 'Mon formulaire' } });
    expect(titleInput.value).toBe('Mon formulaire');
  });

  it('switches to flow view when Flow button is clicked', () => {
    renderBuilder();
    const flowBtn = screen.getByText('Flow');
    fireEvent.click(flowBtn);
    expect(screen.getByTestId('flow-view')).toBeInTheDocument();
  });

  it('adds a new step when "+ Etape" is clicked', () => {
    renderBuilder();
    // The add step button contains "Etape" text with a Plus icon
    const buttons = screen.getAllByText(/Etape/);
    // Find the add-step button (the one that is NOT a step tab)
    const addStepBtn = buttons.find(el => el.tagName === 'BUTTON' && el.textContent.trim() === 'Etape');
    fireEvent.click(addStepBtn);
    const etape2Matches = screen.getAllByText('Etape 2');
    expect(etape2Matches.length).toBeGreaterThanOrEqual(1);
  });
});
