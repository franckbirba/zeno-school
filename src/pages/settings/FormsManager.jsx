import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { useFormsStore } from '../../store/formsStore';
// UI Components
import {
  Page,
  PageHeader,
  SectionHeader,
  Stack,
  Flex,
  Inline,
  Center,
  CardTitle,
  Button,
  IconButton,
  Badge,
  Alert,
  DataList,
  Muted,
  Divider,
  ConfirmDialog,
  useConfirmDialog,
} from '../../components/ui';

export default function FormsManager() {
  const navigate = useNavigate();
  const {
    forms,
    deleteForm,
    toggleFormActive,
  } = useFormsStore();

  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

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

  const handleDelete = (formId) => {
    showConfirm({
      title: 'Supprimer le formulaire',
      message: 'Etes-vous sur de vouloir supprimer ce formulaire ?',
      variant: 'danger',
      onConfirm: () => deleteForm(formId),
    });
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
          icon={form.active ? EyeOff : Eye}
          onClick={() => toggleFormActive(form.id)}
          title={form.active ? 'Desactiver' : 'Activer'}
        />
        <IconButton
          icon={Edit2}
          variant="primary"
          onClick={() => navigate(`/forms-manager/${form.id}/edit`)}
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
        subtitle="Configurez les formulaires pour chaque profil utilisateur"
        actions={
          <Button icon={Plus} onClick={() => navigate('/forms-manager/new')}>
            Nouveau formulaire
          </Button>
        }
      />

      <Alert variant="info" icon={FileText}>
        <strong>Configuration des formulaires</strong>
        <br />
        Configurez les formulaires et copiez le Survey ID ici. Les formulaires seront affiches automatiquement dans les portails correspondants.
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

      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
