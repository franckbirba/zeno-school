/**
 * Partner Portal - Job Offer Form (Create / Edit)
 *
 * Uses design system components: FormField, Input, Select, Textarea, ChipInput.
 * Auto-fills company and contact from partner profile.
 */

import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Grid,
  FormField,
  Input,
  Select,
  Textarea,
  DateInput,
  SkillsChipInput,
  ChipInput,
  Button,
  LoadingSpinner,
  Toast,
  useToast,
} from '../../../components/ui';

const TYPE_OPTIONS = [
  { value: 'internship', label: 'Stage' },
  { value: 'alternance', label: 'Alternance' },
  { value: 'cdi', label: 'CDI' },
  { value: 'cdd', label: 'CDD' },
  { value: 'freelance', label: 'Freelance' },
];

const emptyForm = {
  title: '',
  description: '',
  type: 'internship',
  sector: 'Tech / IT',
  location: 'Abidjan',
  salary: '',
  duration: '',
  deadline: '',
  requirements: [],
};

export default function PartnerJobOfferForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toastProps, showToast } = useToast();
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    const fetchOffer = async () => {
      try {
        const data = await apiService.get(`/partner-portal/job-offers/${id}`);
        setForm({
          title: data.title || '',
          description: data.description || '',
          type: data.type || 'internship',
          sector: data.sector || 'Tech / IT',
          location: data.location || '',
          salary: data.salary || '',
          duration: data.duration || '',
          deadline: data.deadline ? data.deadline.slice(0, 10) : '',
          requirements: data.requirements || [],
        });
      } catch (error) {
        showToast('Offre introuvable', 'error');
        navigate('/partner-portal/job-offers');
      } finally {
        setLoading(false);
      }
    };
    fetchOffer();
  }, [id]);

  const updateField = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      showToast('Titre et description sont obligatoires', 'error');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form };
      if (payload.deadline) payload.deadline = new Date(payload.deadline).toISOString();
      else delete payload.deadline;

      if (isEdit) {
        await apiService.put(`/partner-portal/job-offers/${id}`, payload);
        showToast('Offre mise a jour', 'success');
      } else {
        await apiService.post('/partner-portal/job-offers', payload);
        showToast('Offre soumise pour validation', 'success');
      }
      setTimeout(() => navigate('/partner-portal/job-offers'), 500);
    } catch (error) {
      showToast(error.response?.data?.error || 'Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={isEdit ? 'Modifier l\'offre' : 'Nouvelle offre d\'emploi'}
        subtitle={isEdit ? 'Modifiez les informations de votre offre' : 'Votre offre sera soumise a validation avant publication'}
        actions={
          <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/partner-portal/job-offers')}>
            Retour
          </Button>
        }
      />

      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Main info */}
          <Card>
            <CardHeader><CardTitle>Informations generales</CardTitle></CardHeader>
            <CardContent>
              <Stack gap={3}>
                <FormField label="Titre" required>
                  <Input
                    placeholder="Ex: Developpeur Full-Stack Junior"
                    value={form.title}
                    onChange={e => updateField('title', e.target.value)}
                  />
                </FormField>

                <Grid cols={2}>
                  <FormField label="Type de contrat">
                    <Select
                      value={form.type}
                      onChange={e => updateField('type', e.target.value)}
                      options={TYPE_OPTIONS}
                    />
                  </FormField>
                  <FormField label="Secteur">
                    <ChipInput
                      dataType="sector"
                      singleValue
                      value={form.sector ? [form.sector] : []}
                      onChange={(v) => updateField('sector', v[0] || '')}
                      placeholder="Secteur d'activite..."
                    />
                  </FormField>
                </Grid>

                <FormField label="Description" required>
                  <Textarea
                    placeholder="Decrivez le poste, les missions, l'environnement de travail..."
                    value={form.description}
                    onChange={e => updateField('description', e.target.value)}
                    rows={5}
                  />
                </FormField>
              </Stack>
            </CardContent>
          </Card>

          {/* Details */}
          <Card>
            <CardHeader><CardTitle>Details</CardTitle></CardHeader>
            <CardContent>
              <Stack gap={3}>
                <Grid cols={2}>
                  <FormField label="Localisation">
                    <ChipInput
                      dataType="city"
                      singleValue
                      value={form.location ? [form.location] : []}
                      onChange={(v) => updateField('location', v[0] || '')}
                      placeholder="Ville..."
                    />
                  </FormField>
                  <FormField label="Remuneration">
                    <Input placeholder="Ex: 300 000 FCFA/mois" value={form.salary} onChange={e => updateField('salary', e.target.value)} />
                  </FormField>
                  <FormField label="Duree">
                    <Input placeholder="Ex: 6 mois" value={form.duration} onChange={e => updateField('duration', e.target.value)} />
                  </FormField>
                </Grid>

                <FormField label="Date limite de candidature">
                  <DateInput value={form.deadline} onChange={e => updateField('deadline', e.target.value)} />
                </FormField>
              </Stack>
            </CardContent>
          </Card>

          {/* Requirements */}
          <Card>
            <CardHeader><CardTitle>Competences requises</CardTitle></CardHeader>
            <CardContent>
              <FormField label="Ajoutez les competences recherchees (max 20)">
                <SkillsChipInput
                  value={form.requirements}
                  onChange={(v) => updateField('requirements', v)}
                  placeholder="Rechercher une competence..."
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Submit */}
          <Flex justify="end" gap={2}>
            <Button variant="ghost" type="button" onClick={() => navigate('/partner-portal/job-offers')}>Annuler</Button>
            <Button variant="primary" icon={Save} type="submit" disabled={saving}>
              {saving ? 'Enregistrement...' : isEdit ? 'Enregistrer' : 'Soumettre pour validation'}
            </Button>
          </Flex>
        </Stack>
      </form>

      {toastProps && <Toast {...toastProps} />}
    </Page>
  );
}
