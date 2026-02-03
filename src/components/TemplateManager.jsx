import { useState, useEffect } from 'react';
import {
  Mail,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Eye,
  Search,
  Filter,
  X,
  Save,
  ChevronDown,
  AtSign,
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getApiUrl } from '../config/api.js';

// Categories for templates - synchronized with backend MessageTemplate model
const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'Tous les templates', color: 'gray' },
  { id: 'admission', label: 'Admission', color: 'blue' },
  { id: 'contract', label: 'Contrats', color: 'indigo' },
  { id: 'document', label: 'Documents', color: 'orange' },
  { id: 'payment', label: 'Paiement', color: 'red' },
  { id: 'test', label: 'Tests', color: 'purple' },
  { id: 'interview', label: 'Entretiens', color: 'amber' },
  { id: 'event', label: 'Événements', color: 'emerald' },
  { id: 'general', label: 'Général', color: 'gray' },
];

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

  // Get category color
  const getCategoryColor = (categoryId) => {
    const category = TEMPLATE_CATEGORIES.find(c => c.id === categoryId);
    return category?.color || 'gray';
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Gestion des templates</h2>
            <p className="text-sm text-gray-500 mt-1">
              Gérez vos templates de messages WhatsApp et Email
            </p>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau template
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[300px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher un template..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Type filter */}
          <div className="relative">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Tous les types</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Category filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {TEMPLATE_CATEGORIES.map(category => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {isEditing ? (
          /* Template Editor */
          <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">
                {editingTemplate ? 'Modifier le template' : 'Nouveau template'}
              </h3>
              <button
                onClick={handleCancel}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Template Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nom du template *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ex: Relance - Test en attente"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Type & Category */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type *
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="whatsapp"
                        checked={formData.type === 'whatsapp'}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <MessageCircle className="w-4 h-4 text-green-600" />
                      <span className="text-sm">WhatsApp</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        value="email"
                        checked={formData.type === 'email'}
                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <Mail className="w-4 h-4 text-blue-600" />
                      <span className="text-sm">Email</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Catégorie *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {TEMPLATE_CATEGORIES.filter(c => c.id !== 'all').map(category => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Email Subject (only for email type) */}
              {formData.type === 'email' && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Objet de l'email *
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('template-subject');
                        input.focus();
                      }}
                      className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1"
                    >
                      <AtSign className="w-3 h-3" />
                      Cliquez une variable ci-dessous pour l'insérer
                    </button>
                  </div>
                  <input
                    id="template-subject"
                    type="text"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    onFocus={() => setLastFocusedField('subject')}
                    placeholder="Ex: Finalisez votre inscription - Epitech Africa"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              )}

              {/* Variables Helper */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AtSign className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">Variables disponibles ({templateVariables.length})</span>
                  <span className="text-xs text-blue-600 ml-auto">Cliquez pour insérer</span>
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
                    <div className="text-xs font-semibold text-blue-800 mb-1.5">{category}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {variables.map(variable => (
                        <button
                          key={variable.id}
                          onClick={() => insertVariable(variable.id)}
                          className="px-2.5 py-1 bg-white border border-blue-300 text-blue-700 rounded-md text-xs hover:bg-blue-100 transition-colors"
                          title={`Insère: ${variable.id}`}
                        >
                          {variable.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Message Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message *
                </label>
                <textarea
                  id="template-message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  onFocus={() => setLastFocusedField('message')}
                  placeholder="Tapez votre message ici. Utilisez les variables ci-dessus pour personnaliser."
                  rows={12}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                />
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    {formData.message.length} caractères
                  </span>
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700"
                  >
                    <Eye className="w-3 h-3" />
                    {showPreview ? 'Masquer' : 'Voir'} l'aperçu
                  </button>
                </div>
              </div>

              {/* Preview */}
              {showPreview && (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">Aperçu avec données exemple</div>
                  {formData.type === 'email' && formData.subject && (
                    <div className="mb-3 pb-3 border-b border-gray-300">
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

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Annuler
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.name || !formData.message || (formData.type === 'email' && !formData.subject)}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-4 h-4" />
                  Enregistrer
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Template List */
          <div className="max-w-6xl mx-auto">
            {filteredTemplates.length === 0 ? (
              <div className="text-center py-12">
                <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Aucun template trouvé</p>
                <button
                  onClick={handleCreateNew}
                  className="mt-4 text-blue-600 hover:text-blue-700 text-sm"
                >
                  Créer votre premier template
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {template.type === 'email' ? (
                            <Mail className="w-4 h-4 text-blue-600" />
                          ) : (
                            <MessageCircle className="w-4 h-4 text-green-600" />
                          )}
                          <h3 className="font-semibold text-gray-900">{template.name}</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-0.5 bg-${getCategoryColor(template.category)}-100 text-${getCategoryColor(template.category)}-700 text-xs rounded-full`}>
                            {TEMPLATE_CATEGORIES.find(c => c.id === template.category)?.label || 'Général'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {template.type === 'email' ? 'Email' : 'WhatsApp'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleEdit(template)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Modifier"
                        >
                          <Edit2 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => onDuplicate(template)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Dupliquer"
                        >
                          <Copy className="w-4 h-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Supprimer le template "${template.name}" ?`)) {
                              onDelete(template.id);
                            }
                          }}
                          className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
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
                    <div className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap line-clamp-4">
                        {template.body || template.message || ''}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                      <span>
                        Variables: {((template.body || template.message || '').match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length}
                      </span>
                      <span>
                        {(template.body || template.message || '').length} caractères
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
