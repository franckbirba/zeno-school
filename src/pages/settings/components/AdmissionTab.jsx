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
  Input,
  Button,
  IconButton,
  Alert,
  EmptyState,
  ActionBar,
  Title,
  Muted,
} from '../../../components/ui';
import {
  Settings as SettingsIcon,
  Globe,
  Mail,
  Plus,
  Save,
  Trash2,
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
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    loadQuizzes();
    loadCursus();
    loadSettings();
    loadEmailTemplates();
    loadResendDomains();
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
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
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
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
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
      alert('Veuillez selectionner un programme et un quiz');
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
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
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
        alert('Erreur lors de la sauvegarde de certains templates');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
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

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={14} className="text-blue-600" />
            <Stack gap={0}>
              <CardTitle>Quiz d'anglais</CardTitle>
              <CardDescription>Quiz obligatoire pour tous les candidats</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le quiz d'anglais">
              <Select
                fullWidth
                value={englishQuizId}
                onChange={(e) => setEnglishQuizId(e.target.value)}
              >
                <option value="">-- Aucun quiz selectionne --</option>
                {publishedQuizzes.map(q => (
                  <option key={q._id} value={q._id}>
                    {q.name} ({q.type}) - {q.questionCount || 0} questions
                  </option>
                ))}
              </Select>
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

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Email de confirmation</CardTitle>
              <CardDescription>Email envoye apres soumission du dossier</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le template email">
              <Select
                fullWidth
                value={submissionEmailTemplateId}
                onChange={(e) => setSubmissionEmailTemplateId(e.target.value)}
              >
                <option value="">-- Aucun template selectionne --</option>
                {emailTemplates.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name} {t.subject ? `- ${t.subject}` : ''}
                  </option>
                ))}
              </Select>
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
                  onChange={(e) => {
                    const localPart = resendFromEmail?.split('@')[0] || 'admission';
                    setResendFromEmail(localPart + '@' + e.target.value);
                  }}
                  className="w-1/2"
                >
                  <option value="">-- Selectionner un domaine --</option>
                  {resendDomains.map(domain => (
                    <option key={domain.id} value={domain.name}>
                      {domain.name}
                    </option>
                  ))}
                </Select>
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

      <Card bordered>
        <CardHeader>
          <Flex justify="between">
            <Flex gap={2}>
              <SettingsIcon size={14} className="text-violet-600" />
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
                      <Select
                        fullWidth
                        value={tq.program}
                        onChange={(e) => handleUpdateTechnicalQuiz(index, 'program', e.target.value)}
                      >
                        <option value="">-- Selectionner --</option>
                        {cursus.map(c => (
                          <option key={c._id} value={c.name}>{c.name}</option>
                        ))}
                      </Select>
                    </FormField>
                    <FormField label="Quiz">
                      <Select
                        fullWidth
                        value={tq.quizId._id || tq.quizId || ''}
                        onChange={(e) => handleUpdateTechnicalQuiz(index, 'quizId', e.target.value)}
                      >
                        <option value="">-- Selectionner --</option>
                        {publishedQuizzes.map(q => (
                          <option key={q._id} value={q._id}>
                            {q.name} ({q.type})
                          </option>
                        ))}
                      </Select>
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

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-purple-600" />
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
                <Select
                  value={pipelineEmailTemplates[stage.id] || ''}
                  onChange={(e) => setPipelineEmailTemplates({...pipelineEmailTemplates, [stage.id]: e.target.value})}
                  className="min-w-[250px]"
                >
                  <option value="">-- Aucun template --</option>
                  {emailTemplates.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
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
    </Stack>
  );
}
