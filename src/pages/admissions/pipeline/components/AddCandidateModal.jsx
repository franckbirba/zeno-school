import { useState } from 'react';
import { PROGRAMS, SOURCES } from '../../../../constants/admissionsConstants';
import {
  Modal,
  Stack,
  FormField,
  ActionBar,
  Button,
  Input,
  Select,
  Textarea,
} from '../../../../components/ui';

function AddCandidateModal({ onClose, onAdd, programs = PROGRAMS }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    program: programs[0]?.id || '',
    source: 'website',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData };
    // API expects notes as array of { content, author } objects
    if (payload.notes) {
      payload.notes = [{ content: payload.notes, author: 'Admissions' }];
    } else {
      delete payload.notes;
    }
    onAdd(payload);
    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Nouveau candidat"
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Prénom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="Prénom"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                placeholder="Nom"
              />
            </FormField>
          </div>

          <FormField label="Email" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="email@exemple.com"
            />
          </FormField>

          <FormField label="Téléphone">
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              placeholder="+225 XX XX XX XX XX"
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Programme" required>
              <Select
                required
                fullWidth
                value={formData.program}
                onChange={(e) => setFormData({...formData, program: e.target.value})}
                options={programs.map(p => ({ value: p.id, label: p.label }))}
              />
            </FormField>
            <FormField label="Source">
              <Select
                fullWidth
                value={formData.source}
                onChange={(e) => setFormData({...formData, source: e.target.value})}
                options={SOURCES.map(s => ({ value: s.id, label: s.label }))}
              />
            </FormField>
          </div>

          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              placeholder="Informations supplémentaires..."
            />
          </FormField>

          <ActionBar className="pt-3">
            <Button type="submit" variant="primary-solid" className="flex-1">
              Ajouter le candidat
            </Button>
            <Button type="button" variant="ghost" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>
    </Modal>
  );
}

export default AddCandidateModal;
