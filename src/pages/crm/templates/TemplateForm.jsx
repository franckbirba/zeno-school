import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Eye, Save, ChevronDown, ChevronUp, Search
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api.js';
import {
  Page,
  PageHeader,
  FormField,
  Input,
  RadioGroup,
  RichTextEditor,
  Card,
  Stack,
  Flex,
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
      <Stack gap={6}>
        {/* Header */}
        <PageHeader
          title={isEdit ? 'Modifier le template' : 'Créer un template'}
          subtitle="Créez des modèles de messages réutilisables avec des variables dynamiques"
          backPath="/templates"
        />

        {errorMsg && <Alert variant="error" onClose={() => setErrorMsg(null)}>{errorMsg}</Alert>}

        {/* Informations générales */}
        <Card className="rounded-2xl p-6">
          <Stack gap={5}>
            <h2 className="text-xl font-bold font-display text-[var(--text-primary)]">Informations générales</h2>

            <FormField label="Nom du template" required>
              <Input
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Confirmation entretien - Admission"
                className="text-base py-3.5 rounded-xl"
              />
            </FormField>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FormField label="Type" required>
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

              <FormField label="Catégories" hint="Ajoutez des tags pour organiser vos templates">
                <ChipInput
                  value={formData.categories}
                  onChange={(categories) => setFormData(prev => ({ ...prev, categories }))}
                  suggestions={TEMPLATE_CATEGORIES}
                  placeholder="Tapez et appuyez sur Entrée..."
                />
              </FormField>
            </div>

            {formData.type === 'email' && (
              <FormField label="Objet de l'email" required>
                <Input
                  id="template-subject"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Ex: Confirmation de votre entretien - Epitech Africa"
                  className="text-base py-3.5 rounded-xl"
                />
              </FormField>
            )}
          </Stack>
        </Card>

        {/* Message — Editor + Variables side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6 items-stretch" style={{ minHeight: '620px' }}>
          {/* Editor card */}
          <Card className="rounded-2xl flex flex-col overflow-hidden">
            {/* Toolbar */}
            <Flex justify="between" align="center" className="px-6 py-4 border-b border-[var(--border-subtle)]">
              <h2 className="text-xl font-bold font-display text-[var(--text-primary)]">Message</h2>
              <Button
                onClick={() => setShowPreview(!showPreview)}
                variant="ghost"
                size="md"
                icon={Eye}
              >
                {showPreview ? 'Masquer aperçu' : 'Aperçu'}
              </Button>
            </Flex>

            {/* Editor area */}
            <div className="flex-1 flex flex-col">
              {formData.type === 'email' ? (
                <div className="flex-1 p-6">
                  <RichTextEditor
                    value={formData.message}
                    onChange={(value) => setFormData(prev => ({ ...prev, message: value }))}
                    placeholder="Composez votre message ici. Cliquez sur les variables à droite pour les insérer."
                    minHeight="460px"
                    showWordCount={true}
                  />
                </div>
              ) : (
                <div className="flex-1 p-6">
                  <textarea
                    id="template-message"
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Composez votre message ici. Cliquez sur les variables à droite pour les insérer."
                    className="w-full h-full min-h-[460px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl p-6 font-mono text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors resize-none"
                  />
                </div>
              )}
            </div>

            {/* Footer — character & variable count */}
            <Flex justify="between" className="px-6 py-3 border-t border-[var(--border-subtle)]">
              <span className="text-sm text-[var(--text-tertiary)]">
                {formData.message.length} caractères
              </span>
              <span className="text-sm text-[var(--text-tertiary)]">
                {((formData.message.match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length)} variable(s)
              </span>
            </Flex>
          </Card>

          {/* Variables panel */}
          <Card className="rounded-2xl flex flex-col overflow-hidden">
            {/* Variables header */}
            <div className="p-6 pb-4 flex-shrink-0">
              <Flex justify="between" align="center" className="mb-1">
                <Flex gap={3} align="center">
                  <h3 className="text-lg font-bold text-[var(--text-primary)]">Variables</h3>
                  <Badge size="sm">{filteredVariables.length}</Badge>
                </Flex>
                <IconButton
                  icon={showVariables ? ChevronUp : ChevronDown}
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowVariables(!showVariables)}
                />
              </Flex>
              <span className="text-sm text-[var(--text-tertiary)]">Cliquez pour insérer dans le message</span>

              {showVariables && (
                <div className="relative mt-4">
                  <Search
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <input
                    value={variableSearch}
                    onChange={(e) => setVariableSearch(e.target.value)}
                    placeholder="Rechercher une variable..."
                    className="w-full text-base py-3 pl-10 pr-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-primary)] transition-colors"
                  />
                </div>
              )}
            </div>

            {/* Variables list */}
            {showVariables && (
              <div className="flex-1 overflow-y-auto px-6 pb-6">
                {templateVariables.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="text-sm text-[var(--text-tertiary)]">Aucune variable disponible</span>
                  </div>
                ) : filteredVariables.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="text-sm text-[var(--text-tertiary)]">Aucun résultat pour &ldquo;{variableSearch}&rdquo;</span>
                  </div>
                ) : (
                  <Stack gap={5}>
                    {Object.entries(groupedVariables).map(([category, variables]) => (
                      <div key={category}>
                        <span className="text-sm font-semibold uppercase tracking-wider text-[var(--text-tertiary)] block mb-3">
                          {category}
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {variables.map(variable => (
                            <button
                              key={variable.id}
                              onClick={() => insertVariable(variable.id)}
                              className="text-base px-4 py-2 rounded-xl font-medium text-[var(--accent-secondary)] bg-[var(--accent-secondary)]/8 hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer border border-transparent hover:border-[var(--border-subtle)]"
                              title={`Insérer: ${variable.id}`}
                            >
                              {variable.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </Stack>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Preview */}
        {showPreview && (
          <Card className="rounded-2xl p-6 bg-[var(--bg-elevated)]">
            <Stack gap={4}>
              <h2 className="text-xl font-bold font-display text-[var(--text-primary)]">Aperçu avec données exemple</h2>
              {formData.type === 'email' && formData.subject && (
                <>
                  <div>
                    <span className="text-sm text-[var(--text-tertiary)] block mb-1">Objet :</span>
                    <span className="text-base font-medium text-[var(--text-primary)]">
                      {templateVariables.reduce((text, v) => text.replaceAll(v.id, v.label), formData.subject)}
                    </span>
                  </div>
                  <div className="h-px bg-[var(--border-subtle)]" />
                </>
              )}
              <div className="text-base text-[var(--text-secondary)] whitespace-pre-wrap leading-relaxed">
                {previewTemplate()}
              </div>
            </Stack>
          </Card>
        )}

        {/* Action Buttons */}
        <Flex justify="end" gap={4} className="pb-2">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => navigate('/templates')}
          >
            Annuler
          </Button>
          <Button
            variant="primary-solid"
            size="lg"
            icon={Save}
            onClick={handleSave}
            disabled={!isFormValid || loading}
            loading={loading}
          >
            {isEdit ? 'Mettre à jour' : 'Créer le template'}
          </Button>
        </Flex>
      </Stack>
    </Page>
  );
}
