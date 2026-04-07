/**
 * Alumni Portal - Experiences Page
 *
 * UX-compliant:
 * - "Add" action registered with datasetUIStore (Header renders the button)
 * - No raw HTML elements
 * - ConfirmInline for destructive actions
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Plus, Edit2, Trash2, Building2, MapPin, Calendar } from 'lucide-react';
import apiService from '../../../services/apiService';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Grid, Text, Muted, Badge, Button, EmptyState,
  FormField, Input, Textarea, Select, DateInput, ChipInput, SkillsChipInput,
  LoadingSpinner, Toast, useToast, ConfirmInline,
} from '../../../components/ui';

const CONTRACT_TYPES = [
  { value: 'CDI', label: 'CDI' }, { value: 'CDD', label: 'CDD' },
  { value: 'Stage', label: 'Stage' }, { value: 'Alternance', label: 'Alternance' },
  { value: 'Freelance', label: 'Freelance' }, { value: 'Interim', label: 'Interim' },
];

const emptyExp = { position: '', company: '', contractType: 'CDI', sector: '', location: '', country: '', startDate: '', endDate: '', isCurrent: false, description: '', skills: [] };

export default function AlumniExperiences() {
  const { toast, showToast } = useToast();
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | 'new' | expId
  const [form, setForm] = useState(emptyExp);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const { register, update, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  // Action handler for datasetUIStore (Header dispatches actions here)
  const handleHeaderAction = useCallback((action) => {
    if (action === 'add') {
      setForm(emptyExp);
      setEditing('new');
    }
  }, []);

  // Register with datasetUIStore for Header "Add" button
  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        label: 'Experiences',
        search: null,
        views: [],
        actions: {
          header: [
            { id: 'add', label: 'Ajouter', icon: 'Plus', variant: 'primary', handler: 'add' },
          ],
        },
      },
      filterConfigs: [],
      totalCount: 0,
      filteredCount: 0,
      onAction: handleHeaderAction,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  // Update counts when data changes
  useEffect(() => {
    if (!registeredRef.current) return;
    update({
      totalCount: experiences.length,
      filteredCount: experiences.length,
      onAction: handleHeaderAction,
    });
  }, [experiences.length, handleHeaderAction, update]);

  const fetchExperiences = async () => {
    try {
      const data = await apiService.get('/alumni-portal/experiences');
      setExperiences(Array.isArray(data) ? data : []);
    } catch { /* empty */ }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchExperiences(); }, []);

  const startEdit = (exp) => {
    setForm({
      position: exp.position || '', company: exp.company || '', contractType: exp.contractType || 'CDI',
      sector: exp.sector || '', location: exp.location || '', country: exp.country || '',
      startDate: exp.startDate ? exp.startDate.slice(0, 10) : '', endDate: exp.endDate ? exp.endDate.slice(0, 10) : '',
      isCurrent: exp.isCurrent || false, description: exp.description || '', skills: exp.skills || [],
    });
    setEditing(exp._id);
  };

  const handleSave = async () => {
    if (!form.position || !form.company) { showToast('Poste et entreprise requis', 'error'); return; }
    setSaving(true);
    try {
      if (editing === 'new') {
        await apiService.post('/alumni-portal/experiences', form);
        showToast('Experience ajoutee', 'success');
      } else {
        await apiService.put(`/alumni-portal/experiences/${editing}`, form);
        showToast('Experience mise a jour', 'success');
      }
      setEditing(null);
      setForm(emptyExp);
      fetchExperiences();
    } catch (error) {
      showToast('Erreur', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    try {
      await apiService.delete(`/alumni-portal/experiences/${id}`);
      setExperiences(prev => prev.filter(e => e._id !== id));
      setDeletingId(null);
      showToast('Experience supprimee', 'success');
    } catch { showToast('Erreur', 'error'); setDeletingId(null); }
  };

  const updateField = (f, v) => setForm(prev => ({ ...prev, [f]: v }));

  if (loading) {
    return <Page fillHeight><Flex justify="center" align="center" className="h-full"><LoadingSpinner size="lg" /></Flex></Page>;
  }

  return (
    <Page>
      <PageHeader
        title="Mes experiences"
        subtitle={`${experiences.length} experience${experiences.length !== 1 ? 's' : ''}`}
      />

      <Stack gap={3}>
        {/* Edit/Create Form */}
        {editing && (
          <Card className="border-primary-200">
            <CardHeader><CardTitle>{editing === 'new' ? 'Nouvelle experience' : 'Modifier'}</CardTitle></CardHeader>
            <CardContent>
              <Stack gap={3}>
                <Grid cols={2}>
                  <FormField label="Poste" required>
                    <ChipInput dataType="jobTitle" singleValue value={form.position ? [form.position] : []} onChange={v => updateField('position', v[0] || '')} placeholder="Poste..." />
                  </FormField>
                  <FormField label="Entreprise" required>
                    <ChipInput dataType="company" singleValue value={form.company ? [form.company] : []} onChange={v => updateField('company', v[0] || '')} placeholder="Entreprise..." />
                  </FormField>
                </Grid>
                <Grid cols={3}>
                  <FormField label="Type de contrat">
                    <Select value={form.contractType} onChange={e => updateField('contractType', e.target.value)} options={CONTRACT_TYPES} />
                  </FormField>
                  <FormField label="Secteur">
                    <ChipInput dataType="sector" singleValue value={form.sector ? [form.sector] : []} onChange={v => updateField('sector', v[0] || '')} />
                  </FormField>
                  <FormField label="Ville">
                    <ChipInput dataType="city" singleValue value={form.location ? [form.location] : []} onChange={v => updateField('location', v[0] || '')} />
                  </FormField>
                </Grid>
                <Grid cols={2}>
                  <FormField label="Date de debut">
                    <DateInput value={form.startDate} onChange={e => updateField('startDate', e.target.value)} />
                  </FormField>
                  <FormField label="Date de fin">
                    <DateInput value={form.endDate} onChange={e => updateField('endDate', e.target.value)} disabled={form.isCurrent} />
                  </FormField>
                </Grid>
                <FormField label="Description">
                  <Textarea value={form.description} onChange={e => updateField('description', e.target.value)} rows={3} placeholder="Missions, realisations..." />
                </FormField>
                <FormField label="Competences">
                  <SkillsChipInput value={form.skills} onChange={v => updateField('skills', v)} />
                </FormField>
                <Flex justify="end" gap={2}>
                  <Button variant="ghost" onClick={() => { setEditing(null); setForm(emptyExp); }}>Annuler</Button>
                  <Button variant="primary" onClick={handleSave} disabled={saving}>{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        )}

        {/* Experience List */}
        {experiences.length === 0 && !editing ? (
          <EmptyState
            icon={Building2}
            title="Aucune experience"
            description="Ajoutez vos experiences professionnelles pour ameliorer votre matching avec les offres."
            action={<Button variant="primary" icon={Plus} onClick={() => { setForm(emptyExp); setEditing('new'); }}>Ajouter une experience</Button>}
          />
        ) : (
          experiences.map(exp => (
            <Card key={exp._id}>
              <CardContent>
                <Flex justify="between" align="start">
                  <Stack gap={1} className="flex-1 min-w-0">
                    <Flex align="center" gap={2}>
                      <Text variant="value">{exp.position}</Text>
                      <Badge variant="default">{exp.contractType}</Badge>
                      {exp.isCurrent && <Badge variant="success">Actuel</Badge>}
                    </Flex>
                    <Flex gap={3} wrap>
                      <Muted className="text-xs inline-flex items-center gap-1"><Building2 size={11} /> {exp.company}</Muted>
                      {exp.location && <Muted className="text-xs inline-flex items-center gap-1"><MapPin size={11} /> {exp.location}</Muted>}
                      {exp.startDate && (
                        <Muted className="text-xs inline-flex items-center gap-1">
                          <Calendar size={11} /> {new Date(exp.startDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}
                          {exp.endDate ? ` — ${new Date(exp.endDate).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}` : ' — Present'}
                        </Muted>
                      )}
                    </Flex>
                    {(exp.skills || []).length > 0 && (
                      <Flex gap={1} wrap className="mt-1">
                        {exp.skills.map((s, i) => <Badge key={i} variant="info" className="text-xs">{s}</Badge>)}
                      </Flex>
                    )}
                  </Stack>
                  <Flex gap={1} className="shrink-0">
                    <Button variant="ghost" size="sm" icon={Edit2} onClick={() => startEdit(exp)} />
                    {deletingId === exp._id ? (
                      <ConfirmInline message="Supprimer ?" onConfirm={() => handleDelete(exp._id)} onCancel={() => setDeletingId(null)} />
                    ) : (
                      <Button variant="ghost" size="sm" icon={Trash2} className="text-red-500" onClick={() => setDeletingId(exp._id)} />
                    )}
                  </Flex>
                </Flex>
              </CardContent>
            </Card>
          ))
        )}
      </Stack>

      {toast && <Toast {...toast} />}
    </Page>
  );
}
