import React, { useState } from 'react';
import {
  Modal,
  ActionBar,
  Button,
  Stack,
  ContentGrid,
  FormField,
  Input,
  Select,
  Checkbox,
  Muted,
} from '../../../components/ui';
import { Save } from 'lucide-react';
import { ROLES } from './constants';

export default function AddUserModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'student',
    active: true
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAdd(formData);
      onClose();
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Nouvel utilisateur"
      subtitle="L'utilisateur se connectera via Microsoft OAuth"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary"
            icon={Save}
            loading={saving}
            onClick={handleSubmit}
          >
            Creer l'utilisateur
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="Prenom"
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
          </ContentGrid>

          <FormField label="Email Microsoft" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="email@epitech.eu"
            />
            <Muted>Doit correspondre a l'email Microsoft de l'utilisateur</Muted>
          </FormField>

          <FormField label="Role" required>
            <Select
              fullWidth
              required
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              {ROLES.map(r => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </Select>
          </FormField>

          <Checkbox
            label="Compte actif"
            checked={formData.active}
            onChange={(e) => setFormData({...formData, active: e.target.checked})}
          />
        </Stack>
      </form>
    </Modal>
  );
}
