import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock the Dataset component since FormsDataset is a thin wrapper
vi.mock('../../components/dataset', () => ({
  Dataset: ({ configId }) => (
    <div data-testid="dataset" data-config-id={configId}>
      Dataset: {configId}
    </div>
  ),
}));

import FormsDataset from '../../pages/forms/FormsDataset';

describe('FormsDataset', () => {
  it('renders the Dataset component with configId="forms"', () => {
    render(
      <MemoryRouter>
        <FormsDataset />
      </MemoryRouter>
    );
    const dataset = screen.getByTestId('dataset');
    expect(dataset).toBeInTheDocument();
    expect(dataset).toHaveAttribute('data-config-id', 'forms');
  });

  it('passes "forms" as the configId text', () => {
    render(
      <MemoryRouter>
        <FormsDataset />
      </MemoryRouter>
    );
    expect(screen.getByText('Dataset: forms')).toBeInTheDocument();
  });
});
