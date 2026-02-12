import { useState, useEffect } from 'react';
import {
  Mail,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  Save,
  AtSign,
} from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api.js';
import {
  PageHeader,
  Button,
  IconButton,
  Badge,
  FormField,
  Input,
  SearchInput,
  Select,
  Textarea,
  EmptyState,
  RadioGroup,
  RichTextEditor,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Grid,
  Muted,
  Title,
  Divider,
  Modal,
  ActionBar,
  Alert,
} from '../../../../components/ui';

// Categories for templates - synchronized with backend MessageTemplate model
const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'Tous les templates', color: 'gray' },
  { id: 'admission', label: 'Admission', color: 'blue' },
  { id: 'contract', label: 'Contrats', color: 'indigo' },
  { id: 'document', label: 'Documents', color: 'orange' },
  { id: 'payment', label: 'Paiement', color: 'red' },
  { id: 'test', label: 'Tests', color: 'purple' },
  { id: 'interview', label: 'Entretiens', color: 'amber' },
  { id: 'event', label: 'Evenements', color: 'emerald' },
  { id: 'general', label: 'General', color: 'gray' },
];

const categoryVariantMap = {
  gray: 'default',
  blue: 'info',
  indigo: 'purple',
  orange: 'warning',
  red: 'error',
  purple: 'purple',
  amber: 'warning',
  emerald: 'success',
};

export default function TemplateManager({ templates, onSave, onDelete, onDuplicate }) {
  const { token } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [editingTemplate, setEditingTemplate] = useState(null); // null = closed, 'new' = create, {template} = edit
  const [showPreview, setShowPreview] = useState(false);
  const [templateVariables, setTemplateVariables] = useState([]);
  const [lastFocusedField, setLastFocusedField] = useState('message');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'whatsapp',
    category: 'general',
    subject: '',
    message: '',
  });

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

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const body = template.body || template.message || '';
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         body.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesType = selectedType === 'all' || template.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleCreateNew = () => {
    setEditingTemplate('new');
    setFormData({ name: '', type: 'whatsapp', category: 'general', subject: '', message: '' });
    setShowPreview(false);
    setErrorMsg(null);
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      type: template.type || 'whatsapp',
      category: template.category || 'general',
      subject: template.subject || '',
      message: template.body || template.message || '',
    });
    setShowPreview(false);
    setErrorMsg(null);
  };

  const handleSave = async () => {
    const isEdit = editingTemplate && editingTemplate !== 'new';
    const templateData = {
      ...formData,
      body: formData.message,
      id: isEdit ? editingTemplate.id : `template_${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };

    setSaving(true);
    setErrorMsg(null);
    try {
      await onSave(templateData, isEdit ? editingTemplate.id : null);
      setEditingTemplate(null);
    } catch (err) {
      setErrorMsg(err.message || 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTemplate = async (template) => {
    if (!confirm(`Supprimer le template "${template.name}" ?`)) return;
    try {
      await onDelete(template.id);
    } catch (err) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  const handleDuplicateTemplate = async (template) => {
    try {
      await onDuplicate(template);
    } catch (err) {
      alert(err.message || 'Erreur lors de la duplication');
    }
  };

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

  const getCategoryVariant = (categoryId) => {
    const category = TEMPLATE_CATEGORIES.find(c => c.id === categoryId);
    return categoryVariantMap[category?.color] || 'default';
  };

  const isFormValid = formData.name && formData.message && (formData.type !== 'email' || formData.subject);
  const isEdit = editingTemplate && editingTemplate !== 'new';

  return (
    <Stack gap={4}>
      {/* Header */}
      <PageHeader
        title="Templates"
        subtitle="Gestion des modeles de messages WhatsApp et Email"
        actions={
          <Button variant="primary" icon={Plus} onClick={handleCreateNew}>
            Nouveau template
          </Button>
        }
      />

      {/* Filters */}
      <Flex gap={3} wrap>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher un template..."
          className="flex-1 min-w-[250px]"
        />
        <Select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
        >
          <option value="all">Tous les types</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
        </Select>
        <Select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          {TEMPLATE_CATEGORIES.map(category => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </Select>
      </Flex>

      {/* Template List */}
      {filteredTemplates.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="Aucun template trouve"
          description="Creez votre premier template pour commencer"
          action={handleCreateNew}
          actionLabel="Creer un template"
          actionIcon={Plus}
        />
      ) : (
        <Grid columns={2} gap={3}>
          {filteredTemplates.map((template) => (
            <Card key={template.id} bordered hover onClick={() => handleEdit(template)}>
              <Flex justify="between" align="start">
                <Stack gap={2} className="flex-1 min-w-0">
                  <Flex gap={2} align="center">
                    {template.type === 'email' ? (
                      <Mail size={14} className="text-[var(--accent-primary)] shrink-0" />
                    ) : (
                      <MessageCircle size={14} className="text-[var(--accent-success)] shrink-0" />
                    )}
                    <Title className="truncate">{template.name}</Title>
                  </Flex>
                  <Flex gap={2}>
                    <Badge variant={getCategoryVariant(template.category)}>
                      {TEMPLATE_CATEGORIES.find(c => c.id === template.category)?.label || 'General'}
                    </Badge>
                    <Badge variant={template.type === 'email' ? 'info' : 'success'}>
                      {template.type === 'email' ? 'Email' : 'WhatsApp'}
                    </Badge>
                  </Flex>
                </Stack>
                <Flex gap={1}>
                  <IconButton
                    icon={Edit2}
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleEdit(template); }}
                  />
                  <IconButton
                    icon={Copy}
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleDuplicateTemplate(template); }}
                  />
                  <IconButton
                    icon={Trash2}
                    variant="danger-ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleDeleteTemplate(template); }}
                  />
                </Flex>
              </Flex>

              {/* Email Subject */}
              {template.type === 'email' && template.subject && (
                <>
                  <Divider className="my-3" />
                  <Stack gap={1}>
                    <Muted className="text-xs">Objet:</Muted>
                    <Title className="text-sm">{template.subject}</Title>
                  </Stack>
                </>
              )}

              {/* Message Preview */}
              <Divider className="my-3" />
              <Muted className="text-sm line-clamp-3 whitespace-pre-wrap">
                {template.body || template.message || ''}
              </Muted>

              {/* Footer */}
              <Divider className="my-3" />
              <Flex justify="between">
                <Muted className="text-xs">
                  Variables: {((template.body || template.message || '').match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length}
                </Muted>
                <Muted className="text-xs">
                  {(template.body || template.message || '').length} caracteres
                </Muted>
              </Flex>
            </Card>
          ))}
        </Grid>
      )}

      {/* Editor Modal */}
      <Modal
        isOpen={editingTemplate !== null}
        onClose={() => setEditingTemplate(null)}
        title={isEdit ? 'Modifier le template' : 'Nouveau template'}
        subtitle={isEdit ? editingTemplate?.name : null}
        size="lg"
        footer={
          <ActionBar>
            <Button variant="ghost" onClick={() => setEditingTemplate(null)}>
              Annuler
            </Button>
            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={!isFormValid}
              onClick={handleSave}
            >
              {isEdit ? 'Mettre a jour' : 'Enregistrer'}
            </Button>
          </ActionBar>
        }
      >
        <Stack gap={4}>
          {errorMsg && <Alert variant="error">{errorMsg}</Alert>}

          {/* Template Name */}
          <FormField label="Nom du template" required>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Ex: Relance - Test en attente"
            />
          </FormField>

          {/* Type & Category */}
          <Grid columns={2} gap={4}>
            <FormField label="Type" required>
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

            <FormField label="Categorie" required>
              <Select
                value={formData.category}
                onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              >
                {TEMPLATE_CATEGORIES.filter(c => c.id !== 'all').map(category => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </Select>
            </FormField>
          </Grid>

          {/* Email Subject */}
          {formData.type === 'email' && (
            <FormField label="Objet de l'email" required>
              <Input
                id="template-subject"
                type="text"
                value={formData.subject}
                onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                onFocus={() => setLastFocusedField('subject')}
                placeholder="Ex: Finalisez votre inscription - Epitech Africa"
              />
            </FormField>
          )}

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
                        <button
                          key={variable.id}
                          onClick={() => insertVariable(variable.id)}
                          className="px-2.5 py-1 rounded-full text-xs text-[var(--accent-primary)] bg-[var(--accent-primary)]/5 hover:bg-[var(--accent-primary)]/10 transition-colors"
                          title={`Insere: ${variable.id}`}
                        >
                          {variable.label}
                        </button>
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
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-1 text-xs text-[var(--accent-primary)] hover:opacity-80"
              >
                <Eye size={12} />
                {showPreview ? 'Masquer' : 'Voir'} l&apos;apercu
              </button>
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
      </Modal>
    </Stack>
  );
}
