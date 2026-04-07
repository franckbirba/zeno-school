import { useState } from 'react';
import { usePlanningStore } from '../../store/planningStore';
import { LEAD_OPTIONS, PRIORITY_OPTIONS } from '../../config/planning';
import {
  Plus,
  Edit,
  Trash2,
  Save,
  Copy,
  ChevronDown,
  ChevronRight,
  User,
  Calendar,
  Clock,
  FileText,
  Layers,
  LayoutTemplate,
  Search,
  MoreVertical,
  X,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Stack,
  Flex,
  Inline,
  Grid,
  Divider,
  FormField,
  Input,
  Select,
  SearchableSelect,
  Textarea,
  Button,
  IconButton,
  Badge,
  EmptyState,
  Heading,
  useConfirmDialog,
  ConfirmDialog,
} from '../../components/ui';

export default function TemplateEditor() {
  const { templates, setTemplates } = usePlanningStore();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingTask, setEditingTask] = useState(null); // { catIndex, taskIndex }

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
    setEditForm(JSON.parse(JSON.stringify(template)));
    setIsEditing(true);
    setSelectedTemplate(template.id);
  };

  const handleDeleteTemplate = (templateId) => {
    showConfirm({
      title: 'Supprimer ce template',
      message: 'Etes-vous sur de vouloir supprimer ce template ?',
      variant: 'danger',
      onConfirm: () => {
        const updated = templates.filter(t => t.id !== templateId);
        setTemplates(updated);
        if (selectedTemplate === templateId) {
          setSelectedTemplate(null);
          setIsEditing(false);
        }
      }
    });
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

  const getPriorityVariant = (priority) => {
    switch (priority) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'success';
      default:
        return 'default';
    }
  };

  const filteredTemplates = templates.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Page className="h-full">
      <PageHeader
        title="Modèles de Rétro-Planning"
        subtitle="Créez et gérez vos modèles de rétro-planning réutilisables pour vos projets"
        icon={LayoutTemplate}
        actions={
          <Button
            variant="primary"
            icon={Plus}
            onClick={handleCreateTemplate}
          >
            Nouveau Modèle
          </Button>
        }
      />

      <Flex align="stretch" gap={0} className="flex-1 overflow-hidden">
        {/* Template List Sidebar */}
        <Stack gap={0} className="w-80 border-r border-[var(--border-default)] bg-[var(--bg-surface)]">
          <div className="p-4 border-b border-[var(--border-default)]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un modèle..."
                className="pl-10"
              />
            </div>
          </div>

          <Stack gap={2} className="flex-1 overflow-y-auto p-4">
            {filteredTemplates.length === 0 ? (
              <EmptyState
                icon={LayoutTemplate}
                title="Aucun modèle"
                description={searchQuery ? "Aucun modèle ne correspond à votre recherche" : "Créez votre premier modèle de rétro-planning"}
                className="py-12"
              />
            ) : (
              filteredTemplates.map(template => (
                <button
                  key={template.id}
                  onClick={() => {
                    setSelectedTemplate(template.id);
                    setIsEditing(false);
                    setEditingTask(null);
                  }}
                  className={`
                    w-full text-left p-4 rounded-xl transition-all
                    border border-[var(--border-default)]
                    hover:border-[var(--accent-secondary)] hover:shadow-sm
                    ${selectedTemplate === template.id && !isEditing
                      ? 'bg-[var(--accent-secondary)]/5 border-[var(--accent-secondary)] shadow-sm'
                      : 'bg-white hover:bg-[var(--bg-elevated)]'
                    }
                  `}
                >
                  <Flex justify="between" align="start" className="mb-2">
                    <Heading level={3} className="font-semibold text-[var(--text-primary)] text-sm line-clamp-1">
                      {template.name}
                    </Heading>
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: template.color }}
                    />
                  </Flex>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-3">
                    {template.description}
                  </p>
                  <Flex gap={2} className="text-xs">
                    <Badge variant="neutral" className="text-xs">
                      <Layers size={16} className="mr-1" />
                      {template.categories.length} phases
                    </Badge>
                    <Badge variant="neutral" className="text-xs">
                      <Clock size={16} className="mr-1" />
                      {template.duration}
                    </Badge>
                  </Flex>
                </button>
              ))
            )}
          </Stack>
        </Stack>

        {/* Template Editor / Viewer */}
        <Stack gap={0} className="flex-1 overflow-hidden bg-white">
          {!currentTemplate ? (
            <EmptyState
              icon={LayoutTemplate}
              title="Aucun modèle sélectionné"
              description="Sélectionnez un modèle existant ou créez-en un nouveau pour commencer"
              className="flex-1"
            />
          ) : (
            <>
              {/* Header */}
              <div className="border-b border-[var(--border-default)] bg-white px-8 py-6">
                <Flex justify="between" align="start" className="mb-4">
                  <Stack gap={2} className="flex-1">
                    {isEditing ? (
                      <>
                        <Input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="text-2xl font-semibold border-none shadow-none px-0 focus:ring-0"
                          placeholder="Nom du modèle"
                        />
                        <Textarea
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          rows={2}
                          className="border-none shadow-none px-0 focus:ring-0 resize-none"
                          placeholder="Description du modèle"
                        />
                      </>
                    ) : (
                      <>
                        <Heading level={1} className="text-2xl font-semibold text-[var(--text-primary)]">{currentTemplate.name}</Heading>
                        <p className="text-[var(--text-secondary)]">{currentTemplate.description}</p>
                      </>
                    )}
                  </Stack>

                  {isEditing ? (
                    <Inline gap={2} className="ml-6">
                      <Button variant="secondary" onClick={handleCancelEdit}>
                        Annuler
                      </Button>
                      <Button variant="primary" icon={Save} onClick={handleSaveTemplate}>
                        Enregistrer
                      </Button>
                    </Inline>
                  ) : (
                    <Inline gap={2} className="ml-6">
                      <Button
                        variant="secondary"
                        icon={Edit}
                        onClick={() => handleEditTemplate(currentTemplate)}
                      >
                        Modifier
                      </Button>
                      <Button
                        variant="secondary"
                        icon={Copy}
                        onClick={() => handleDuplicateTemplate(currentTemplate)}
                      >
                        Dupliquer
                      </Button>
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={() => handleDeleteTemplate(currentTemplate.id)}
                      />
                    </Inline>
                  )}
                </Flex>

                {isEditing && (
                  <Grid columns={3} gap={4} className="mt-4">
                    <FormField label="Durée typique">
                      <Input
                        value={editForm.duration}
                        onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                        placeholder="Ex: 6 mois, 3 semaines..."
                      />
                    </FormField>
                    <FormField label="Couleur du modèle">
                      <div className="relative">
                        <Input
                          type="color"
                          value={editForm.color}
                          onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        <div
                          className="h-10 rounded-lg border border-[var(--border-default)] flex items-center px-3 cursor-pointer"
                          style={{ backgroundColor: editForm.color + '20' }}
                        >
                          <div
                            className="w-4 h-4 rounded-full mr-2"
                            style={{ backgroundColor: editForm.color }}
                          />
                          <span className="text-sm font-mono">{editForm.color}</span>
                        </div>
                      </div>
                    </FormField>
                    <FormField label="Statistiques">
                      <div className="h-10 flex items-center text-sm text-[var(--text-secondary)]">
                        {editForm.categories.length} phases · {editForm.categories.reduce((sum, cat) => sum + cat.tasks.length, 0)} tâches
                      </div>
                    </FormField>
                  </Grid>
                )}
              </div>

              {/* Categories & Tasks */}
              <div className="flex-1 overflow-y-auto p-8 bg-[var(--bg-subtle)]">
                <div className="max-w-6xl mx-auto">
                  {currentTemplate.categories.length === 0 ? (
                    <EmptyState
                      icon={Layers}
                      title="Aucune phase définie"
                      description="Ajoutez des phases et des tâches pour structurer votre modèle de rétro-planning"
                      action={isEditing ? (
                        <Button variant="primary" icon={Plus} onClick={addCategory}>
                          Ajouter une phase
                        </Button>
                      ) : null}
                    />
                  ) : (
                    <Stack gap={4}>
                      {currentTemplate.categories.map((category, catIndex) => {
                        const isExpanded = expandedCategories.includes(category.name);

                        return (
                          <div key={catIndex} className="bg-white rounded-2xl border border-[var(--border-default)] overflow-hidden shadow-sm">
                            {/* Category Header */}
                            <div
                              className="px-6 py-4 cursor-pointer transition-colors"
                              style={{
                                backgroundColor: isEditing ? 'white' : category.color,
                                borderBottom: isEditing || isExpanded ? '1px solid var(--border-default)' : 'none'
                              }}
                              onClick={() => !isEditing && toggleCategory(category.name)}
                            >
                              {isEditing ? (
                                <Flex gap={3} align="center">
                                  <div className="relative flex-1">
                                    <Input
                                      value={category.name}
                                      onChange={(e) => updateCategory(catIndex, 'name', e.target.value)}
                                      placeholder="Nom de la phase"
                                      className="font-semibold"
                                      onClick={(e) => e.stopPropagation()}
                                    />
                                  </div>
                                  <div className="relative w-24">
                                    <Input
                                      type="color"
                                      value={category.color}
                                      onChange={(e) => updateCategory(catIndex, 'color', e.target.value)}
                                      className="absolute inset-0 opacity-0 cursor-pointer"
                                    />
                                    <div
                                      className="h-10 rounded-lg border border-[var(--border-default)] flex items-center justify-center cursor-pointer"
                                      style={{ backgroundColor: category.color }}
                                    >
                                      <div className="w-6 h-6 rounded-full bg-white/30 backdrop-blur-sm" />
                                    </div>
                                  </div>
                                  <IconButton
                                    icon={Trash2}
                                    variant="danger-ghost"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      deleteCategory(catIndex);
                                    }}
                                  />
                                </Flex>
                              ) : (
                                <Flex justify="between" align="center">
                                  <Flex gap={3} align="center">
                                    {isExpanded ? (
                                      <ChevronDown size={18} className="text-white" />
                                    ) : (
                                      <ChevronRight size={18} className="text-white" />
                                    )}
                                    <Heading level={3} className="font-semibold text-white text-base">
                                      {category.name}
                                    </Heading>
                                    <Badge variant="neutral" className="bg-white/20 text-white border-0">
                                      {category.tasks.length} tâche{category.tasks.length > 1 ? 's' : ''}
                                    </Badge>
                                  </Flex>
                                  <div
                                    className="w-3 h-3 rounded-full bg-white/30"
                                  />
                                </Flex>
                              )}
                            </div>

                            {/* Tasks List */}
                            {(isExpanded || isEditing) && (
                              <div className="p-6">
                                {category.tasks.length === 0 ? (
                                  <div className="text-center py-8 text-[var(--text-secondary)]">
                                    <p className="text-sm">Aucune tâche dans cette phase</p>
                                    {isEditing && (
                                      <Button
                                        variant="primary-ghost"
                                        icon={Plus}
                                        onClick={() => addTask(catIndex)}
                                        className="mt-4"
                                      >
                                        Ajouter la première tâche
                                      </Button>
                                    )}
                                  </div>
                                ) : (
                                  <Stack gap={3}>
                                    {category.tasks.map((task, taskIndex) => {
                                      const isTaskEditing = editingTask?.catIndex === catIndex && editingTask?.taskIndex === taskIndex;

                                      return (
                                        <div
                                          key={taskIndex}
                                          className={`
                                            p-4 rounded-xl border transition-all
                                            ${isTaskEditing
                                              ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)]/5'
                                              : 'border-[var(--border-default)] bg-white hover:border-[var(--border-hover)]'
                                            }
                                          `}
                                        >
                                          {isEditing && isTaskEditing ? (
                                            <Stack gap={4}>
                                              <Flex justify="between" align="start">
                                                <Input
                                                  value={task.title}
                                                  onChange={(e) => updateTask(catIndex, taskIndex, 'title', e.target.value)}
                                                  placeholder="Titre de la tâche"
                                                  className="font-semibold flex-1 mr-4"
                                                />
                                                <Button
                                                  variant="secondary"
                                                  size="sm"
                                                  onClick={() => setEditingTask(null)}
                                                >
                                                  Terminer
                                                </Button>
                                              </Flex>
                                              <Textarea
                                                value={task.description}
                                                onChange={(e) => updateTask(catIndex, taskIndex, 'description', e.target.value)}
                                                rows={2}
                                                placeholder="Description de la tâche"
                                              />
                                              <Grid columns={2} gap={3}>
                                                <FormField label="Responsable">
                                                  <SearchableSelect
                                                    value={task.lead}
                                                    onChange={(val) => updateTask(catIndex, taskIndex, 'lead', val)}
                                                    options={LEAD_OPTIONS.map(lead => ({ value: lead, label: lead }))}
                                                    placeholder="Sélectionner..."
                                                  />
                                                </FormField>
                                                <FormField label="Priorité">
                                                  <Select
                                                    value={task.priority}
                                                    onChange={(val) => updateTask(catIndex, taskIndex, 'priority', val)}
                                                    fullWidth
                                                    options={PRIORITY_OPTIONS}
                                                  />
                                                </FormField>
                                              </Grid>
                                              <Grid columns={3} gap={3}>
                                                <FormField label="Début (offset)">
                                                  <Input
                                                    value={task.startOffset}
                                                    onChange={(e) => updateTask(catIndex, taskIndex, 'startOffset', e.target.value)}
                                                    placeholder="Ex: S-24"
                                                  />
                                                </FormField>
                                                <FormField label="Fin (offset)">
                                                  <Input
                                                    value={task.endOffset}
                                                    onChange={(e) => updateTask(catIndex, taskIndex, 'endOffset', e.target.value)}
                                                    placeholder="Ex: S-20"
                                                  />
                                                </FormField>
                                                <FormField label="Durée estimée (h)">
                                                  <Input
                                                    type="number"
                                                    value={task.estimatedHours}
                                                    onChange={(e) => updateTask(catIndex, taskIndex, 'estimatedHours', parseInt(e.target.value) || 0)}
                                                    placeholder="8"
                                                  />
                                                </FormField>
                                              </Grid>
                                              <Flex justify="end">
                                                <Button
                                                  variant="danger-ghost"
                                                  size="sm"
                                                  icon={Trash2}
                                                  onClick={() => {
                                                    deleteTask(catIndex, taskIndex);
                                                    setEditingTask(null);
                                                  }}
                                                >
                                                  Supprimer cette tâche
                                                </Button>
                                              </Flex>
                                            </Stack>
                                          ) : (
                                            <Flex justify="between" align="start">
                                              <Stack gap={2} className="flex-1">
                                                <Heading level={4} className="font-medium text-[var(--text-primary)]">{task.title}</Heading>
                                                {task.description && (
                                                  <p className="text-sm text-[var(--text-secondary)]">{task.description}</p>
                                                )}
                                                <Flex gap={2} wrap className="mt-2">
                                                  <Badge variant="neutral" className="text-xs">
                                                    <User size={16} className="mr-1" />
                                                    {task.lead}
                                                  </Badge>
                                                  <Badge variant="neutral" className="text-xs">
                                                    <Calendar size={16} className="mr-1" />
                                                    {task.startOffset} → {task.endOffset}
                                                  </Badge>
                                                  <Badge variant="neutral" className="text-xs">
                                                    <Clock size={16} className="mr-1" />
                                                    {task.estimatedHours}h
                                                  </Badge>
                                                  <Badge variant={getPriorityVariant(task.priority)} className="text-xs">
                                                    {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                                  </Badge>
                                                </Flex>
                                              </Stack>
                                              {isEditing && (
                                                <Button
                                                  variant="secondary-ghost"
                                                  size="sm"
                                                  icon={Edit}
                                                  onClick={() => setEditingTask({ catIndex, taskIndex })}
                                                >
                                                  Modifier
                                                </Button>
                                              )}
                                            </Flex>
                                          )}
                                        </div>
                                      );
                                    })}

                                    {isEditing && (
                                      <button
                                        onClick={() => addTask(catIndex)}
                                        className="w-full py-3 rounded-xl border-2 border-dashed border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] transition-colors flex items-center justify-center gap-2 font-medium"
                                      >
                                        <Plus size={18} />
                                        Ajouter une tâche
                                      </button>
                                    )}
                                  </Stack>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {isEditing && (
                        <button
                          onClick={addCategory}
                          className="w-full py-4 rounded-2xl border-2 border-dashed border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--accent-secondary)] hover:text-[var(--accent-secondary)] transition-colors flex items-center justify-center gap-2 font-semibold"
                        >
                          <Plus size={20} />
                          Ajouter une phase
                        </button>
                      )}
                    </Stack>
                  )}
                </div>
              </div>
            </>
          )}
        </Stack>
      </Flex>
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
