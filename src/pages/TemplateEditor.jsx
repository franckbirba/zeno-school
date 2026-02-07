import { useState } from 'react';
import { usePlanningStore } from '../store/planningStore';
import { LEAD_OPTIONS, PRIORITY_OPTIONS } from '../data/planningTemplates';
import {
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  Copy,
  ChevronDown,
  ChevronRight,
  GripVertical,
  User,
  Calendar,
  Clock,
} from 'lucide-react';

export default function TemplateEditor() {
  const { templates, setTemplates } = usePlanningStore();

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState([]);

  const handleCreateTemplate = () => {
    const newTemplate = {
      id: `template-${Date.now()}`,
      name: 'Nouveau Template',
      description: 'Description du template',
      duration: '1 mois',
      color: '#013AFB',
      categories: [],
    };
    setEditForm(newTemplate);
    setIsEditing(true);
    setSelectedTemplate(newTemplate.id);
  };

  const handleEditTemplate = (template) => {
    setEditForm(JSON.parse(JSON.stringify(template))); // Deep clone
    setIsEditing(true);
    setSelectedTemplate(template.id);
  };

  const handleDeleteTemplate = (templateId) => {
    if (confirm('Etes-vous sur de vouloir supprimer ce template ?')) {
      const updated = templates.filter(t => t.id !== templateId);
      setTemplates(updated);
      if (selectedTemplate === templateId) {
        setSelectedTemplate(null);
        setIsEditing(false);
      }
    }
  };

  const handleDuplicateTemplate = (template) => {
    const duplicate = {
      ...JSON.parse(JSON.stringify(template)),
      id: `template-${Date.now()}`,
      name: `${template.name} (copie)`,
    };
    setTemplates([...templates, duplicate]);
  };

  const handleSaveTemplate = () => {
    if (!editForm) return;

    const existing = templates.find(t => t.id === editForm.id);
    let updated;

    if (existing) {
      updated = templates.map(t => t.id === editForm.id ? editForm : t);
    } else {
      updated = [...templates, editForm];
    }

    setTemplates(updated);
    setIsEditing(false);
    setEditForm(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditForm(null);
  };

  const addCategory = () => {
    if (!editForm) return;
    const newCategory = {
      name: 'Nouvelle Categorie',
      color: '#013AFB',
      tasks: [],
    };
    setEditForm({
      ...editForm,
      categories: [...editForm.categories, newCategory],
    });
  };

  const updateCategory = (index, field, value) => {
    if (!editForm) return;
    const updated = [...editForm.categories];
    updated[index] = { ...updated[index], [field]: value };
    setEditForm({ ...editForm, categories: updated });
  };

  const deleteCategory = (index) => {
    if (!editForm) return;
    const updated = editForm.categories.filter((_, i) => i !== index);
    setEditForm({ ...editForm, categories: updated });
  };

  const addTask = (categoryIndex) => {
    if (!editForm) return;
    const newTask = {
      title: 'Nouvelle Tache',
      description: '',
      lead: LEAD_OPTIONS[0],
      startOffset: 'S-1',
      endOffset: 'S+1',
      priority: 'medium',
      estimatedHours: 8,
      tags: [],
      dependencies: [],
    };
    const updated = [...editForm.categories];
    updated[categoryIndex].tasks.push(newTask);
    setEditForm({ ...editForm, categories: updated });
  };

  const updateTask = (categoryIndex, taskIndex, field, value) => {
    if (!editForm) return;
    const updated = [...editForm.categories];
    updated[categoryIndex].tasks[taskIndex] = {
      ...updated[categoryIndex].tasks[taskIndex],
      [field]: value,
    };
    setEditForm({ ...editForm, categories: updated });
  };

  const deleteTask = (categoryIndex, taskIndex) => {
    if (!editForm) return;
    const updated = [...editForm.categories];
    updated[categoryIndex].tasks = updated[categoryIndex].tasks.filter((_, i) => i !== taskIndex);
    setEditForm({ ...editForm, categories: updated });
  };

  const toggleCategory = (categoryName) => {
    setExpandedCategories(prev =>
      prev.includes(categoryName)
        ? prev.filter(c => c !== categoryName)
        : [...prev, categoryName]
    );
  };

  const currentTemplate = isEditing ? editForm : templates.find(t => t.id === selectedTemplate);

  const getPriorityBadgeClasses = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500/10 text-red-600';
      case 'medium':
        return 'bg-amber-500/10 text-amber-600';
      case 'low':
        return 'bg-emerald-500/10 text-emerald-600';
      default:
        return 'bg-gray-500/10 text-gray-600';
    }
  };

  return (
    <div className="h-full flex bg-white">
      {/* Template List Sidebar */}
      <div className="w-80 bg-gray-50 flex flex-col">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Templates de Retro Planning</h2>
          <button
            onClick={handleCreateTemplate}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors font-medium"
          >
            <Plus className="w-4 h-4" />
            Nouveau Template
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
          {templates.map(template => (
            <div
              key={template.id}
              onClick={() => {
                setSelectedTemplate(template.id);
                setIsEditing(false);
              }}
              className={`p-4 rounded-2xl cursor-pointer transition-all ${
                selectedTemplate === template.id && !isEditing
                  ? 'bg-primary-500/10 ring-2 ring-primary-500/20'
                  : 'bg-white hover:bg-gray-100'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{template.name}</h3>
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: template.color }}
                />
              </div>
              <p className="text-sm text-gray-500 mb-3 line-clamp-2">{template.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="bg-gray-100 px-2 py-1 rounded-lg">{template.categories.length} categories</span>
                <span className="bg-gray-100 px-2 py-1 rounded-lg">{template.duration}</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTemplate(template);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-primary-600 bg-primary-500/10 hover:bg-primary-500/20 rounded-lg font-medium transition-colors"
                >
                  <Edit className="w-3 h-3" />
                  Modifier
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDuplicateTemplate(template);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  Dupliquer
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTemplate(template.id);
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs text-red-600 bg-red-500/10 hover:bg-red-500/20 rounded-lg font-medium transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Editor / Viewer */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white">
        {!currentTemplate ? (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            <div className="text-center">
              <p className="text-lg font-medium mb-2">Aucun template selectionne</p>
              <p className="text-sm">Creez ou selectionnez un template pour commencer</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-gray-50 px-8 py-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="text-2xl font-semibold text-gray-900 bg-gray-100 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                      placeholder="Nom du template"
                    />
                  ) : (
                    <h1 className="text-2xl font-semibold text-gray-900">{currentTemplate.name}</h1>
                  )}
                  {isEditing ? (
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="mt-3 w-full px-4 py-3 text-sm text-gray-600 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 resize-none"
                      rows={2}
                      placeholder="Description du template"
                    />
                  ) : (
                    <p className="text-sm text-gray-500 mt-2">{currentTemplate.description}</p>
                  )}
                </div>
                {isEditing && (
                  <div className="flex items-center gap-3 ml-6">
                    <button
                      onClick={handleCancelEdit}
                      className="px-5 py-2.5 text-gray-600 bg-white hover:bg-gray-100 rounded-xl transition-colors font-medium"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors font-medium"
                    >
                      <Save className="w-4 h-4" />
                      Enregistrer
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Duree typique
                    </label>
                    <input
                      type="text"
                      value={editForm.duration}
                      onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                      className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                      placeholder="Ex: 6 mois, 3 semaines..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Couleur
                    </label>
                    <input
                      type="color"
                      value={editForm.color}
                      onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                      className="w-full h-12 bg-gray-100 rounded-xl cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Categories & Tasks */}
            <div className="flex-1 overflow-y-auto p-8">
              <div className="max-w-5xl mx-auto space-y-4">
                {currentTemplate.categories.map((category, catIndex) => (
                  <div key={catIndex} className="bg-gray-50 rounded-2xl overflow-hidden">
                    <div
                      className="px-6 py-4 flex items-center justify-between cursor-pointer"
                      style={{ backgroundColor: isEditing ? '#f3f4f6' : category.color }}
                      onClick={() => toggleCategory(category.name)}
                    >
                      {isEditing ? (
                        <div className="flex items-center gap-3 flex-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={category.name}
                            onChange={(e) => updateCategory(catIndex, 'name', e.target.value)}
                            className="flex-1 px-4 py-2.5 bg-white rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                            placeholder="Nom de la categorie"
                          />
                          <input
                            type="color"
                            value={category.color}
                            onChange={(e) => updateCategory(catIndex, 'color', e.target.value)}
                            className="w-12 h-11 bg-white rounded-xl cursor-pointer"
                          />
                          <button
                            onClick={() => deleteCategory(catIndex)}
                            className="p-2.5 text-red-600 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <h3 className="font-semibold text-white flex items-center gap-2">
                            {expandedCategories.includes(category.name) ? (
                              <ChevronDown className="w-5 h-5" />
                            ) : (
                              <ChevronRight className="w-5 h-5" />
                            )}
                            {category.name} ({category.tasks.length})
                          </h3>
                        </>
                      )}
                    </div>

                    {(expandedCategories.includes(category.name) || isEditing) && (
                      <div className="p-6 space-y-3">
                        {category.tasks.map((task, taskIndex) => (
                          <div key={taskIndex} className="p-5 bg-white rounded-2xl">
                            {isEditing ? (
                              <div className="space-y-4">
                                <input
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => updateTask(catIndex, taskIndex, 'title', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 font-medium"
                                  placeholder="Titre de la tache"
                                />
                                <textarea
                                  value={task.description}
                                  onChange={(e) => updateTask(catIndex, taskIndex, 'description', e.target.value)}
                                  className="w-full px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm resize-none"
                                  rows={2}
                                  placeholder="Description"
                                />
                                <div className="grid grid-cols-5 gap-3">
                                  <select
                                    value={task.lead}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'lead', e.target.value)}
                                    className="px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                                  >
                                    {LEAD_OPTIONS.map(lead => (
                                      <option key={lead} value={lead}>{lead}</option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    value={task.startOffset}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'startOffset', e.target.value)}
                                    className="px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                                    placeholder="Debut (S-24)"
                                  />
                                  <input
                                    type="text"
                                    value={task.endOffset}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'endOffset', e.target.value)}
                                    className="px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                                    placeholder="Fin (S-20)"
                                  />
                                  <select
                                    value={task.priority}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'priority', e.target.value)}
                                    className="px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                                  >
                                    {PRIORITY_OPTIONS.map(priority => (
                                      <option key={priority.value} value={priority.value}>
                                        {priority.label}
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    type="number"
                                    value={task.estimatedHours}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'estimatedHours', parseInt(e.target.value) || 0)}
                                    className="px-4 py-3 bg-gray-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 text-sm"
                                    placeholder="Heures"
                                  />
                                </div>
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => deleteTask(catIndex, taskIndex)}
                                    className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-500/10 hover:bg-red-500/20 rounded-xl font-medium transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Supprimer la tache
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-1">{task.title}</h4>
                                {task.description && (
                                  <p className="text-sm text-gray-500 mb-3">{task.description}</p>
                                )}
                                <div className="flex items-center gap-3 text-xs text-gray-500">
                                  <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1.5 rounded-lg">
                                    <User className="w-3 h-3" />
                                    {task.lead}
                                  </span>
                                  <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1.5 rounded-lg">
                                    <Calendar className="w-3 h-3" />
                                    {task.startOffset} - {task.endOffset}
                                  </span>
                                  <span className="flex items-center gap-1.5 bg-gray-100 px-2.5 py-1.5 rounded-lg">
                                    <Clock className="w-3 h-3" />
                                    {task.estimatedHours}h
                                  </span>
                                  <span className={`px-2.5 py-1.5 rounded-lg font-medium ${getPriorityBadgeClasses(task.priority)}`}>
                                    {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}

                        {isEditing && (
                          <button
                            onClick={() => addTask(catIndex)}
                            className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-white rounded-2xl text-gray-500 hover:text-primary-600 hover:bg-primary-500/5 transition-colors font-medium"
                          >
                            <Plus className="w-4 h-4" />
                            Ajouter une tache
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isEditing && (
                  <button
                    onClick={addCategory}
                    className="w-full flex items-center justify-center gap-2 px-6 py-5 bg-gray-50 rounded-2xl text-gray-500 hover:text-primary-600 hover:bg-primary-500/5 transition-colors font-medium"
                  >
                    <Plus className="w-5 h-5" />
                    Ajouter une categorie
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
