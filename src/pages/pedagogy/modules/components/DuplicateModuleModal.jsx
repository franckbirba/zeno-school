import React, { useState } from 'react';
import {
  Stack,
  Modal,
  LabelValue,
  ActionBar,
  Button,
  Alert,
  FormField,
  Select,
} from '../../../../components/ui';

function DuplicateModuleModal({ module, cursus, currentCursusId, onClose, onDuplicate }) {
  const [selectedCursusId, setSelectedCursusId] = useState('');

  const availableCursus = cursus.filter(c => c.id !== currentCursusId);

  const handleDuplicate = () => {
    if (selectedCursusId) {
      onDuplicate(selectedCursusId);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Dupliquer le module"
      size="md"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary-solid"
            onClick={handleDuplicate}
            disabled={!selectedCursusId}
          >
            Dupliquer
          </Button>
        </ActionBar>
      }
    >
      <Stack gap={4}>
        <LabelValue
          label="Module a dupliquer"
          value={`${module.code} - ${module.name}`}
        />

        <FormField label="Vers quel cursus dupliquer ?" required>
          <Select
            value={selectedCursusId}
            onChange={(e) => setSelectedCursusId(e.target.value)}
            fullWidth
          >
            <option value="">Selectionner un cursus</option>
            {availableCursus.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </Select>
        </FormField>

        {availableCursus.length === 0 && (
          <Alert variant="warning">
            Aucun autre cursus disponible. Creez un nouveau cursus pour pouvoir dupliquer ce module.
          </Alert>
        )}

        <Alert variant="info" title="Note">
          Le module sera copie avec toutes ses configurations (phases, TPs, soutenances, bareme de notation).
        </Alert>
      </Stack>
    </Modal>
  );
}

export default DuplicateModuleModal;
