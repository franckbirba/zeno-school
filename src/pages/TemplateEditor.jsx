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
      color: '#6366f1',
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
    if (confirm('Êtes-vous sûr de vouloir supprimer ce template ?')) {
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
      name: 'Nouvelle Catégorie',
      color: '#6366f1',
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
      title: 'Nouvelle Tâche',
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

  return (
    <div className="h-full flex bg-gray-50">
      {/* Template List Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-3">Templates de Rétro Planning</h2>
          <button
            onClick={handleCreateTemplate}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouveau Template
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {templates.map(template => (
            <div
              key={template.id}
              onClick={() => {
                setSelectedTemplate(template.id);
                setIsEditing(false);
              }}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedTemplate === template.id && !isEditing
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900">{template.name}</h3>
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: template.color }}
                />
              </div>
              <p className="text-sm text-gray-600 mb-2 line-clamp-2">{template.description}</p>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{template.categories.length} catégories</span>
                <span>•</span>
                <span>{template.duration}</span>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEditTemplate(template);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-100 rounded"
                >
                  <Edit className="w-3 h-3" />
                  Modifier
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDuplicateTemplate(template);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:bg-gray-100 rounded"
                >
                  <Copy className="w-3 h-3" />
                  Dupliquer
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteTemplate(template.id);
                  }}
                  className="flex items-center gap-1 px-2 py-1 text-xs text-red-600 hover:bg-red-100 rounded"
                >
                  <Trash2 className="w-3 h-3" />
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Editor / Viewer */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {!currentTemplate ? (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <p className="text-lg font-semibold mb-2">Aucun template sélectionné</p>
              <p className="text-sm">Créez ou sélectionnez un template pour commencer</p>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="bg-white border-b border-gray-200 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                      className="text-2xl font-bold text-gray-900 border-b-2 border-indigo-500 focus:outline-none px-2 py-1"
                      placeholder="Nom du template"
                    />
                  ) : (
                    <h1 className="text-2xl font-bold text-gray-900">{currentTemplate.name}</h1>
                  )}
                  {isEditing ? (
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      className="mt-2 w-full px-2 py-1 text-sm text-gray-600 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      rows={2}
                      placeholder="Description du template"
                    />
                  ) : (
                    <p className="text-sm text-gray-600 mt-1">{currentTemplate.description}</p>
                  )}
                </div>
                {isEditing && (
                  <div className="flex items-center gap-3 ml-6">
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      onClick={handleSaveTemplate}
                      className="flex items-center gap-2 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      Enregistrer
                    </button>
                  </div>
                )}
              </div>

              {isEditing && (
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Durée typique
                    </label>
                    <input
                      type="text"
                      value={editForm.duration}
                      onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: 6 mois, 3 semaines..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Couleur
                    </label>
                    <input
                      type="color"
                      value={editForm.color}
                      onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                      className="w-full h-10 border border-gray-300 rounded-lg cursor-pointer"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Categories & Tasks */}
            <div className="flex-1 overflow-y-auto p-6">
              <div className="max-w-5xl mx-auto space-y-4">
                {currentTemplate.categories.map((category, catIndex) => (
                  <div key={catIndex} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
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
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Nom de la catégorie"
                          />
                          <input
                            type="color"
                            value={category.color}
                            onChange={(e) => updateCategory(catIndex, 'color', e.target.value)}
                            className="w-12 h-10 border border-gray-300 rounded-lg cursor-pointer"
                          />
                          <button
                            onClick={() => deleteCategory(catIndex)}
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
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
                          <div key={taskIndex} className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                            {isEditing ? (
                              <div className="space-y-3">
                                <input
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => updateTask(catIndex, taskIndex, 'title', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold"
                                  placeholder="Titre de la tâche"
                                />
                                <textarea
                                  value={task.description}
                                  onChange={(e) => updateTask(catIndex, taskIndex, 'description', e.target.value)}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                  rows={2}
                                  placeholder="Description"
                                />
                                <div className="grid grid-cols-5 gap-3">
                                  <select
                                    value={task.lead}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'lead', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                  >
                                    {LEAD_OPTIONS.map(lead => (
                                      <option key={lead} value={lead}>{lead}</option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    value={task.startOffset}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'startOffset', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                    placeholder="Début (S-24)"
                                  />
                                  <input
                                    type="text"
                                    value={task.endOffset}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'endOffset', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                    placeholder="Fin (S-20)"
                                  />
                                  <select
                                    value={task.priority}
                                    onChange={(e) => updateTask(catIndex, taskIndex, 'priority', e.target.value)}
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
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
                                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                                    placeholder="Heures"
                                  />
                                </div>
                                <div className="flex justify-end">
                                  <button
                                    onClick={() => deleteTask(catIndex, taskIndex)}
                                    className="flex items-center gap-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-100 rounded-lg"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Supprimer la tâche
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-1">{task.title}</h4>
                                {task.description && (
                                  <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                )}
                                <div className="flex items-center gap-4 text-xs text-gray-500">
                                  <span>👤 {task.lead}</span>
                                  <span>📅 {task.startOffset} → {task.endOffset}</span>
                                  <span>⏱️ {task.estimatedHours}h</span>
                                  <span className="px-2 py-0.5 bg-gray-200 rounded">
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
                            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors"
                          >
                            <Plus className="w-4 h-4" />
                            Ajouter une tâche
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {isEditing && (
                  <button
                    onClick={addCategory}
                    className="w-full flex items-center justify-center gap-2 px-6 py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-600 hover:border-indigo-500 hover:text-indigo-600 transition-colors"
                  >
                    <Plus className="w-5 h-5" />
                    Ajouter une catégorie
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
