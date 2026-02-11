import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import { useAppStore } from '../../../store/appStore';
import {
  Page,
  PageHeader,
  FilterBar,
  FilterSelect,
  ResultsCount,
  Grid,
  Flex,
  Stack,
  Inline,
  Card,
  CardFooter,
  Button,
  IconButton,
  Badge,
  EmptyState,
  Alert,
  Description,
  Title,
  Muted,
  InfoRow,
  Caption,
  Small,
  TabList,
  TabItem,
  EntityLink,
} from '../../../components/ui';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Award,
  CheckCircle,
  Copy,
  FolderTree,
  Eye,
  GripVertical,
  ArrowLeft,
} from 'lucide-react';
import {
  ModuleCard,
  ModuleDetailModal,
  AddModuleModal,
  AddCursusModal,
  DuplicateModuleModal,
  MODULE_CATEGORIES,
  SEMESTERS,
  ICON_MAP,
  calculateModuleHours,
} from './components';
import { formatDuration } from '../../../utils/format';

export default function Modules() {
  const navigate = useNavigate();
  const {
    modules,
    cursus,
    fetchModules,
    fetchCursus,
    addModule: apiAddModule,
    updateModule: apiUpdateModule,
    deleteModule: apiDeleteModule,
    addCursus,
    updateCursus,
    deleteCursus
  } = useApiStore();

  const {
    duplicateModule
  } = useAppStore();

  const [activeView, setActiveView] = useState('cursus');
  const [selectedCursus, setSelectedCursus] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [editModule, setEditModule] = useState(null);
  const [editCursus, setEditCursus] = useState(null);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [showAddCursusModal, setShowAddCursusModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [moduleToDuplicate, setModuleToDuplicate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');

  // Drag and drop using refs to avoid re-render issues
  const dragIndexRef = useRef(null);

  useEffect(() => {
    fetchModules();
    fetchCursus();
  }, [fetchModules, fetchCursus]);

  const displayModules = selectedCursus
    ? modules.filter(m => m.cursusId === (selectedCursus._id || selectedCursus.id))
    : modules;

  const filteredModules = displayModules.filter(m => {
    const matchesSearch = searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || m.category === filterCategory;
    const matchesSemester = filterSemester === 'all' || m.semester === filterSemester;
    return matchesSearch && matchesCategory && matchesSemester;
  }).sort((a, b) => {
    if (selectedCursus) {
      const orderA = a.moduleOrder ?? 999;
      const orderB = b.moduleOrder ?? 999;
      return orderA - orderB;
    }
    return 0;
  });

  const handleAddOrUpdateModule = async (module) => {
    try {
      if (editModule) {
        await apiUpdateModule(editModule._id || editModule.id, module);
      } else {
        await apiAddModule(module);
      }
      setEditModule(null);
      setShowAddModuleModal(false);
    } catch (error) {
      console.error('Error saving module:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleDeleteModule = async (id) => {
    if (confirm('Etes-vous sur de vouloir supprimer ce module ?')) {
      try {
        await apiDeleteModule(id);
      } catch (error) {
        console.error('Error deleting module:', error);
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  const handleAddOrUpdateCursus = (cursusData) => {
    if (editCursus) {
      updateCursus(editCursus._id, cursusData);
    } else {
      addCursus(cursusData);
    }
    setEditCursus(null);
    setShowAddCursusModal(false);
  };

  const handleDeleteCursus = (id) => {
    const moduleCount = modules.filter(m => m.cursusId === id).length;
    if (moduleCount > 0) {
      if (!confirm(`Ce cursus contient ${moduleCount} module(s). Tous les modules seront supprimes. Continuer ?`)) {
        return;
      }
    } else {
      if (!confirm('Etes-vous sur de vouloir supprimer ce cursus ?')) {
        return;
      }
    }
    deleteCursus(id);
    if (selectedCursus?.id === id) {
      setSelectedCursus(null);
    }
  };

  const handleDuplicateModule = (targetCursusId) => {
    if (moduleToDuplicate) {
      duplicateModule(moduleToDuplicate.id, targetCursusId);
      setShowDuplicateModal(false);
      setModuleToDuplicate(null);
    }
  };

  const handleModuleDragStart = (e, index) => {
    dragIndexRef.current = index;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', index.toString());
    // Add visual feedback to dragged element
    e.currentTarget.style.opacity = '0.5';
  };

  const handleModuleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleModuleDragEnter = (e, index) => {
    e.preventDefault();
    if (dragIndexRef.current !== null && dragIndexRef.current !== index) {
      e.currentTarget.style.borderColor = '#22c55e';
      e.currentTarget.style.backgroundColor = '#f0fdf4';
    }
  };

  const handleModuleDragLeave = (e) => {
    e.currentTarget.style.borderColor = '';
    e.currentTarget.style.backgroundColor = '';
  };

  const handleModuleDrop = async (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = '';
    e.currentTarget.style.backgroundColor = '';

    const dragIndex = dragIndexRef.current;
    if (dragIndex === null || dragIndex === dropIndex) {
      dragIndexRef.current = null;
      return;
    }

    // Calculate affected range
    const minIndex = Math.min(dragIndex, dropIndex);
    const maxIndex = Math.max(dragIndex, dropIndex);

    // Build reordered list
    const reorderedModules = [...filteredModules];
    const draggedModule = reorderedModules[dragIndex];
    reorderedModules.splice(dragIndex, 1);
    reorderedModules.splice(dropIndex, 0, draggedModule);

    // Only update modules in the affected range (optimization)
    // Send full module data with updated moduleOrder to ensure backend saves it
    const modulesToUpdate = reorderedModules
      .slice(minIndex, maxIndex + 1)
      .map((mod, i) => ({
        ...mod,
        moduleOrder: minIndex + i
      }));

    dragIndexRef.current = null;

    try {
      // Update affected modules in parallel with full module data
      await Promise.all(
        modulesToUpdate.map((mod) =>
          apiUpdateModule(mod._id || mod.id, {
            ...mod,
            moduleOrder: mod.moduleOrder
          })
        )
      );
      // Verify save by refetching
      await fetchModules();
    } catch (err) {
      console.error('Error reordering modules:', err);
      await fetchModules();
    }
  };

  const handleModuleDragEnd = (e) => {
    e.currentTarget.style.opacity = '';
    dragIndexRef.current = null;
  };

  const statsModules = selectedCursus
    ? modules.filter(m => m.cursusId === selectedCursus.id)
    : modules;

  const stats = {
    cursus: cursus.length,
    total: statsModules.length,
    active: statsModules.filter(m => m.status === 'active').length,
    totalCredits: statsModules.reduce((sum, m) => sum + (Number(m.credits) || 0), 0),
    totalHours: statsModules.reduce((sum, m) => sum + (Number(m.hours) || 0), 0),
  };

  const categoryOptions = [
    { value: 'all', label: 'Toutes categories' },
    ...MODULE_CATEGORIES.map(c => ({ value: c.id, label: c.label }))
  ];

  const semesterOptions = [
    { value: 'all', label: 'Tous semestres' },
    ...SEMESTERS.map(s => ({ value: s.id, label: s.label }))
  ];

  // Navigate to module detail page
  const handleViewModule = (module) => {
    navigate(`/modules/${module._id || module.id}`);
  };

  return (
    <Page>
      <PageHeader
        title={selectedCursus ? selectedCursus.name : "Modules & Cursus"}
        subtitle={selectedCursus
          ? `${filteredModules.length} module${filteredModules.length > 1 ? 's' : ''} dans ce cursus`
          : `${cursus.length} cursus, ${modules.length} modules`
        }
        actions={
          <Flex gap={2}>
            {selectedCursus && (
              <Button
                variant="secondary"
                icon={ArrowLeft}
                onClick={() => { setSelectedCursus(null); setActiveView('cursus'); }}
              >
                Retour
              </Button>
            )}
            {activeView === 'cursus' ? (
              <Button
                variant="primary-solid"
                icon={Plus}
                onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              >
                Nouveau cursus
              </Button>
            ) : (
              <Button
                variant="primary-solid"
                icon={Plus}
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
              >
                Nouveau module
              </Button>
            )}
          </Flex>
        }
      />

      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder={activeView === 'cursus' ? "Rechercher un cursus..." : "Rechercher un module..."}
        actions={
          <Flex gap={2}>
            <ResultsCount
              count={activeView === 'cursus' ? cursus.length : filteredModules.length}
              total={activeView === 'cursus' ? cursus.length : displayModules.length}
              label={activeView === 'cursus' ? "cursus" : "module"}
            />
            {!selectedCursus && (
              <TabList value={activeView} onChange={setActiveView}>
                <TabItem value="cursus">Cursus</TabItem>
                <TabItem value="modules">Modules</TabItem>
              </TabList>
            )}
          </Flex>
        }
      >
        {activeView === 'modules' && (
          <>
            <FilterSelect
              value={filterCategory}
              onChange={setFilterCategory}
              options={categoryOptions}
            />
            <FilterSelect
              value={filterSemester}
              onChange={setFilterSemester}
              options={semesterOptions}
            />
          </>
        )}
      </FilterBar>

      {activeView === 'cursus' && (
        <>
          <Grid columns={3}>
            {cursus.map(cur => {
              const cursusId = cur._id || cur.id;
              const curModules = modules.filter(m => m.cursusId === cursusId);
              const CursusIcon = ICON_MAP[cur.icon] || FolderTree;
              return (
                <Card
                  key={cursusId}
                  hover
                  className="py-4 border-b border-gray-100 group"
                  onClick={() => { setSelectedCursus(cur); setActiveView('modules'); }}
                >
                  <Flex justify="between" align="start" className="mb-3">
                    <Flex className={`p-2 rounded-lg ${cur.color}`}>
                      <CursusIcon size={14} strokeWidth={1.5} className="text-white" />
                    </Flex>
                    <Inline gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                      <IconButton
                        icon={Edit2}
                        onClick={(e) => { e.stopPropagation(); setEditCursus(cur); setShowAddCursusModal(true); }}
                      />
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={(e) => { e.stopPropagation(); handleDeleteCursus(cursusId); }}
                      />
                    </Inline>
                  </Flex>
                  <Title className="mb-1">{cur.name}</Title>
                  <Description className="mb-3 line-clamp-2">{cur.description}</Description>
                  <Inline gap={4}>
                    <Caption><InfoRow icon={Clock}>{formatDuration(cur.durationMonths, cur.duration)}</InfoRow></Caption>
                    <Caption><InfoRow icon={BookOpen}>
                      {curModules.length} module{curModules.length > 1 ? 's' : ''}
                    </InfoRow></Caption>
                  </Inline>
                  <CardFooter>
                    <Muted>{cur.level}</Muted>
                  </CardFooter>
                </Card>
              );
            })}
          </Grid>

          {cursus.length === 0 && (
            <EmptyState
              icon={FolderTree}
              title="Aucun cursus"
              description="Creez votre premier programme de formation."
              action={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              actionLabel="Nouveau cursus"
              actionIcon={Plus}
            />
          )}
        </>
      )}

      {activeView === 'modules' && (
        <Stack gap={4}>
          {selectedCursus && (
            <Inline gap={2} className="text-sm">
              <Button
                variant="ghost"
                onClick={() => { setSelectedCursus(null); setActiveView('cursus'); }}
              >
                Cursus
              </Button>
              <Muted>/</Muted>
              <Title>{selectedCursus.name}</Title>
            </Inline>
          )}

          <FilterBar
            search={searchQuery}
            onSearchChange={setSearchQuery}
            searchPlaceholder="Rechercher un module..."
            actions={
              <Button
                variant="primary"
                icon={Plus}
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
              >
                Nouveau module
              </Button>
            }
          >
            <FilterSelect
              value={filterCategory}
              onChange={setFilterCategory}
              options={categoryOptions}
            />
            <FilterSelect
              value={filterSemester}
              onChange={setFilterSemester}
              options={semesterOptions}
            />
          </FilterBar>

          {selectedCursus ? (
            <Stack gap={1}>
              <Alert variant="info" title="Ordre de demarrage">
                Glissez-deposez les modules pour definir leur ordre de demarrage dans le planning. Les modules peuvent se chevaucher mais commenceront dans cet ordre.
              </Alert>
              {filteredModules.map((module, index) => (
                <Card
                  key={module._id || module.id}
                  draggable
                  onDragStart={(e) => handleModuleDragStart(e, index)}
                  onDragOver={handleModuleDragOver}
                  onDragEnter={(e) => handleModuleDragEnter(e, index)}
                  onDragLeave={handleModuleDragLeave}
                  onDrop={(e) => handleModuleDrop(e, index)}
                  onDragEnd={handleModuleDragEnd}
                  className="py-4 cursor-move border-b border-gray-100"
                >
                  <Flex gap={4}>
                    <Flex className="flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                      <GripVertical size={14} strokeWidth={1.5} />
                    </Flex>

                    <Flex className="w-8 h-8 rounded-lg bg-gray-50 text-gray-600 text-xs font-mono flex-shrink-0">
                      #{index + 1}
                    </Flex>

                    <Stack gap={1} className="flex-1 min-w-0">
                      <Inline gap={2}>
                        <Title className="truncate">{module.name}</Title>
                        <Muted className="font-mono">{module.code}</Muted>
                      </Inline>
                      <Inline gap={4}>
                        <Small muted>{module.semester}</Small>
                        <Small muted>{module.credits} credits</Small>
                        <Small muted>{calculateModuleHours(module)}h</Small>
                        {module.phases && (
                          <Small muted>{module.phases.length} phase(s)</Small>
                        )}
                      </Inline>
                    </Stack>

                    <Inline gap={1} className="flex-shrink-0">
                      <IconButton icon={Eye} onClick={() => setSelectedModule(module)} title="Voir details" />
                      <IconButton icon={Edit2} onClick={() => { setEditModule(module); setShowAddModuleModal(true); }} title="Modifier" />
                      <IconButton icon={Copy} onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }} title="Dupliquer" />
                      <IconButton icon={Trash2} variant="danger-ghost" onClick={() => handleDeleteModule(module._id || module.id)} title="Supprimer" />
                    </Inline>
                  </Flex>
                </Card>
              ))}
            </Stack>
          ) : (
            <Grid columns={3}>
              {filteredModules.map(module => (
                <Card key={module._id || module.id} className="relative group">
                  <ModuleCard
                    module={module}
                    onView={setSelectedModule}
                    onEdit={(module) => { setEditModule(module); setShowAddModuleModal(true); }}
                    onDelete={handleDeleteModule}
                  />
                  <IconButton
                    icon={Copy}
                    className="absolute top-4 right-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                    title="Dupliquer vers un autre cursus"
                  />
                </Card>
              ))}
            </Grid>
          )}

          {filteredModules.length === 0 && (
            <EmptyState
              icon={BookOpen}
              title="Aucun module trouve"
              description={selectedCursus ? 'Aucun module dans ce cursus.' : 'Creez votre premier module pedagogique.'}
              action={() => { setEditModule(null); setShowAddModuleModal(true); }}
              actionLabel="Nouveau module"
              actionIcon={Plus}
            />
          )}
        </Stack>
      )}

      {selectedModule && (
        <ModuleDetailModal
          module={selectedModule}
          onClose={() => setSelectedModule(null)}
        />
      )}

      {showAddModuleModal && (
        <AddModuleModal
          editModule={editModule}
          cursus={cursus}
          onClose={() => { setShowAddModuleModal(false); setEditModule(null); }}
          onAdd={handleAddOrUpdateModule}
        />
      )}

      {showAddCursusModal && (
        <AddCursusModal
          editCursus={editCursus}
          onClose={() => { setShowAddCursusModal(false); setEditCursus(null); }}
          onSave={handleAddOrUpdateCursus}
        />
      )}

      {showDuplicateModal && moduleToDuplicate && (
        <DuplicateModuleModal
          module={moduleToDuplicate}
          cursus={cursus}
          currentCursusId={moduleToDuplicate.cursusId}
          onClose={() => { setShowDuplicateModal(false); setModuleToDuplicate(null); }}
          onDuplicate={handleDuplicateModule}
        />
      )}
    </Page>
  );
}
