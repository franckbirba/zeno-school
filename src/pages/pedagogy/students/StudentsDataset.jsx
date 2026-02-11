import React from 'react';
import { Dataset } from '../../../components/dataset';

// Import existing modals
import { Modal, FormField, Input, Select, Button, ActionBar, Stack, ContentGrid, Title, Divider } from '../../../components/ui';
import { useApiStore } from '../../../store/apiStore';
import { useState } from 'react';

/**
 * Add/Edit Student Modal - reused from existing Students page
 */
function AddEditStudentModal({ isOpen, data: student, onClose, onSave }) {
  const { promotions } = useApiStore();
  const [formData, setFormData] = useState(student || {
    firstName: '', lastName: '', email: '', phone: '', address: '', birthDate: '',
    promotionId: '', status: 'active', tuitionTotal: 3000000, tuitionPaid: 0,
    tuitionStatus: 'late', emergencyContact: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={student ? 'Modifier l\'etudiant' : 'Nouvel etudiant'}
      size="lg"
      footer={
        <ActionBar>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button variant="primary-solid" onClick={handleSubmit}>
            {student ? 'Enregistrer' : 'Creer'}
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          <Stack gap={4}>
            <Title>Informations personnelles</Title>
            <ContentGrid columns={2}>
              <FormField label="Prenom" required>
                <Input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => handleChange('firstName', e.target.value)}
                  placeholder="Jean"
                />
              </FormField>
              <FormField label="Nom" required>
                <Input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => handleChange('lastName', e.target.value)}
                  placeholder="Kouassi"
                />
              </FormField>
              <FormField label="Email" required>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="jean@epitech.ci"
                />
              </FormField>
              <FormField label="Telephone" required>
                <Input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+225 07 00 00 00"
                />
              </FormField>
              <FormField label="Date de naissance" required>
                <Input
                  type="date"
                  required
                  value={formData.birthDate}
                  onChange={(e) => handleChange('birthDate', e.target.value)}
                />
              </FormField>
              <FormField label="Promotion" required>
                <Select
                  required
                  value={formData.promotionId}
                  onChange={(e) => handleChange('promotionId', e.target.value)}
                >
                  <option value="">Selectionner</option>
                  {promotions.map(p => <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>)}
                </Select>
              </FormField>
            </ContentGrid>
            <FormField label="Adresse" required>
              <Input
                type="text"
                required
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                placeholder="Cocody, Abidjan"
              />
            </FormField>
          </Stack>

          <Divider />

          <Stack gap={4}>
            <Title>Statut</Title>
            <ContentGrid columns={2}>
              <FormField label="Statut">
                <Select value={formData.status} onChange={(e) => handleChange('status', e.target.value)}>
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                  <option value="suspended">Suspendu</option>
                </Select>
              </FormField>
              <FormField label="Statut paiement">
                <Select value={formData.tuitionStatus} onChange={(e) => handleChange('tuitionStatus', e.target.value)}>
                  <option value="paid">Solde</option>
                  <option value="partial">Partiel</option>
                  <option value="late">En retard</option>
                </Select>
              </FormField>
            </ContentGrid>
          </Stack>
        </Stack>
      </form>
    </Modal>
  );
}

/**
 * StudentsDataset - Students page using the generic Dataset component
 *
 * This demonstrates how to use the Dataset component with modals
 */
export default function StudentsDataset() {
  return (
    <Dataset
      configId="students"
      modals={{
        AddEditStudentModal,
      }}
    />
  );
}
