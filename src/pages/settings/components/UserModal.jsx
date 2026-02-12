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
import { useApiStore } from '../../../store/apiStore';

/**
 * UserModal — polymorphic create/edit modal for users.
 *
 * @param {Object|null} user   — if provided, edit mode; otherwise create mode
 * @param {Function}    onClose
 * @param {Function}    onSave — called with formData; parent decides create vs update
 */
export default function UserModal({ user, onClose, onSave }) {
  const roles = useApiStore(s => s.roles);
  const isEdit = Boolean(user);

  const [formData, setFormData] = useState(() => ({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    role: user?.role || 'student',
    active: user?.active !== false,
  }));
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const update = (field, value) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEdit ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
      subtitle={isEdit ? user.email : 'L\'utilisateur se connectera via Microsoft OAuth'}
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary"
            icon={Save}
            loading={saving}
            onClick={handleSubmit}
          >
            {isEdit ? 'Mettre a jour' : 'Creer l\'utilisateur'}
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
                onChange={(e) => update('firstName', e.target.value)}
                placeholder="Prenom"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => update('lastName', e.target.value)}
                placeholder="Nom"
              />
            </FormField>
          </ContentGrid>

          <FormField label="Email Microsoft" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="email@epitech.eu"
            />
            <Muted>Doit correspondre a l'email Microsoft de l'utilisateur</Muted>
          </FormField>

          <FormField label="Role" required>
            <Select
              fullWidth
              required
              value={formData.role}
              onChange={(e) => update('role', e.target.value)}
            >
              {roles.map(r => (
                <option key={r._id || r.id} value={r._id || r.id}>{r.label || r.name}</option>
              ))}
            </Select>
          </FormField>

          <Checkbox
            label="Compte actif"
            checked={formData.active}
            onChange={(e) => update('active', e.target.checked)}
          />
        </Stack>
      </form>
    </Modal>
  );
}
