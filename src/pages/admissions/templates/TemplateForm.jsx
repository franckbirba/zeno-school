import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Mail, MessageCircle, AtSign, Eye, Save
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import { getApiUrl } from '../../../config/api.js';
import {
  FormPage,
  FormField,
  Input,
  Select,
  SearchableSelect,
  Textarea,
  RadioGroup,
  RichTextEditor,
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline,
  Muted, Title,
  Divider,
  Button,
  Badge,
  Alert,
} from '../../../components/ui';

export default function TemplateForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const isEdit = !!id;

  const [formData, setFormData] = useState({
    name: '',
    type: 'whatsapp',
    category: 'general',
    subject: '',
    message: '',
  });
  const [templateVariables, setTemplateVariables] = useState([]);
  const [lastFocusedField, setLastFocusedField] = useState('message');
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Categories
  const TEMPLATE_CATEGORIES = [
    { value: 'admission', label: 'Admission' },
    { value: 'contract', label: 'Contrats' },
    { value: 'document', label: 'Documents' },
    { value: 'payment', label: 'Paiement' },
    { value: 'test', label: 'Tests' },
    { value: 'interview', label: 'Entretiens' },
    { value: 'event', label: 'Evenements' },
    { value: 'general', label: 'General' },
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
            setFormData({
              name: template.name || '',
              type: template.type || 'whatsapp',
              category: template.category || 'general',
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
    const field = lastFocusedField;
    if (field === 'subject') {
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
      const textareaId = formData.type === 'email' ? 'rich-editor-textarea' : 'template-message';
      const textarea = document.getElementById(textareaId);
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

      const response = await fetch(url, {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          type: formData.type,
          category: formData.category,
          subject: formData.subject,
          body: formData.message,
        }),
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

  const sections = [
    {
      title: 'Informations',
      icon: Mail,
      content: (
        <Stack gap={4}>
          <FormField label="Nom du template" required>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ex: Relance - Test en attente"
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
                className="flex gap-4"
              />
            </FormField>

            <FormField label="Categorie" required className="flex-1">
              <SearchableSelect
                value={formData.category}
                onChange={(val) => setFormData(prev => ({ ...prev, category: val }))}
                options={TEMPLATE_CATEGORIES}
              />
            </FormField>
          </Flex>

          {formData.type === 'email' && (
            <FormField label="Objet de l'email" required>
              <Input
                id="template-subject"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                onFocus={() => setLastFocusedField('subject')}
                placeholder="Ex: Finalisez votre inscription - Epitech Africa"
              />
            </FormField>
          )}
        </Stack>
      ),
    },
    {
      title: 'Message',
      icon: MessageCircle,
      content: (
        <Stack gap={4}>
          {/* Variables Helper */}
          {templateVariables.length > 0 && (
            <Card bordered>
              <Flex gap={2} align="center" className="mb-3">
                <AtSign size={14} className="text-[var(--accent-primary)]" />
                <Title className="text-sm">Variables disponibles ({templateVariables.length})</Title>
                <Muted className="text-xs ml-auto">Cliquez pour inserer</Muted>
              </Flex>

              <Stack gap={3}>
                {Object.entries(
                  templateVariables.reduce((acc, variable) => {
                    const cat = variable.category || 'Autre';
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(variable);
                    return acc;
                  }, {})
                ).map(([category, variables]) => (
                  <Stack key={category} gap={1}>
                    <Muted className="text-xs font-semibold">{category}</Muted>
                    <Flex wrap gap={1}>
                      {variables.map(variable => (
                        <Button
                          key={variable.id}
                          onClick={() => insertVariable(variable.id)}
                          variant="ghost"
                          size="sm"
                          className="rounded-full text-xs text-[var(--accent-primary)] bg-[var(--accent-primary)]/5 hover:bg-[var(--accent-primary)]/10"
                          title={`Insere: ${variable.id}`}
                        >
                          {variable.label}
                        </Button>
                      ))}
                    </Flex>
                  </Stack>
                ))}
              </Stack>
            </Card>
          )}

          {/* Message Content */}
          <FormField label="Message" required>
            {formData.type === 'email' ? (
              <RichTextEditor
                value={formData.message}
                onChange={(value) => setFormData(prev => ({ ...prev, message: value }))}
                placeholder="Tapez votre message ici. Utilisez les variables ci-dessus pour personnaliser."
                minHeight={280}
                showWordCount={true}
              />
            ) : (
              <Textarea
                id="template-message"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                onFocus={() => setLastFocusedField('message')}
                placeholder="Tapez votre message ici. Utilisez les variables ci-dessus pour personnaliser."
                rows={10}
                className="font-mono text-sm"
              />
            )}
            <Flex justify="between" className="mt-2">
              <Muted className="text-xs">
                {formData.message.length} caracteres
                {formData.type === 'email' && ' | mode: markdown'}
              </Muted>
              <Button
                onClick={() => setShowPreview(!showPreview)}
                variant="ghost"
                size="sm"
                icon={Eye}
              >
                {showPreview ? 'Masquer' : 'Voir'} l&apos;apercu
              </Button>
            </Flex>
          </FormField>

          {/* Preview */}
          {showPreview && (
            <Card bordered>
              <CardHeader>
                <CardTitle className="text-sm">Apercu avec donnees exemple</CardTitle>
              </CardHeader>
              <CardContent>
                {formData.type === 'email' && formData.subject && (
                  <>
                    <Muted className="text-xs">Objet:</Muted>
                    <Title className="text-sm mb-3">
                      {templateVariables.reduce((text, v) => text.replaceAll(v.id, v.label), formData.subject)}
                    </Title>
                    <Divider className="mb-3" />
                  </>
                )}
                <div className="text-sm text-[var(--text-primary)] whitespace-pre-wrap">
                  {previewTemplate()}
                </div>
              </CardContent>
            </Card>
          )}
        </Stack>
      ),
    },
  ];

  return (
    <>
      {errorMsg && <Alert variant="error" className="mb-4">{errorMsg}</Alert>}
      <FormPage
        title={isEdit ? 'Modifier le template' : 'Nouveau template'}
        sections={sections}
        backPath="/templates"
        onSubmit={handleSave}
        submitLabel={isEdit ? 'Mettre a jour' : 'Enregistrer'}
        submitIcon={Save}
        loading={loading}
        disabled={!isFormValid}
      />
    </>
  );
}
