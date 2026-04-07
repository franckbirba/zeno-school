import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { apiUrl } from '../../../config/api';
import {
  Stack,
  Flex,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  ContentGrid,
  FormField,
  Select,
  SearchableSelect,
  Input,
  Button,
  IconButton,
  Alert,
  EmptyState,
  ActionBar,
  Title,
  Muted,
  Toast,
  useToast,
} from '../../../components/ui';
import {
  Settings as SettingsIcon,
  Globe,
  Mail,
  Plus,
  Save,
  Trash2,
  FileText,
} from 'lucide-react';
import { PIPELINE_STAGES } from './constants';

export default function AdmissionTab() {
  const [quizzes, setQuizzes] = useState([]);
  const [cursus, setCursus] = useState([]);
  const [settings, setAppSettings] = useState(null);
  const [englishQuizId, setEnglishQuizId] = useState('');
  const [technicalQuizzes, setTechnicalQuizzes] = useState([]);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [submissionEmailTemplateId, setSubmissionEmailTemplateId] = useState('');
  const [pipelineEmailTemplates, setPipelineEmailTemplates] = useState({});
  const [resendFromEmail, setResendFromEmail] = useState('');
  const [resendDomains, setResendDomains] = useState([]);
  const [admissionFormId, setAdmissionFormId] = useState('');
  const [publishedForms, setPublishedForms] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { token } = useAuthStore();
  const { toastProps, showToast } = useToast();

  useEffect(() => {
    loadQuizzes();
    loadCursus();
    loadSettings();
    loadEmailTemplates();
    loadResendDomains();
    loadPublishedForms();
  }, []);

  const loadQuizzes = async () => {
    try {
      const response = await fetch(apiUrl('quizzes'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setQuizzes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
    }
  };

  const loadCursus = async () => {
    try {
      const response = await fetch(apiUrl('cursus/public'));
      if (response.ok) {
        const data = await response.json();
        setCursus(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading cursus:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const response = await fetch(apiUrl('settings'));
      if (response.ok) {
        const data = await response.json();
        setAppSettings(data);
        setEnglishQuizId(data.admission?.englishQuizId?._id || data.admission?.englishQuizId || '');
        setTechnicalQuizzes(data.admission?.technicalQuizzes || []);
        setSubmissionEmailTemplateId(data.admission?.submissionEmailTemplateId?._id || data.admission?.submissionEmailTemplateId || '');
        setPipelineEmailTemplates(data.admission?.pipelineEmailTemplates || {});
        setResendFromEmail(data.admission?.resendFromEmail || '');
        setAdmissionFormId(data.admission?.admissionFormId?._id || data.admission?.admissionFormId || '');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadEmailTemplates = async () => {
    try {
      const response = await fetch(apiUrl('message-templates'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const templates = data.templates || data;
        const emailTpls = Array.isArray(templates) ? templates.filter(t => t.type === 'email') : [];
        setEmailTemplates(emailTpls);
      }
    } catch (error) {
      console.error('Error loading email templates:', error);
    }
  };

  const loadResendDomains = async () => {
    try {
      const response = await fetch(apiUrl('resend/domains'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setResendDomains(data.domains || []);
      }
    } catch (error) {
      console.error('Error loading Resend domains:', error);
    }
  };

  const loadPublishedForms = async () => {
    try {
      const response = await fetch(apiUrl('forms?status=published'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setPublishedForms(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading forms:', error);
    }
  };

  const handleSaveAdmissionForm = async () => {
    setSaving(true);
    try {
      const response = await fetch(apiUrl('settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          admission: {
            ...settings?.admission,
            admissionFormId,
          }
        })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        showToast('Erreur lors de la sauvegarde', 'error');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEnglishQuiz = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const response = await fetch(apiUrl('settings/admission/english-quiz'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quizId: englishQuizId })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        showToast('Erreur lors de la sauvegarde', 'error');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmailTemplate = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const response = await fetch(apiUrl('settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          admission: {
            ...settings?.admission,
            submissionEmailTemplateId,
            resendFromEmail
          }
        })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        showToast('Erreur lors de la sauvegarde', 'error');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTechnicalQuiz = () => {
    setTechnicalQuizzes([...technicalQuizzes, { program: '', quizId: '' }]);
  };

  const handleUpdateTechnicalQuiz = (index, field, value) => {
    const updated = [...technicalQuizzes];
    updated[index][field] = value;
    setTechnicalQuizzes(updated);
  };

  const handleRemoveTechnicalQuiz = (index) => {
    setTechnicalQuizzes(technicalQuizzes.filter((_, i) => i !== index));
  };

  const handleSaveTechnicalQuiz = async (index) => {
    const quiz = technicalQuizzes[index];
    if (!quiz.program || !quiz.quizId) {
      showToast('Veuillez selectionner un programme et un quiz', 'warning');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(apiUrl('settings/admission/technical-quiz'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ program: quiz.program, quizId: quiz.quizId._id || quiz.quizId })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        showToast('Erreur lors de la sauvegarde', 'error');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePipelineTemplates = async () => {
    setSaving(true);
    try {
      const promises = Object.entries(pipelineEmailTemplates).map(([stage, templateId]) =>
        fetch(apiUrl('settings/admission/pipeline-template'), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ stage, templateId: templateId || null })
        })
      );

      const results = await Promise.all(promises);

      if (results.every(r => r.ok)) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        showToast('Erreur lors de la sauvegarde de certains templates', 'error');
      }
    } catch (error) {
      console.error('Error saving:', error);
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const publishedQuizzes = quizzes.filter(q => q.status === 'published');

  return (
    <Stack gap={6}>
      {saveSuccess && (
        <Alert variant="success">Configuration enregistree avec succes !</Alert>
      )}

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <FileText size={18} className="text-violet-600" />
            <Stack gap={0}>
              <CardTitle>Formulaire d'inscription</CardTitle>
              <CardDescription>Formulaire affiche aux candidats sur le portail d'admission (etape 1)</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le formulaire d'inscription">
              <SearchableSelect
                className="w-full"
                value={admissionFormId}
                onChange={(val) => setAdmissionFormId(val)}
                options={publishedForms
                  .filter(f => f.mode === 'form')
                  .map(f => ({
                    value: f._id,
                    label: `${f.title}${f.context ? ` (${f.context})` : ''} — ${f.pages?.length || 0} etape(s)`,
                  }))}
                placeholder="-- Formulaire par defaut (code en dur) --"
                searchPlaceholder="Rechercher un formulaire..."
              />
            </FormField>
            <Muted>
              Creez et publiez un formulaire dans Marketing → Formulaires, puis associez-le ici.
              Le formulaire remplacera le formulaire de preinscription actuel sur le portail candidat.
            </Muted>

            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={handleSaveAdmissionForm}
            >
              Enregistrer le formulaire d'inscription
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={18} className="text-blue-600" />
            <Stack gap={0}>
              <CardTitle>Quiz d'anglais</CardTitle>
              <CardDescription>Quiz obligatoire pour tous les candidats</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le quiz d'anglais">
              <SearchableSelect
                className="w-full"
                value={englishQuizId}
                onChange={(val) => setEnglishQuizId(val)}
                options={publishedQuizzes.map(q => ({ value: q._id, label: `${q.name} (${q.type}) - ${q.questionCount || 0} questions` }))}
                placeholder="-- Aucun quiz selectionne --"
                searchPlaceholder="Rechercher un quiz..."
              />
            </FormField>

            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={!englishQuizId}
              onClick={handleSaveEnglishQuiz}
            >
              Enregistrer le quiz d'anglais
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={18} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Email de confirmation</CardTitle>
              <CardDescription>Email envoye apres soumission du dossier</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le template email">
              <SearchableSelect
                className="w-full"
                value={submissionEmailTemplateId}
                onChange={(val) => setSubmissionEmailTemplateId(val)}
                options={emailTemplates.map(t => ({ value: t._id, label: `${t.name}${t.subject ? ` - ${t.subject}` : ''}` }))}
                placeholder="-- Aucun template selectionne --"
                searchPlaceholder="Rechercher un template..."
              />
            </FormField>

            <FormField label="Email d'expediteur (From)">
              <Flex gap={2}>
                <Input
                  type="text"
                  value={resendFromEmail?.split('@')[0] || ''}
                  onChange={(e) => {
                    const localPart = e.target.value;
                    const domain = resendFromEmail?.split('@')[1] || resendDomains[0]?.name || '';
                    setResendFromEmail(localPart + '@' + domain);
                  }}
                  placeholder="admission"
                  className="flex-1"
                />
                <Select
                  value={resendFromEmail?.split('@')[1] || ''}
                  onChange={(val) => {
                    const localPart = resendFromEmail?.split('@')[0] || 'admission';
                    setResendFromEmail(localPart + '@' + val);
                  }}
                  options={[
                    { value: '', label: '-- Selectionner un domaine --' },
                    ...resendDomains.map(domain => ({ value: domain.name, label: domain.name })),
                  ]}
                  className="w-1/2"
                />
              </Flex>
              <Muted>Email d'expediteur pour les emails d'admission</Muted>
            </FormField>

            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={!submissionEmailTemplateId}
              onClick={handleSaveEmailTemplate}
            >
              Enregistrer la configuration email
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex justify="between">
            <Flex gap={2}>
              <SettingsIcon size={18} className="text-violet-600" />
              <Stack gap={0}>
                <CardTitle>Quiz techniques</CardTitle>
                <CardDescription>Configuration des quiz par programme</CardDescription>
              </Stack>
            </Flex>
            <Button variant="primary" icon={Plus} size="sm" onClick={handleAddTechnicalQuiz}>
              Ajouter
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={2}>
            {technicalQuizzes.map((tq, index) => (
              <Card key={index} bordered>
                <Flex gap={3}>
                  <ContentGrid columns={2} className="flex-1">
                    <FormField label="Programme">
                      <SearchableSelect
                        className="w-full"
                        value={tq.program}
                        onChange={(val) => handleUpdateTechnicalQuiz(index, 'program', val)}
                        options={cursus.map(c => ({ value: c.name, label: c.name }))}
                        placeholder="-- Selectionner --"
                        searchPlaceholder="Rechercher un programme..."
                      />
                    </FormField>
                    <FormField label="Quiz">
                      <SearchableSelect
                        className="w-full"
                        value={tq.quizId._id || tq.quizId || ''}
                        onChange={(val) => handleUpdateTechnicalQuiz(index, 'quizId', val)}
                        options={publishedQuizzes.map(q => ({ value: q._id, label: `${q.name} (${q.type})` }))}
                        placeholder="-- Selectionner --"
                        searchPlaceholder="Rechercher un quiz..."
                      />
                    </FormField>
                  </ContentGrid>
                  <Flex gap={2}>
                    <IconButton
                      icon={Save}
                      variant="primary"
                      onClick={() => handleSaveTechnicalQuiz(index)}
                      disabled={saving}
                    />
                    <IconButton
                      icon={Trash2}
                      variant="danger-ghost"
                      onClick={() => handleRemoveTechnicalQuiz(index)}
                    />
                  </Flex>
                </Flex>
              </Card>
            ))}

            {technicalQuizzes.length === 0 && (
              <EmptyState
                title="Aucun quiz technique configure"
                description="Cliquez sur 'Ajouter' pour commencer"
              />
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={18} className="text-purple-600" />
            <Stack gap={0}>
              <CardTitle>Templates email par etape</CardTitle>
              <CardDescription>Associez un template email a chaque colonne du pipeline</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={2}>
            {PIPELINE_STAGES.map(stage => (
              <Flex key={stage.id} justify="between" className="py-2 border-b border-gray-100 last:border-0">
                <Stack gap={0}>
                  <Title>{stage.label}</Title>
                  <Muted>{stage.description}</Muted>
                </Stack>
                <SearchableSelect
                  value={pipelineEmailTemplates[stage.id] || ''}
                  onChange={(val) => setPipelineEmailTemplates({...pipelineEmailTemplates, [stage.id]: val})}
                  className="min-w-[250px]"
                  options={emailTemplates.map(t => ({ value: t._id, label: t.name }))}
                  placeholder="-- Aucun template --"
                  searchPlaceholder="Rechercher un template..."
                />
              </Flex>
            ))}
          </Stack>

          <ActionBar align="left" className="mt-4">
            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={handleSavePipelineTemplates}
            >
              Enregistrer tous les templates
            </Button>
          </ActionBar>
        </CardContent>
      </Card>
      <Toast {...toastProps} />
    </Stack>
  );
}
