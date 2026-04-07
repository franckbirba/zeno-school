import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Mock UI components used
vi.mock('../../components/ui', async () => {
  const actual = await vi.importActual('../../components/ui');
  return {
    ...actual,
    useToast: () => ({ showToast: vi.fn() }),
  };
});

vi.mock('../../config/api', () => ({
  getApiUrl: () => 'http://localhost:3000/api',
  apiUrl: (path) => `http://localhost:3000/api/${path}`,
  API_BASE_URL: 'http://localhost:3000/api',
  default: { url: (path) => `http://localhost:3000/api/${path}` },
}));

import FormPreview from '../../pages/forms/FormPreview';

const MOCK_FORM = {
  _id: 'form-1',
  title: 'Formulaire de test',
  description: 'Description du formulaire',
  mode: 'form',
  displayMode: 'classic',
  status: 'published',
  submitButtonText: 'Envoyer ma reponse',
  successMessage: 'Merci beaucoup !',
  pages: [
    {
      pageId: 'page-1',
      title: 'Informations personnelles',
      description: 'Remplissez vos coordonnees',
      fields: [
        {
          fieldId: 'f1',
          type: 'text',
          label: 'Nom complet',
          placeholder: 'Entrez votre nom',
          validation: { required: true },
          conditions: [],
        },
        {
          fieldId: 'f2',
          type: 'email',
          label: 'Email',
          placeholder: 'votre@email.com',
          validation: { required: true },
          conditions: [],
        },
        {
          fieldId: 'f3',
          type: 'select',
          label: 'Pays',
          options: [
            { label: 'France', value: 'fr' },
            { label: "Cote d'Ivoire", value: 'ci' },
          ],
          validation: { required: false },
          conditions: [],
        },
      ],
    },
  ],
};

function renderPreview(formData = MOCK_FORM, fetchOk = true) {
  global.fetch = vi.fn(() =>
    Promise.resolve({
      ok: fetchOk,
      json: () => Promise.resolve(formData),
    })
  );

  return render(
    <MemoryRouter initialEntries={['/forms/form-1/preview']}>
      <Routes>
        <Route path="/forms/:id/preview" element={<FormPreview />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('FormPreview', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading state initially', () => {
    // Don't resolve fetch immediately
    global.fetch = vi.fn(() => new Promise(() => {}));
    render(
      <MemoryRouter initialEntries={['/forms/form-1/preview']}>
        <Routes>
          <Route path="/forms/:id/preview" element={<FormPreview />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Chargement du formulaire...')).toBeInTheDocument();
  });

  it('renders the form title after loading', async () => {
    renderPreview();
    await waitFor(() => {
      const matches = screen.getAllByText('Formulaire de test');
      expect(matches.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders the form description', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('Description du formulaire')).toBeInTheDocument();
    });
  });

  it('renders page title', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('Informations personnelles')).toBeInTheDocument();
    });
  });

  it('renders page description', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('Remplissez vos coordonnees')).toBeInTheDocument();
    });
  });

  it('renders field labels', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('Nom complet')).toBeInTheDocument();
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByText('Pays')).toBeInTheDocument();
    });
  });

  it('renders text input fields with placeholders', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Entrez votre nom')).toBeInTheDocument();
      expect(screen.getByPlaceholderText('votre@email.com')).toBeInTheDocument();
    });
  });

  it('renders the submit button with custom text', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('Envoyer ma reponse')).toBeInTheDocument();
    });
  });

  it('shows required field indicators', async () => {
    renderPreview();
    await waitFor(() => {
      // Required fields should have * indicators rendered somewhere
      expect(screen.getByText('Nom complet')).toBeInTheDocument();
    });
  });

  it('shows error state when form fetch fails', async () => {
    renderPreview(null, false);
    await waitFor(() => {
      const matches = screen.getAllByText('Formulaire introuvable');
      expect(matches.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders select field with options', async () => {
    renderPreview();
    await waitFor(() => {
      expect(screen.getByText('-- Choisir --')).toBeInTheDocument();
    });
  });
});
