import { useState } from 'react';
import { usePlanningStore } from '../../../store/planningStore';
import { LEAD_OPTIONS, PRIORITY_OPTIONS } from '../../../data/planningTemplates';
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
  Textarea,
  Button,
  IconButton,
  Badge,
  EmptyState,
} from '../../../components/ui';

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
    setEditForm(JSON.parse(JSON.stringify(template)));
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

  return (
    <Page className="h-full">
      <Flex align="stretch" gap={0} className="h-full bg-white">
        {/* Template List Sidebar */}
        <Stack gap={0} className="w-80 bg-gray-50">
          <Stack gap={4} className="p-6">
            <CardTitle className="text-lg">Templates de Retro Planning</CardTitle>
            <Button
              variant="primary"
              icon={Plus}
              onClick={handleCreateTemplate}
              className="w-full justify-center"
            >
              Nouveau Template
            </Button>
          </Stack>

          <Stack gap={3} className="flex-1 overflow-y-auto px-4 pb-4">
            {templates.map(template => (
              <Card
                key={template.id}
                bordered
                hover
                onClick={() => {
                  setSelectedTemplate(template.id);
                  setIsEditing(false);
                }}
                className={selectedTemplate === template.id && !isEditing ? 'border-primary-500/30' : ''}
              >
                <CardContent>
                  <Flex justify="between" align="start" className="mb-2">
                    <CardTitle>{template.name}</CardTitle>
                    <Flex
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: template.color }}
                    />
                  </Flex>
                  <CardDescription className="line-clamp-2 mb-3">{template.description}</CardDescription>
                  <Inline gap={2} className="text-xs text-gray-400">
                    <Badge>{template.categories.length} categories</Badge>
                    <Badge>{template.duration}</Badge>
                  </Inline>
                  <Inline gap={2} className="mt-3">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Edit}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditTemplate(template);
                      }}
                    >
                      Modifier
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      icon={Copy}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicateTemplate(template);
                      }}
                    >
                      Dupliquer
                    </Button>
                    <IconButton
                      icon={Trash2}
                      variant="danger-ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTemplate(template.id);
                      }}
                    />
                  </Inline>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Stack>

        {/* Template Editor / Viewer */}
        <Stack gap={0} className="flex-1 overflow-hidden bg-white">
          {!currentTemplate ? (
            <EmptyState
              icon={FileText}
              title="Aucun template selectionne"
              description="Creez ou selectionnez un template pour commencer"
              className="flex-1"
            />
          ) : (
            <>
              {/* Header */}
              <Stack gap={4} className="bg-gray-50 px-8 py-6">
                <Flex justify="between" align="start">
                  <Stack gap={2} className="flex-1">
                    {isEditing ? (
                      <>
                        <Input
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="text-2xl font-semibold"
                          placeholder="Nom du template"
                        />
                        <Textarea
                          value={editForm.description}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          rows={2}
                          placeholder="Description du template"
                        />
                      </>
                    ) : (
                      <>
                        <CardTitle className="text-2xl">{currentTemplate.name}</CardTitle>
                        <CardDescription>{currentTemplate.description}</CardDescription>
                      </>
                    )}
                  </Stack>
                  {isEditing && (
                    <Inline gap={3} className="ml-6">
                      <Button variant="secondary" onClick={handleCancelEdit}>
                        Annuler
                      </Button>
                      <Button variant="primary" icon={Save} onClick={handleSaveTemplate}>
                        Enregistrer
                      </Button>
                    </Inline>
                  )}
                </Flex>

                {isEditing && (
                  <Grid columns={2} gap={4}>
                    <FormField label="Duree typique">
                      <Input
                        value={editForm.duration}
                        onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
                        placeholder="Ex: 6 mois, 3 semaines..."
                      />
                    </FormField>
                    <FormField label="Couleur">
                      <Input
                        type="color"
                        value={editForm.color}
                        onChange={(e) => setEditForm({ ...editForm, color: e.target.value })}
                        className="h-10 cursor-pointer"
                      />
                    </FormField>
                  </Grid>
                )}
              </Stack>

              {/* Categories & Tasks */}
              <Stack gap={4} className="flex-1 overflow-y-auto p-8">
                <Stack gap={4} className="max-w-5xl mx-auto w-full">
                  {currentTemplate.categories.map((category, catIndex) => (
                    <Card key={catIndex} bordered className="overflow-hidden">
                      <Flex
                        justify="between"
                        className="px-6 py-4 cursor-pointer"
                        style={{ backgroundColor: isEditing ? '#f3f4f6' : category.color }}
                        onClick={() => toggleCategory(category.name)}
                      >
                        {isEditing ? (
                          <Flex gap={3} className="flex-1" onClick={(e) => e.stopPropagation()}>
                            <Input
                              value={category.name}
                              onChange={(e) => updateCategory(catIndex, 'name', e.target.value)}
                              placeholder="Nom de la categorie"
                              className="flex-1"
                            />
                            <Input
                              type="color"
                              value={category.color}
                              onChange={(e) => updateCategory(catIndex, 'color', e.target.value)}
                              className="w-12 h-10 cursor-pointer"
                            />
                            <IconButton
                              icon={Trash2}
                              variant="danger-ghost"
                              onClick={() => deleteCategory(catIndex)}
                            />
                          </Flex>
                        ) : (
                          <Inline gap={2}>
                            {expandedCategories.includes(category.name) ? (
                              <ChevronDown size={14} strokeWidth={1.5} className="text-white" />
                            ) : (
                              <ChevronRight size={14} strokeWidth={1.5} className="text-white" />
                            )}
                            <CardTitle className="text-white">
                              {category.name} ({category.tasks.length})
                            </CardTitle>
                          </Inline>
                        )}
                      </Flex>

                      {(expandedCategories.includes(category.name) || isEditing) && (
                        <CardContent className="p-6">
                          <Stack gap={3}>
                            {category.tasks.map((task, taskIndex) => (
                              <Card key={taskIndex} bordered className="p-5">
                                {isEditing ? (
                                  <Stack gap={4}>
                                    <Input
                                      value={task.title}
                                      onChange={(e) => updateTask(catIndex, taskIndex, 'title', e.target.value)}
                                      placeholder="Titre de la tache"
                                      className="font-medium"
                                    />
                                    <Textarea
                                      value={task.description}
                                      onChange={(e) => updateTask(catIndex, taskIndex, 'description', e.target.value)}
                                      rows={2}
                                      placeholder="Description"
                                    />
                                    <Grid columns={5} gap={3}>
                                      <Select
                                        value={task.lead}
                                        onChange={(e) => updateTask(catIndex, taskIndex, 'lead', e.target.value)}
                                        fullWidth
                                      >
                                        {LEAD_OPTIONS.map(lead => (
                                          <option key={lead} value={lead}>{lead}</option>
                                        ))}
                                      </Select>
                                      <Input
                                        value={task.startOffset}
                                        onChange={(e) => updateTask(catIndex, taskIndex, 'startOffset', e.target.value)}
                                        placeholder="Debut (S-24)"
                                      />
                                      <Input
                                        value={task.endOffset}
                                        onChange={(e) => updateTask(catIndex, taskIndex, 'endOffset', e.target.value)}
                                        placeholder="Fin (S-20)"
                                      />
                                      <Select
                                        value={task.priority}
                                        onChange={(e) => updateTask(catIndex, taskIndex, 'priority', e.target.value)}
                                        fullWidth
                                      >
                                        {PRIORITY_OPTIONS.map(priority => (
                                          <option key={priority.value} value={priority.value}>
                                            {priority.label}
                                          </option>
                                        ))}
                                      </Select>
                                      <Input
                                        type="number"
                                        value={task.estimatedHours}
                                        onChange={(e) => updateTask(catIndex, taskIndex, 'estimatedHours', parseInt(e.target.value) || 0)}
                                        placeholder="Heures"
                                      />
                                    </Grid>
                                    <Flex justify="end">
                                      <Button
                                        variant="danger"
                                        size="sm"
                                        icon={Trash2}
                                        onClick={() => deleteTask(catIndex, taskIndex)}
                                      >
                                        Supprimer la tache
                                      </Button>
                                    </Flex>
                                  </Stack>
                                ) : (
                                  <Stack gap={2}>
                                    <CardTitle>{task.title}</CardTitle>
                                    {task.description && (
                                      <CardDescription>{task.description}</CardDescription>
                                    )}
                                    <Inline gap={3} className="text-xs text-gray-500">
                                      <Card bordered className="px-2.5 py-1.5">
                                        <Inline gap={1.5}>
                                          <User size={14} strokeWidth={1.5} />
                                          {task.lead}
                                        </Inline>
                                      </Card>
                                      <Card bordered className="px-2.5 py-1.5">
                                        <Inline gap={1.5}>
                                          <Calendar size={14} strokeWidth={1.5} />
                                          {task.startOffset} - {task.endOffset}
                                        </Inline>
                                      </Card>
                                      <Card bordered className="px-2.5 py-1.5">
                                        <Inline gap={1.5}>
                                          <Clock size={14} strokeWidth={1.5} />
                                          {task.estimatedHours}h
                                        </Inline>
                                      </Card>
                                      <Badge variant={getPriorityVariant(task.priority)}>
                                        {PRIORITY_OPTIONS.find(p => p.value === task.priority)?.label}
                                      </Badge>
                                    </Inline>
                                  </Stack>
                                )}
                              </Card>
                            ))}

                            {isEditing && (
                              <Button
                                variant="primary"
                                icon={Plus}
                                onClick={() => addTask(catIndex)}
                                className="w-full justify-center py-3"
                              >
                                Ajouter une tache
                              </Button>
                            )}
                          </Stack>
                        </CardContent>
                      )}
                    </Card>
                  ))}

                  {isEditing && (
                    <Button
                      variant="primary"
                      icon={Plus}
                      onClick={addCategory}
                      className="w-full justify-center py-4"
                    >
                      Ajouter une categorie
                    </Button>
                  )}
                </Stack>
              </Stack>
            </>
          )}
        </Stack>
      </Flex>
    </Page>
  );
}
