import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PROGRAMS, SOURCES } from '../../../../constants/admissionsConstants';
import { useApiStore } from '../../../../store/apiStore';
import { FormLayout } from '../../../../components/layouts';
import {
  Stack,
  FormField,
  Input,
  Select,
  SearchableSelect,
  Textarea,
} from '../../../../components/ui';

function AddCandidateModal() {
  const navigate = useNavigate();
  const { addCandidate: addCandidateApi, campaigns, fetchCampaigns } = useApiStore();
  const programs = PROGRAMS;

  // Load campaigns for the selector
  useState(() => {
    if (!campaigns || campaigns.length === 0) fetchCampaigns();
  });

  const activeCampaigns = (campaigns || []).filter(c => c.status === 'active');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    program: programs[0]?.id || '',
    source: 'website',
    campaignId: '',
    notes: ''
  });

  const handleSubmit = () => {
    const payload = { ...formData };
    // API expects notes as array of { content, author } objects
    if (payload.notes) {
      payload.notes = [{ content: payload.notes, author: 'Admissions' }];
    } else {
      delete payload.notes;
    }
    addCandidateApi(payload);
    navigate('/admissions');
  };

  return (
    <FormLayout
      title="Nouveau candidat"
      backPath="/admissions"
      onSubmit={handleSubmit}
      submitLabel="Ajouter"
    >
      <div className="grid grid-cols-2 gap-4">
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

      <FormField label="Telephone">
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

      {activeCampaigns.length > 0 && (
        <FormField label="Campagne">
          <SearchableSelect
            value={formData.campaignId}
            onChange={(val) => setFormData({...formData, campaignId: val})}
            options={[
              { value: '', label: 'Aucune campagne' },
              ...activeCampaigns.map(c => ({ value: c._id, label: c.name })),
            ]}
            placeholder="Associer a une campagne..."
          />
        </FormField>
      )}

      <FormField label="Notes">
        <Textarea
          value={formData.notes}
          onChange={(e) => setFormData({...formData, notes: e.target.value})}
          rows={3}
          placeholder="Informations supplementaires..."
        />
      </FormField>
    </FormLayout>
  );
}

export default AddCandidateModal;
