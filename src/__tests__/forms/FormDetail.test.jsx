import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Mock useToast
vi.mock('../../components/ui', async () => {
  const actual = await vi.importActual('../../components/ui');
  return {
    ...actual,
    useToast: () => ({ showToast: vi.fn() }),
  };
});

// Mock useURLTab to return controllable state
vi.mock('../../hooks', async () => {
  const actual = await vi.importActual('../../hooks');
  return {
    ...actual,
    useURLTab: (defaultTab) => {
      const [tab, setTab] = React.useState(defaultTab);
      return [tab, setTab];
    },
  };
});

import React from 'react';

// Mock apiService
vi.mock('../../services/apiService', () => ({
  default: {
    get: vi.fn((path) => {
      if (path.includes('/responses')) return Promise.resolve({ data: [] });
      if (path.includes('/analytics')) return Promise.resolve(null);
      // form data
      return Promise.resolve({
        _id: 'form-1',
        title: 'Enquete satisfaction',
        description: 'Donnez votre avis',
        mode: 'survey',
        context: 'satisfaction',
        status: 'published',
        targetRole: 'student',
        displayMode: 'classic',
        createdAt: '2025-01-15T10:00:00Z',
        updatedAt: '2025-02-01T14:30:00Z',
        pages: [
          {
            pageId: 'p1',
            title: 'Questions',
            fields: [
              {
                fieldId: 'f1',
                type: 'radio',
                label: 'Satisfaction globale',
                options: [
                  { label: 'Tres satisfait', value: 'very_satisfied' },
                  { label: 'Satisfait', value: 'satisfied' },
                  { label: 'Insatisfait', value: 'unsatisfied' },
                ],
                validation: { required: true },
              },
              {
                fieldId: 'f2',
                type: 'textarea',
                label: 'Commentaires',
                validation: {},
              },
            ],
          },
        ],
      });
    }),
    post: vi.fn(),
    put: vi.fn(),
  },
}));

import FormDetail from '../../pages/forms/FormDetail';

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={['/forms/form-1']}>
      <Routes>
        <Route path="/forms/:id" element={<FormDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('FormDetail', () => {
  it('shows loading state initially', () => {
    renderDetail();
    expect(screen.getByText('Chargement du formulaire...')).toBeInTheDocument();
  });

  it('renders the form title after loading', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Enquete satisfaction')).toBeInTheDocument();
    });
  });

  it('renders mode badge', async () => {
    renderDetail();
    await waitFor(() => {
      const badges = screen.getAllByText('Enquete');
      expect(badges.length).toBeGreaterThanOrEqual(1);
    });
  });

  it('renders status badge', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Publie')).toBeInTheDocument();
    });
  });

  it('renders the three tabs: Apercu, Reponses, Analytique', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Apercu')).toBeInTheDocument();
      const responsesMatches = screen.getAllByText(/Reponses/);
      expect(responsesMatches.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Analytique')).toBeInTheDocument();
    });
  });

  it('shows Modifier button', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Modifier')).toBeInTheDocument();
    });
  });

  it('renders overview tab content by default (stats cards)', async () => {
    renderDetail();
    await waitFor(() => {
      // StatCard labels from the overview tab
      expect(screen.getByText('Reponses totales')).toBeInTheDocument();
      expect(screen.getByText('Taux de completion')).toBeInTheDocument();
      expect(screen.getByText('Champs')).toBeInTheDocument();
    });
  });

  it('renders form context info in overview', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Satisfaction')).toBeInTheDocument();
    });
  });

  it('renders target role info in overview', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Etudiants')).toBeInTheDocument();
    });
  });

  it('renders Dupliquer and Publier/Depublier action buttons', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Dupliquer')).toBeInTheDocument();
      expect(screen.getByText('Depublier')).toBeInTheDocument();
    });
  });

  it('renders the form preview section showing field labels', async () => {
    renderDetail();
    await waitFor(() => {
      expect(screen.getByText('Apercu du formulaire')).toBeInTheDocument();
      expect(screen.getByText('Satisfaction globale')).toBeInTheDocument();
      expect(screen.getByText('Commentaires')).toBeInTheDocument();
    });
  });
});
