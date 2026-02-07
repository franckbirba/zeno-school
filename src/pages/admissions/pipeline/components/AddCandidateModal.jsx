import { useState } from 'react';
import { PROGRAMS, SOURCES } from '../../../../constants/admissionsConstants';
import {
  Modal,
  Stack,
  Grid,
  Label,
  ActionBar,
  Button,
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
    onAdd(formData);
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
          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Label>Prenom *</Label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </Stack>
            <Stack gap={1}>
              <Label>Nom *</Label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Label>Email *</Label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
            />
          </Stack>

          <Stack gap={1}>
            <Label>Telephone</Label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="+225 XX XX XX XX XX"
            />
          </Stack>

          <Grid columns={2} gap={4}>
            <Stack gap={1}>
              <Label>Programme *</Label>
              <select
                required
                value={formData.program}
                onChange={(e) => setFormData({...formData, program: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                {programs.map(p => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </Stack>
            <Stack gap={1}>
              <Label>Source</Label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({...formData, source: e.target.value})}
                className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              >
                {SOURCES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </Stack>
          </Grid>

          <Stack gap={1}>
            <Label>Notes</Label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              placeholder="Informations supplementaires..."
            />
          </Stack>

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
