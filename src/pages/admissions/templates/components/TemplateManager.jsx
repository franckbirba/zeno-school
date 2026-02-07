import { useState, useEffect } from 'react';
import {
  Mail,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  X,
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

// Map category colors to Badge variants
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
  const [selectedType, setSelectedType] = useState('all'); // whatsapp, email, all
  const [isEditing, setIsEditing] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [templateVariables, setTemplateVariables] = useState([]);
  const [lastFocusedField, setLastFocusedField] = useState('message'); // Track last focused field

  // Form state for creating/editing templates
  const [formData, setFormData] = useState({
    name: '',
    type: 'whatsapp', // whatsapp or email
    category: 'general',
    subject: '', // only for email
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

    if (token) {
      loadVariables();
    }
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

  // Handle create new template
  const handleCreateNew = () => {
    setIsEditing(true);
    setEditingTemplate(null);
    setFormData({
      name: '',
      type: 'whatsapp',
      category: 'general',
      subject: '',
      message: '',
    });
  };

  // Handle edit template
  const handleEdit = (template) => {
    setIsEditing(true);
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      type: template.type || 'whatsapp',
      category: template.category || 'custom',
      subject: template.subject || '',
      message: template.body || template.message || '',
    });
  };

  // Handle save template
  const handleSave = () => {
    const templateData = {
      ...formData,
      body: formData.message, // API expects 'body', not 'message'
      id: editingTemplate?.id || `template_${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };

    onSave(templateData, editingTemplate?.id);
    setIsEditing(false);
    setEditingTemplate(null);
    setFormData({ name: '', type: 'whatsapp', category: 'general', subject: '', message: '' });
  };

  // Handle cancel
  const handleCancel = () => {
    setIsEditing(false);
    setEditingTemplate(null);
    setFormData({ name: '', type: 'whatsapp', category: 'general', subject: '', message: '' });
  };

  // Insert variable into message or subject
  const insertVariable = (variable, targetField = null) => {
    // Use explicit targetField or fall back to lastFocusedField
    const field = targetField || lastFocusedField;

    if (field === 'subject') {
      const input = document.getElementById('template-subject');
      const cursorPos = input.selectionStart || formData.subject.length;
      const textBefore = formData.subject.substring(0, cursorPos);
      const textAfter = formData.subject.substring(cursorPos);
      setFormData({
        ...formData,
        subject: textBefore + variable + textAfter,
      });
      setTimeout(() => {
        input.focus();
        input.setSelectionRange(cursorPos + variable.length, cursorPos + variable.length);
      }, 0);
    } else {
      const textarea = document.getElementById('template-message');
      const cursorPos = textarea.selectionStart;
      const textBefore = formData.message.substring(0, cursorPos);
      const textAfter = formData.message.substring(cursorPos);
      setFormData({
        ...formData,
        message: textBefore + variable + textAfter,
      });
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(cursorPos + variable.length, cursorPos + variable.length);
      }, 0);
    }
  };

  // Preview template with example data
  const previewTemplate = () => {
    let preview = formData.message;
    // Use sample values for preview
    templateVariables.forEach(variable => {
      const sampleValue = variable.label; // Use label as sample for now
      preview = preview.replaceAll(variable.id, sampleValue);
    });
    return preview;
  };

  // Get category badge variant
  const getCategoryVariant = (categoryId) => {
    const category = TEMPLATE_CATEGORIES.find(c => c.id === categoryId);
    return categoryVariantMap[category?.color] || 'default';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <PageHeader
          title="Gestion des templates"
          subtitle="Gerez vos templates de messages WhatsApp et Email"
          actions={
            <Button onClick={handleCreateNew} icon={Plus}>
              Nouveau template
            </Button>
          }
        />

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mt-4">
          {/* Search */}
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher un template..."
            className="flex-1 min-w-[300px]"
          />

          {/* Type filter */}
          <Select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-auto min-w-[160px]"
          >
            <option value="all">Tous les types</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </Select>

          {/* Category filter */}
          <Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-auto min-w-[180px]"
          >
            {TEMPLATE_CATEGORIES.map(category => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {isEditing ? (
          /* Template Editor */
          <div className="max-w-4xl mx-auto border border-gray-100 rounded-lg">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-900">
                {editingTemplate ? 'Modifier le template' : 'Nouveau template'}
              </span>
              <button
                onClick={handleCancel}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5 space-y-6">
              {/* Template Name */}
              <FormField label="Nom du template" required>
                <Input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Relance - Test en attente"
                />
              </FormField>

              {/* Type & Category */}
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Type" required>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="whatsapp"
                        checked={formData.type === 'whatsapp'}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                      />
                      <MessageCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                      <span className="text-sm text-gray-900">WhatsApp</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="email"
                        checked={formData.type === 'email'}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-4 h-4 text-primary-500 focus:ring-primary-500"
                      />
                      <Mail size={14} strokeWidth={1.5} className="text-primary-600" />
                      <span className="text-sm text-gray-900">Email</span>
                    </label>
                  </div>
                </FormField>

                <FormField label="Categorie" required>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {TEMPLATE_CATEGORIES.filter(c => c.id !== 'all').map(category => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </div>

              {/* Email Subject (only for email type) */}
              {formData.type === 'email' && (
                <FormField label="Objet de l'email" required>
                  <div className="flex items-center justify-end mb-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('template-subject');
                        input.focus();
                      }}
                      className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                    >
                      <AtSign size={14} strokeWidth={1.5} />
                      Cliquez une variable ci-dessous pour l'inserer
                    </button>
                  </div>
                  <Input
                    id="template-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    onFocus={() => setLastFocusedField('subject')}
                    placeholder="Ex: Finalisez votre inscription - Epitech Africa"
                  />
                </FormField>
              )}

              {/* Variables Helper */}
              <div className="py-4 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-3">
                  <AtSign size={14} strokeWidth={1.5} className="text-primary-600" />
                  <span className="text-sm font-medium text-gray-900">Variables disponibles ({templateVariables.length})</span>
                  <span className="text-xs text-gray-500 ml-auto">Cliquez pour inserer</span>
                </div>

                {/* Group by category */}
                {Object.entries(
                  templateVariables.reduce((acc, variable) => {
                    const cat = variable.category || 'Autre';
                    if (!acc[cat]) acc[cat] = [];
                    acc[cat].push(variable);
                    return acc;
                  }, {})
                ).map(([category, variables]) => (
                  <div key={category} className="mb-3 last:mb-0">
                    <div className="text-xs font-semibold text-gray-500 mb-1.5">{category}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {variables.map(variable => (
                        <button
                          key={variable.id}
                          onClick={() => insertVariable(variable.id)}
                          className="px-3 py-1 bg-white text-primary-600 rounded-full text-xs hover:bg-primary-500/10 transition-colors"
                          title={`Insere: ${variable.id}`}
                        >
                          {variable.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Content */}
              <FormField label="Message" required>
                <Textarea
                  id="template-message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  onFocus={() => setLastFocusedField('message')}
                  placeholder="Tapez votre message ici. Utilisez les variables ci-dessus pour personnaliser."
                  rows={12}
                  className="font-mono text-sm"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {formData.message.length} caracteres
                  </span>
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
                  >
                    <Eye size={14} strokeWidth={1.5} />
                    {showPreview ? 'Masquer' : 'Voir'} l'apercu
                  </button>
                </div>
              </FormField>

              {/* Preview */}
              {showPreview && (
                <div className="py-4 border-b border-gray-100">
                  <div className="text-sm font-medium text-gray-900 mb-2">Apercu avec donnees exemple</div>
                  {formData.type === 'email' && formData.subject && (
                    <div className="mb-3 pb-3 border-b border-gray-100">
                      <span className="text-xs text-gray-500">Objet:</span>
                      <div className="text-sm font-medium text-gray-900 mt-1">
                        {templateVariables.reduce((text, v) => text.replaceAll(v.id, v.label), formData.subject)}
                      </div>
                    </div>
                  )}
                  <div className="text-sm text-gray-900 whitespace-pre-wrap font-sans">
                    {previewTemplate()}
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-end gap-3">
              <button
                onClick={handleCancel}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={!formData.name || !formData.message || (formData.type === 'email' && !formData.subject)}
                className="text-sm text-primary-600 hover:text-primary-700 disabled:text-gray-400 disabled:cursor-not-allowed flex items-center gap-1"
              >
                <Save size={14} strokeWidth={1.5} />
                Enregistrer
              </button>
            </div>
          </div>
        ) : (
          /* Template List */
          <div className="max-w-6xl mx-auto">
            {filteredTemplates.length === 0 ? (
              <EmptyState
                icon={MessageCircle}
                title="Aucun template trouve"
                description="Creez votre premier template pour commencer"
                action={handleCreateNew}
                actionLabel="Creer votre premier template"
                actionIcon={Plus}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTemplates.map((template) => (
                  <div key={template.id} className="py-4 border-b border-gray-100 flex flex-col">
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {template.type === 'email' ? (
                            <Mail size={14} strokeWidth={1.5} className="text-primary-600" />
                          ) : (
                            <MessageCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                          )}
                          <h3 className="font-semibold text-gray-900">{template.name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={getCategoryVariant(template.category)} size="lg">
                            {TEMPLATE_CATEGORIES.find(c => c.id === template.category)?.label || 'General'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {template.type === 'email' ? 'Email' : 'WhatsApp'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <IconButton
                          icon={Edit2}
                          onClick={() => handleEdit(template)}
                          variant="ghost"
                          size="sm"
                        />
                        <IconButton
                          icon={Copy}
                          onClick={() => onDuplicate(template)}
                          variant="ghost"
                          size="sm"
                        />
                        <IconButton
                          icon={Trash2}
                          onClick={() => {
                            if (confirm(`Supprimer le template "${template.name}" ?`)) {
                              onDelete(template.id);
                            }
                          }}
                          variant="danger-ghost"
                          size="sm"
                        />
                      </div>
                    </div>

                    {/* Email Subject */}
                    {template.type === 'email' && template.subject && (
                      <div className="mb-3 pb-3 border-b border-gray-100">
                        <span className="text-xs text-gray-500">Objet:</span>
                        <div className="text-sm text-gray-900 mt-1 font-medium">
                          {template.subject}
                        </div>
                      </div>
                    )}

                    {/* Message Preview */}
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 whitespace-pre-wrap line-clamp-4">
                        {template.body || template.message || ''}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <span>
                        Variables: {((template.body || template.message || '').match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length}
                      </span>
                      <span>
                        {(template.body || template.message || '').length} caracteres
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
