import React, { useState } from 'react';
import { useApiStore } from '../../../../store/apiStore';
import {
  Stack,
  Inline,
  ContentGrid,
  Button,
  FormField,
  Input,
  Select,
  Textarea,
  Modal,
} from '../../../../components/ui';

export default function AddContactModal({ onClose, onSave }) {
  const { students } = useApiStore();
  const [formData, setFormData] = useState({
    type: 'parent',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    linkedStudentId: '',
    company: '',
    position: '',
    tags: [],
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const newContact = {
      id: `contact_${Date.now()}`,
      ...formData,
      createdAt: new Date().toISOString(),
    };

    onSave(newContact);
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Ajouter un Contact"
      size="lg"
      footer={
        <Inline gap={2}>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary" onClick={handleSubmit}>Ajouter le Contact</Button>
        </Inline>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Type de contact */}
          <FormField label="Type de Contact" required>
            <Select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              fullWidth
            >
              <option value="parent">Parent</option>
              <option value="partner">Partenaire</option>
              <option value="lead">Lead</option>
              <option value="candidate">Candidat</option>
              <option value="alumni">Alumni</option>
              <option value="staff">Staff</option>
            </Select>
          </FormField>

          {/* Nom et Prenom */}
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
              />
            </FormField>
          </ContentGrid>

          {/* Email et Telephone */}
          <ContentGrid columns={2}>
            <FormField label="Email" required>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+225 XX XX XX XX XX"
              />
            </FormField>
          </ContentGrid>

          {/* Lien avec un etudiant (pour les parents) */}
          {formData.type === 'parent' && (
            <FormField label="Etudiant lie">
              <Select
                value={formData.linkedStudentId}
                onChange={(e) => setFormData({ ...formData, linkedStudentId: e.target.value })}
                fullWidth
              >
                <option value="">Selectionner un etudiant...</option>
                {students.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.firstName} {student.lastName} - {student.program}
                  </option>
                ))}
              </Select>
            </FormField>
          )}

          {/* Entreprise et Poste (pour les partenaires) */}
          {(formData.type === 'partner' || formData.type === 'staff') && (
            <ContentGrid columns={2}>
              <FormField label="Entreprise">
                <Input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                />
              </FormField>
              <FormField label="Poste">
                <Input
                  type="text"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </FormField>
            </ContentGrid>
          )}

          {/* Notes */}
          <FormField label="Notes">
            <Textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              placeholder="Notes additionnelles..."
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}
