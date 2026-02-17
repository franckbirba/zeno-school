import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mail, MessageCircle, AtSign, Eye, Save, ChevronDown, ChevronUp, X, Search
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api.js';
import {
  Page,
  PageHeader,
  FormField,
  Input,
  Select,
  SearchableSelect,
  Textarea,
  RadioGroup,
  RichTextEditor,
  Card,
  Stack,
  Flex,
  Muted,
  Title,
  Button,
  IconButton,
  Badge,
  Alert,
  LoadingState,
  ChipInput,
} from '../../../components/ui';

export default function TemplateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    type: 'whatsapp',
    categories: [],
    subject: '',
    message: '',
  });
  const [templateVariables, setTemplateVariables] = useState([]);
  const [showVariables, setShowVariables] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [variableSearch, setVariableSearch] = useState('');

  // Categories (as simple strings for ChipInput)
  const TEMPLATE_CATEGORIES = [
    'Admission',
    'Contrats',
    'Documents',
    'Paiement',
    'Tests',
    'Entretiens',
    'Événements',
    'Général',
    'Suivi',
    'Rappel',
  ];

  // Load template if editing
  useEffect(() => {
    if (isEdit && token) {
      const loadTemplate = async () => {
        try {
          setLoading(true);
          const response = await fetch(`${getApiUrl()}/message-templates/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          if (response.ok) {
            const data = await response.json();
            const template = data.template || data;

            // Debug logging
            console.log('[TemplateForm] Loaded template:', template);
            console.log('[TemplateForm] Categories:', template.categories);
            console.log('[TemplateForm] Category:', template.category);

            // Convert categories to array
            let categoriesArray = [];
            if (Array.isArray(template.categories) && template.categories.length > 0) {
              categoriesArray = template.categories;
            } else if (template.category) {
              categoriesArray = [template.category];
            }

            console.log('[TemplateForm] Final categories:', categoriesArray);

            setFormData({
              name: template.name || '',
              type: template.type || 'whatsapp',
              categories: categoriesArray,
              subject: template.subject || '',
              message: template.body || template.message || '',
            });
          }
        } catch (err) {
          setErrorMsg('Erreur lors du chargement du template');
        } finally {
          setLoading(false);
        }
      };
      loadTemplate();
    }
  }, [id, isEdit, token]);

  // Load available variables from API
  useEffect(() => {
    const loadVariables = async () => {
      try {
        const response = await fetch(`${getApiUrl()}/message-templates/variables`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.variables) {
            setTemplateVariables(data.variables);
          }
        }
      } catch (error) {
        console.error('Error loading template variables:', error);
      }
    };
    if (token) loadVariables();
  }, [token]);

  // Insert variable into message or subject
  const insertVariable = (variable) => {
    const cursorField = document.activeElement?.id;

    if (cursorField === 'template-subject') {
      const input = document.getElementById('template-subject');
      const cursorPos = input?.selectionStart || formData.subject.length;
      const textBefore = formData.subject.substring(0, cursorPos);
      const textAfter = formData.subject.substring(cursorPos);
      setFormData(prev => ({ ...prev, subject: textBefore + variable + textAfter }));
      setTimeout(() => {
        input?.focus();
        input?.setSelectionRange(cursorPos + variable.length, cursorPos + variable.length);
      }, 0);
    } else {
      const textarea = document.getElementById('template-message');
      const cursorPos = textarea?.selectionStart || formData.message.length;
      const textBefore = formData.message.substring(0, cursorPos);
      const textAfter = formData.message.substring(cursorPos);
      setFormData(prev => ({ ...prev, message: textBefore + variable + textAfter }));
      setTimeout(() => {
        textarea?.focus();
        textarea?.setSelectionRange(cursorPos + variable.length, cursorPos + variable.length);
      }, 0);
    }
  };

  const previewTemplate = () => {
    let preview = formData.message;
    templateVariables.forEach(variable => {
      preview = preview.replaceAll(variable.id, variable.label);
    });
    return preview;
  };

  const handleSave = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const url = isEdit
        ? `${getApiUrl()}/message-templates/${id}`
        : `${getApiUrl()}/message-templates`;

      const payload = {
        name: formData.name,
        type: formData.type,
        categories: formData.categories,
        subject: formData.subject,
        body: formData.message,
      };

      console.log('[TemplateForm] Saving with payload:', payload);
      console.log('[TemplateForm] Categories being saved:', formData.categories);

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        navigate('/templates');
      } else {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Erreur lors de la sauvegarde');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Erreur lors de la sauvegarde');
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = formData.name && formData.message && (formData.type !== 'email' || formData.subject);

  if (loading && isEdit) {
    return (
      <Page>
        <LoadingState message="Chargement du template..." />
      </Page>
    );
  }

  // Filter and group variables by category
  const filteredVariables = templateVariables.filter(v =>
    variableSearch === '' ||
    v.label.toLowerCase().includes(variableSearch.toLowerCase()) ||
    v.id.toLowerCase().includes(variableSearch.toLowerCase())
  );

  const groupedVariables = filteredVariables.reduce((acc, variable) => {
    const cat = variable.category || 'Autre';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(variable);
    return acc;
  }, {});

  return (
    <Page>
      <Stack gap={5}>
        {/* Header */}
        <PageHeader
          title={isEdit ? 'Modifier le template' : 'Créer un template'}
          subtitle="Créez des modèles de messages réutilisables avec des variables dynamiques"
          backPath="/templates"
        />

        {errorMsg && <Alert variant="error" onClose={() => setErrorMsg(null)}>{errorMsg}</Alert>}

        {/* Basic Info Card */}
        <Card bordered className="p-5">
          <Stack gap={4}>
            <Title className="text-base font-semibold">Informations générales</Title>

            <FormField label="Nom du template" required>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Confirmation entretien - Admission"
              />
            </FormField>

            <Flex gap={4}>
              <FormField label="Type" required className="flex-1">
                <RadioGroup
                  value={formData.type}
                  onChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                  options={[
                    { value: 'whatsapp', label: 'WhatsApp' },
                    { value: 'email', label: 'Email' },
                  ]}
                  direction="horizontal"
                />
              </FormField>

              <FormField label="Catégories" hint="Ajoutez des tags pour organiser vos templates" className="flex-1">
                <ChipInput
                  value={formData.categories}
                  onChange={(categories) => setFormData(prev => ({ ...prev, categories }))}
                  suggestions={TEMPLATE_CATEGORIES}
                  placeholder="Tapez et appuyez sur Entrée..."
                />
              </FormField>
            </Flex>

            {formData.type === 'email' && (
              <FormField label="Objet de l'email" required>
                <Input
                  id="template-subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Ex: Confirmation de votre entretien - Epitech Africa"
                />
              </FormField>
            )}
          </Stack>
        </Card>

        {/* Main Content - Message and Variables on same line */}
        <div className="grid grid-cols-3 gap-5" style={{ height: '650px' }}>
          {/* Message Editor - 2 columns */}
          <div className="col-span-2" style={{ height: '650px' }}>
            <Card bordered className="p-5 h-full flex flex-col">
              <Flex justify="between" align="center" className="mb-4 flex-shrink-0">
                <Title className="text-base font-semibold">Message</Title>
                <Button
                  onClick={() => setShowPreview(!showPreview)}
                  variant="ghost"
                  size="sm"
                  icon={Eye}
                >
                  {showPreview ? 'Masquer aperçu' : 'Aperçu'}
                </Button>
              </Flex>

              {formData.type === 'email' ? (
                <div style={{ height: '520px' }}>
                  <RichTextEditor
                    value={formData.message}
                    onChange={(value) => setFormData(prev => ({ ...prev, message: value }))}
                    placeholder="Composez votre message ici. Cliquez sur les variables à droite pour les insérer."
                    minHeight="520px"
                    showWordCount={true}
                  />
                </div>
              ) : (
                <div style={{ height: '520px' }}>
                  <textarea
                    id="template-message"
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Composez votre message ici. Cliquez sur les variables à droite pour les insérer."
                    style={{ height: '100%', resize: 'none' }}
                    className="w-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded px-3 py-3 text-sm font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
              )}

              <Flex justify="between" className="mt-3 flex-shrink-0">
                <Muted className="text-xs">
                  {formData.message.length} caractères
                </Muted>
                <Muted className="text-xs">
                  {((formData.message.match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length)} variable(s)
                </Muted>
              </Flex>
            </Card>
          </div>

          {/* Variables Sidebar - 1 column */}
          <div className="col-span-1" style={{ height: '650px' }}>
            <Card bordered className="overflow-hidden h-full flex flex-col">
              <Stack gap={0} className="h-full">
                {/* Header */}
                <div className="p-4 border-b border-[var(--border-default)] flex-shrink-0">
                  <Flex justify="between" align="center" className="mb-3">
                    <Flex gap={2} align="center">
                      <AtSign size={16} className="text-[var(--accent-secondary)]" />
                      <Title className="text-sm font-semibold">Variables</Title>
                      <Badge size="sm">{filteredVariables.length}</Badge>
                    </Flex>
                    <IconButton
                      icon={showVariables ? ChevronUp : ChevronDown}
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowVariables(!showVariables)}
                    />
                  </Flex>

                  <Muted className="text-xs mb-3">
                    Cliquez pour insérer
                  </Muted>

                  {/* Search Field */}
                  {showVariables && (
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                      />
                      <Input
                        value={variableSearch}
                        onChange={(e) => setVariableSearch(e.target.value)}
                        placeholder="Rechercher..."
                        className="pl-8 text-sm h-9"
                      />
                    </div>
                  )}
                </div>

                {/* Variables List - Takes remaining height with scroll */}
                {showVariables && (
                  <div className="flex-1 overflow-y-auto p-4">
                    {templateVariables.length === 0 ? (
                      <div className="text-center py-8 text-[var(--text-secondary)]">
                        <Muted className="text-xs">Aucune variable disponible</Muted>
                      </div>
                    ) : filteredVariables.length === 0 ? (
                      <div className="text-center py-8 text-[var(--text-secondary)]">
                        <Muted className="text-xs">Aucun résultat pour "{variableSearch}"</Muted>
                      </div>
                    ) : (
                      <Stack gap={4}>
                        {Object.entries(groupedVariables).map(([category, variables]) => (
                          <Stack key={category} gap={2}>
                            <Muted className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                              {category}
                            </Muted>
                            <div className="flex flex-wrap gap-1.5">
                              {variables.map(variable => (
                                <button
                                  key={variable.id}
                                  onClick={() => insertVariable(variable.id)}
                                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10 hover:bg-[var(--accent-secondary)]/20 transition-colors border border-[var(--accent-secondary)]/20 hover:border-[var(--accent-secondary)]/30"
                                  title={`Insérer: ${variable.id}`}
                                >
                                  {variable.label}
                                </button>
                              ))}
                            </div>
                          </Stack>
                        ))}
                      </Stack>
                    )}
                  </div>
                )}
              </Stack>
            </Card>
          </div>
        </div>

        {/* Preview */}
        {showPreview && (
          <Card bordered className="p-5 bg-gray-50">
            <Stack gap={3}>
              <Title className="text-base font-semibold">Aperçu avec données exemple</Title>
              {formData.type === 'email' && formData.subject && (
                <>
                  <div>
                    <Muted className="text-xs mb-1">Objet :</Muted>
                    <div className="text-sm font-medium">
                      {templateVariables.reduce((text, v) => text.replaceAll(v.id, v.label), formData.subject)}
                    </div>
                  </div>
                  <div className="h-px bg-gray-200" />
                </>
              )}
              <div className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">
                {previewTemplate()}
              </div>
            </Stack>
          </Card>
        )}

        {/* Action Buttons */}
        <Card bordered className="p-4">
          <Flex justify="between" align="center">
            <Button
              variant="ghost"
              onClick={() => navigate('/templates')}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              icon={Save}
              onClick={handleSave}
              disabled={!isFormValid || loading}
              loading={loading}
            >
              {isEdit ? 'Mettre à jour' : 'Enregistrer'}
            </Button>
          </Flex>
        </Card>
      </Stack>
    </Page>
  );
}
