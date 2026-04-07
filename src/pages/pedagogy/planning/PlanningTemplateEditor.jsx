import { usePlanningStore } from '../../../store/planningStore';
import { PLANNING_TEMPLATES } from '../../../config/planning';
import { useURLState, useURLTab } from '../../../hooks';
import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  PageHeader,
  Card,
  Stack,
  Flex,
  Button,
  IconButton,
  Tabs,
  Tab,
  TabPanel,
  Badge,
  EmptyState,
  Heading,
  Input,
  Divider,
} from '../../../components/ui';
import {
  Plus,
  LayoutTemplate,
  Search,
  Settings,
  Layers,
  Copy,
  Trash2,
  Edit,
  Clock,
} from 'lucide-react';
import {
  TemplateList,
  TemplateDetail,
} from './components/template-editor';

/**
 * TemplateEditor - Gestion des modèles de rétro-planning
 *
 * Routes:
 * - /planning/templates                  → Liste + vue détail
 * - /planning/templates/new              → Formulaire création
 * - /planning/templates/:id/edit         → Formulaire édition
 *
 * URL State:
 * - ?selected=:id    → Template sélectionné
 * - ?tab=phases|settings → Tab actif dans le détail
 * - ?q=search        → Recherche
 */
export default function TemplateEditor() {
  const navigate = useNavigate();
  const { templates, setTemplates } = usePlanningStore();

  // URL-synced state
  const [selectedId, setSelectedId] = useURLState('selected', null);
  const [searchQuery, setSearchQuery] = useURLState('q', '');
  const [activeTab, setActiveTab] = useURLTab('phases');

  // Load templates from config on mount
  useEffect(() => {
    if (templates.length === 0) {
      console.log('📦 Loading initial templates from config');
      setTemplates(PLANNING_TEMPLATES);
    } else {
      console.log('📋 Templates in store:', templates.length, templates);
    }
  }, [templates.length, setTemplates]);

  // Get selected template
  const selectedTemplate = useMemo(() => {
    return templates.find(t => t.id === selectedId);
  }, [templates, selectedId]);

  // Filter templates by search
  const filteredTemplates = useMemo(() => {
    if (!searchQuery) {
      console.log('🔍 All templates to display:', templates.map(t => ({ id: t.id, name: t.name, duration: t.duration })));
      return templates;
    }
    const query = searchQuery.toLowerCase();
    return templates.filter(t =>
      t.name?.toLowerCase().includes(query) ||
      t.description?.toLowerCase().includes(query)
    );
  }, [templates, searchQuery]);

  // Handlers
  const handleCreateTemplate = () => {
    navigate('/planning-templates/new');
  };

  const handleEditTemplate = (templateId) => {
    navigate(`/planning-templates/${templateId}/edit`);
  };

  const handleDuplicateTemplate = (template) => {
    const duplicate = {
      ...JSON.parse(JSON.stringify(template)),
      id: `template-${Date.now()}`,
      name: `${template.name} (copie)`,
    };
    setTemplates([...templates, duplicate]);
    setSelectedId(duplicate.id);
  };

  const handleDeleteTemplate = (templateId) => {
    const updated = templates.filter(t => t.id !== templateId);
    setTemplates(updated);
    if (selectedId === templateId) {
      setSelectedId(null);
    }
  };

  return (
    <Page fillHeight>
      <PageHeader
        title="Modèles de Rétro-Planning"
        subtitle="Créez et gérez vos modèles réutilisables"
        icon={LayoutTemplate}
        actions={
          <Button
            variant="primary-solid"
            icon={Plus}
            onClick={handleCreateTemplate}
          >
            Nouveau Modèle
          </Button>
        }
      />

      <Flex align="stretch" gap={0} className="flex-1 overflow-hidden">
        {/* Sidebar - Liste des templates */}
        <Stack gap={0} className="w-80 border-r border-[var(--border-default)] bg-[var(--bg-surface)]">
          {/* Search */}
          <div className="p-3 border-b border-[var(--border-default)]">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un modèle..."
            />
          </div>

          {/* Template List */}
          <Stack gap={2} className="flex-1 overflow-y-auto p-3">
            {filteredTemplates.length === 0 ? (
              <EmptyState
                icon={LayoutTemplate}
                title="Aucun modèle"
                description={searchQuery ? "Aucun modèle ne correspond" : "Créez votre premier modèle"}
                className="py-12"
              />
            ) : (
              filteredTemplates.map(template => (
                <TemplateList
                  key={template.id}
                  template={template}
                  isSelected={selectedId === template.id}
                  onClick={() => setSelectedId(template.id)}
                />
              ))
            )}
          </Stack>
        </Stack>

        {/* Main Content - Template Detail */}
        <Stack gap={0} className="flex-1 overflow-hidden bg-white">
          {!selectedTemplate ? (
            <EmptyState
              icon={LayoutTemplate}
              title="Aucun modèle sélectionné"
              description="Sélectionnez un modèle ou créez-en un nouveau"
              className="flex-1"
            />
          ) : (
            <>
              {/* Header */}
              <Stack gap={3} className="border-b border-[var(--border-default)] px-6 py-4">
                <Flex justify="between" align="start">
                  <Stack gap={1}>
                    <Heading level={1} className="text-lg font-medium text-[var(--text-primary)]">
                      {selectedTemplate.name}
                    </Heading>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {selectedTemplate.description}
                    </p>
                  </Stack>

                  <Flex gap={2}>
                    <IconButton
                      icon={Edit}
                      variant="ghost"
                      onClick={() => handleEditTemplate(selectedTemplate.id)}
                      title="Modifier"
                    />
                    <IconButton
                      icon={Copy}
                      variant="ghost"
                      onClick={() => handleDuplicateTemplate(selectedTemplate)}
                      title="Dupliquer"
                    />
                    <IconButton
                      icon={Trash2}
                      variant="danger-ghost"
                      onClick={() => handleDeleteTemplate(selectedTemplate.id)}
                      title="Supprimer"
                    />
                  </Flex>
                </Flex>

                {/* Stats */}
                <Flex gap={3}>
                  <Badge variant="neutral">
                    <Clock size={16} className="mr-1" />
                    {selectedTemplate.duration}
                  </Badge>
                  <Badge variant="neutral">
                    <Layers size={16} className="mr-1" />
                    {selectedTemplate.categories.length} phases
                  </Badge>
                  <Badge variant="neutral">
                    {selectedTemplate.categories.reduce((sum, cat) => sum + cat.tasks.length, 0)} tâches
                  </Badge>
                </Flex>
              </Stack>

              {/* Tabs */}
              <Card className="mx-6 mt-4">
                <Tabs value={activeTab} onChange={setActiveTab}>
                  <Tab value="phases" icon={Layers}>
                    Phases & Tâches
                  </Tab>
                  <Tab value="settings" icon={Settings}>
                    Paramètres
                  </Tab>
                </Tabs>
              </Card>

              {/* Tab Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4">
                <TabPanel value={activeTab} activeValue="phases">
                  <TemplateDetail
                    template={selectedTemplate}
                    onUpdate={(updated) => {
                      const newTemplates = templates.map(t =>
                        t.id === updated.id ? updated : t
                      );
                      setTemplates(newTemplates);
                    }}
                  />
                </TabPanel>

                <TabPanel value={activeTab} activeValue="settings">
                  <Stack gap={4}>
                    <Card>
                      <div className="p-4">
                        <Heading level={3} className="text-sm font-medium mb-3">Informations</Heading>
                        <Stack gap={2}>
                          <Flex justify="between" className="text-sm">
                            <span className="text-[var(--text-secondary)]">ID</span>
                            <code className="text-xs font-mono">{selectedTemplate.id}</code>
                          </Flex>
                          <Divider />
                          <Flex justify="between" className="text-sm">
                            <span className="text-[var(--text-secondary)]">Durée</span>
                            <span className="font-mono">{selectedTemplate.duration}</span>
                          </Flex>
                          <Divider />
                          <Flex justify="between" className="text-sm">
                            <span className="text-[var(--text-secondary)]">Couleur</span>
                            <Flex gap={2} align="center">
                              <div
                                className="w-4 h-4 rounded"
                                style={{ backgroundColor: selectedTemplate.color }}
                              />
                              <code className="text-xs font-mono">{selectedTemplate.color}</code>
                            </Flex>
                          </Flex>
                        </Stack>
                      </div>
                    </Card>
                  </Stack>
                </TabPanel>
              </div>
            </>
          )}
        </Stack>
      </Flex>
    </Page>
  );
}
