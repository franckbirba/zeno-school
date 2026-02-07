import React, { useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Eye, EyeOff, Save, ExternalLink } from 'lucide-react';
import { useFormsStore } from '../../store/formsStore';
import FormbricksForm from '../shared/FormbricksForm';

// UI Components
import {
  Page,
  PageHeader,
  SectionHeader,
  Stack,
  Flex,
  Inline,
  Center,
  ContentGrid,
  CardTitle,
  Modal,
  Button,
  IconButton,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Badge,
  Alert,
  DataList,
  Muted,
  ActionBar,
  Divider
} from '../../components/ui';

export default function FormsManager() {
  const {
    forms,
    addForm,
    updateForm,
    deleteForm,
    toggleFormActive,
  } = useFormsStore();

  const [editingForm, setEditingForm] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [previewForm, setPreviewForm] = useState(null);

  const [formData, setFormData] = useState({
    surveyId: '',
    moodleQuizId: '',
    title: '',
    description: '',
    context: 'admission',
    targetRole: 'candidate',
    active: true,
    order: 1,
    required: false,
  });

  const contexts = [
    { value: 'admission', label: 'Preinscription' },
    { value: 'enrollment', label: 'Inscription definitive' },
    { value: 'satisfaction', label: 'Satisfaction' },
    { value: 'campus_life', label: 'Vie du campus' },
    { value: 'feedback', label: 'Feedback general' },
    { value: 'evaluation', label: 'Evaluation' },
    { value: 'survey', label: 'Sondage divers' },
  ];

  const roles = [
    { value: 'candidate', label: 'Candidat' },
    { value: 'student', label: 'Etudiant' },
    { value: 'alumni', label: 'Alumni' },
    { value: 'staff', label: 'Personnel' },
  ];

  const handleEdit = (form) => {
    setEditingForm(form.id);
    setFormData({
      surveyId: form.surveyId,
      moodleQuizId: form.moodleQuizId || '',
      title: form.title,
      description: form.description,
      context: form.context,
      targetRole: form.targetRole,
      active: form.active,
      order: form.order,
      required: form.required,
    });
    setShowAddForm(true);
  };

  const handleSave = () => {
    if (editingForm) {
      updateForm(editingForm, formData);
      setEditingForm(null);
    } else {
      addForm(formData);
    }
    setShowAddForm(false);
    resetFormData();
  };

  const handleCancel = () => {
    setEditingForm(null);
    setShowAddForm(false);
    resetFormData();
  };

  const resetFormData = () => {
    setFormData({
      surveyId: '',
      moodleQuizId: '',
      title: '',
      description: '',
      context: 'admission',
      targetRole: 'candidate',
      active: true,
      order: 1,
      required: false,
    });
  };

  const handleDelete = (formId) => {
    if (window.confirm('Etes-vous sur de vouloir supprimer ce formulaire ?')) {
      deleteForm(formId);
    }
  };

  const groupedForms = forms.reduce((acc, form) => {
    if (!acc[form.targetRole]) {
      acc[form.targetRole] = [];
    }
    acc[form.targetRole].push(form);
    return acc;
  }, {});

  const renderFormItem = (form, index) => (
    <Flex
      key={form.id}
      justify="between"
      align="start"
      gap={4}
      className={`p-4 ${!form.active ? 'opacity-60' : ''}`}
    >
      <Stack gap={2} className="flex-1">
        <Inline gap={3}>
          <CardTitle>{form.title}</CardTitle>
          {form.required && (
            <Badge variant="error">Obligatoire</Badge>
          )}
          {form.active ? (
            <Badge variant="success" dot>Actif</Badge>
          ) : (
            <Badge variant="default" dot>Inactif</Badge>
          )}
        </Inline>

        <Muted>{form.description}</Muted>

        <Inline gap={4}>
          <Muted className="font-mono">
            {form.surveyId || 'Pas de Survey ID'}
          </Muted>
          <Muted>Contexte: {contexts.find(c => c.value === form.context)?.label}</Muted>
          <Muted>Ordre: #{form.order}</Muted>
        </Inline>
      </Stack>

      <Inline gap={1}>
        <IconButton
          icon={Eye}
          onClick={() => setPreviewForm(form)}
          disabled={!form.surveyId}
          title="Previsualiser"
        />
        <IconButton
          icon={form.active ? EyeOff : Eye}
          onClick={() => toggleFormActive(form.id)}
          title={form.active ? 'Desactiver' : 'Activer'}
        />
        <IconButton
          icon={Edit2}
          variant="primary"
          onClick={() => handleEdit(form)}
          title="Modifier"
        />
        <IconButton
          icon={Trash2}
          variant="danger-ghost"
          onClick={() => handleDelete(form.id)}
          title="Supprimer"
        />
      </Inline>
    </Flex>
  );

  return (
    <Page>
      <PageHeader
        title="Gestion des formulaires"
        subtitle="Configurez les formulaires Formbricks pour chaque profil utilisateur"
        actions={
          <Button icon={Plus} onClick={() => setShowAddForm(true)}>
            Nouveau formulaire
          </Button>
        }
      />

      <Alert variant="info" icon={FileText}>
        <strong>Configuration des formulaires</strong>
        <br />
        Pour chaque formulaire, creez-le d'abord dans{' '}
        <a href="http://localhost:3002" target="_blank" rel="noopener noreferrer" className="text-primary-600 font-medium hover:underline">
          Formbricks
        </a>
        , puis copiez le Survey ID ici. Les formulaires seront affiches automatiquement dans les portails correspondants.
      </Alert>

      <Divider />

      <Stack gap={6}>
        {Object.entries(groupedForms).map(([role, roleForms]) => {
          const roleLabel = roles.find(r => r.value === role)?.label || role;

          return (
            <Stack key={role} gap={0}>
              <SectionHeader
                title={`Formulaires pour : ${roleLabel}`}
                subtitle={`${roleForms.length} formulaire(s)`}
              />

              {roleForms.length === 0 ? (
                <Center className="py-8">
                  <Muted>Aucun formulaire configure pour ce profil</Muted>
                </Center>
              ) : (
                <DataList
                  data={roleForms}
                  renderItem={renderFormItem}
                  emptyMessage="Aucun formulaire configure pour ce profil"
                  emptyIcon={FileText}
                  pageSize={10}
                />
              )}
            </Stack>
          );
        })}
      </Stack>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showAddForm}
        onClose={handleCancel}
        title={editingForm ? 'Modifier le formulaire' : 'Nouveau formulaire'}
        size="lg"
        footer={
          <ActionBar>
            <Button variant="ghost" onClick={handleCancel}>
              Annuler
            </Button>
            <Button
              variant="primary-solid"
              icon={Save}
              onClick={handleSave}
              disabled={!formData.title || !formData.surveyId}
            >
              Enregistrer
            </Button>
          </ActionBar>
        }
      >
        <Stack gap={4}>
          <FormField label="Titre du formulaire" required>
            <Input
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Ex: Formulaire de preinscription"
            />
          </FormField>

          <FormField label="Survey ID Formbricks" required>
            <Flex gap={2}>
              <Input
                value={formData.surveyId}
                onChange={(e) => setFormData({ ...formData, surveyId: e.target.value })}
                placeholder="cmk7hux1a000hmr01uebr9air"
                className="flex-1 font-mono text-sm"
              />
              <Button
                variant="ghost"
                icon={ExternalLink}
                onClick={() => window.open('http://localhost:3002', '_blank')}
              >
                Formbricks
              </Button>
            </Flex>
          </FormField>

          <FormField label="ID Quiz Moodle (optionnel)">
            <Input
              value={formData.moodleQuizId}
              onChange={(e) => setFormData({ ...formData, moodleQuizId: e.target.value })}
              placeholder="3"
              className="font-mono text-sm"
            />
            <Muted className="mt-1">
              Si un test Moodle est associe a ce formulaire, indiquez l'ID du quiz
            </Muted>
          </FormField>

          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description du formulaire"
              rows={2}
            />
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Contexte" required>
              <Select
                value={formData.context}
                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                fullWidth
              >
                {contexts.map(ctx => (
                  <option key={ctx.value} value={ctx.value}>{ctx.label}</option>
                ))}
              </Select>
            </FormField>

            <FormField label="Profil cible" required>
              <Select
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                fullWidth
              >
                {roles.map(role => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </Select>
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Ordre d'affichage">
              <Input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                min="1"
              />
            </FormField>

            <Stack gap={2} className="pt-6">
              <Checkbox
                label="Actif"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
              />
              <Checkbox
                label="Obligatoire"
                checked={formData.required}
                onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
              />
            </Stack>
          </ContentGrid>
        </Stack>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewForm}
        onClose={() => setPreviewForm(null)}
        title={previewForm?.title}
        subtitle={previewForm?.description}
        size="xl"
      >
        {previewForm && (
          <FormbricksForm
            surveyId={previewForm.surveyId}
            userId="preview_user"
            attributes={{ mode: 'preview' }}
          />
        )}
      </Modal>
    </Page>
  );
}
