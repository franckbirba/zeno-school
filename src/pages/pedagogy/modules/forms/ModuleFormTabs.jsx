import React from 'react';
import {
  Plus, X, Trash2, Edit2, Clock, Calendar,
  BarChart3, GraduationCap, CheckCircle, GripVertical,
  Users, XCircle, Target, ChevronDown, ChevronRight,
} from 'lucide-react';
import {
  Stack, Flex, Inline, Card, CardContent, ContentGrid,
  Button, IconButton, Badge, Alert,
  FormField, Input, Select, Textarea, Checkbox,
  Title, Muted, Strong, Text, Grid, InfoRow, Description,
  SimpleTable, TableHead, TableBody, TableRow, TableHeader, TableCell,
} from '../../../../components/ui';
import {
  MODULE_CATEGORIES, SEMESTERS, PHASE_TYPES,
  RECURRENCE_TYPES, WEEKDAYS, WORK_MODES,
} from '../components/constants';

// === Option arrays for Select components ===
const SEMESTER_OPTIONS = SEMESTERS.map(s => ({ value: s.id, label: s.label }));
const SECTION_OPTIONS = [
  { value: 'bachelor', label: 'Bachelor' },
  { value: 'master', label: 'Master' },
  { value: 'foundation', label: 'Foundation' },
];
const CATEGORY_OPTIONS = MODULE_CATEGORIES.map(c => ({ value: c.id, label: c.label }));
const STATUS_OPTIONS = [
  { value: 'upcoming', label: 'A venir' },
  { value: 'active', label: 'En cours' },
  { value: 'completed', label: 'Termine' },
];
const PHASE_TYPE_OPTIONS = PHASE_TYPES.map(t => ({ value: t.id, label: t.label }));
const RECURRENCE_OPTIONS = RECURRENCE_TYPES.map(t => ({ value: t.id, label: t.label }));
const WORK_MODE_OPTIONS = WORK_MODES.map(m => ({ value: m.id, label: m.label }));
const GRADING_TYPE_OPTIONS = [
  { value: 'tp', label: 'TP' },
  { value: 'project', label: 'Project' },
  { value: 'mini-project', label: 'Mini-project' },
  { value: 'defense', label: 'Defense' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'bttf', label: 'BTTF' },
  { value: 'rush', label: 'Rush' },
  { value: 'exam', label: 'Exam' },
  { value: 'other', label: 'Autre' },
];

// ==================== GENERAL TAB ====================

export function GeneralTab({ state }) {
  const {
    formData, updateField,
    cursus, pedagogicalTeam,
    gradingTemplates, loadingTemplates,
    newObjective, setNewObjective, addObjective, removeObjective,
    selectedPedagoToAdd, setSelectedPedagoToAdd, addPedago, removePedago,
  } = state;

  const cursusOptions = [
    { value: '', label: 'Aucun (a definir plus tard)' },
    ...cursus.map(c => ({ value: c._id || c.id, label: c.name })),
  ];

  const templateOptions = [
    { value: '', label: 'Aucun (defaut)' },
    ...gradingTemplates.map(t => ({ value: t.name, label: `${t.name} (${t.sourceModule || 'N/A'})` })),
  ];

  const pedagoOptions = [
    { value: '', label: 'Ajouter un intervenant...' },
    ...pedagogicalTeam
      .filter(p => !formData.pedagogoIds.includes(p.id))
      .map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName} (${p.role})` })),
  ];

  return (
    <Card>
      <CardContent>
        <Stack gap={4}>
          <ContentGrid columns={2}>
            <FormField label="Code module" required>
              <Input type="text" required value={formData.code} onChange={(e) => updateField('code', e.target.value)} placeholder="Ex: B-CPE-100" className="font-mono" />
            </FormField>
            <FormField label="Semestre" required>
              <Select required value={formData.semester} onChange={(val) => updateField('semester', val)} options={SEMESTER_OPTIONS} fullWidth />
            </FormField>
          </ContentGrid>

          <FormField label="Cursus">
            <Select value={formData.cursusId || ''} onChange={(val) => updateField('cursusId', val)} options={cursusOptions} fullWidth />
          </FormField>

          <FormField label="Nom du module" required>
            <Input type="text" required value={formData.name} onChange={(e) => updateField('name', e.target.value)} placeholder="Ex: Programmation C" />
          </FormField>

          <FormField label="Titre complet (Epitech)">
            <Input type="text" value={formData.title} onChange={(e) => updateField('title', e.target.value)} placeholder="Ex: G1 - Unix System Programming" />
            <Muted className="mt-1 text-xs">Titre complet incluant le code et la description</Muted>
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Section (Epitech)">
              <Select value={formData.section} onChange={(val) => updateField('section', val)} options={SECTION_OPTIONS} fullWidth />
            </FormField>
            <FormField label="Template de notation">
              {loadingTemplates ? (
                <Muted className="px-3 py-2 bg-[var(--bg-secondary)] rounded-lg">Chargement...</Muted>
              ) : (
                <Select value={formData.defaultGradingTemplate} onChange={(val) => updateField('defaultGradingTemplate', val)} options={templateOptions} fullWidth />
              )}
            </FormField>
          </ContentGrid>

          <ContentGrid columns={2}>
            <FormField label="Categorie" required>
              <Select required value={formData.category} onChange={(val) => updateField('category', val)} options={CATEGORY_OPTIONS} fullWidth />
            </FormField>
            <FormField label="Credits ECTS" required>
              <Input type="number" required min="1" max="30" value={formData.credits} onChange={(e) => updateField('credits', parseInt(e.target.value))} />
            </FormField>
          </ContentGrid>

          <FormField label="Description" required>
            <Textarea required value={formData.description} onChange={(e) => updateField('description', e.target.value)} rows={3} placeholder="Description du contenu du module..." />
          </FormField>

          <FormField label="Objectifs pedagogiques">
            <Flex gap={2} className="mb-2">
              <Input type="text" value={newObjective} onChange={(e) => setNewObjective(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())} placeholder="Ajouter un objectif..." className="flex-1" />
              <Button type="button" onClick={addObjective} variant="secondary" icon={Plus} />
            </Flex>
            {formData.objectives.length > 0 && (
              <Stack gap={1}>
                {formData.objectives.map((obj, i) => (
                  <Flex key={i} justify="between" align="center" className="py-2 border-b border-[var(--border-secondary)] text-sm">
                    <Text>{obj}</Text>
                    <IconButton icon={X} variant="danger-ghost" onClick={() => removeObjective(i)} />
                  </Flex>
                ))}
              </Stack>
            )}
          </FormField>

          <FormField label="Intervenants / Responsables">
            {formData.pedagogoIds.length > 0 && (
              <Flex wrap gap={2} className="mb-2">
                {formData.pedagogoIds.map(pedagoId => {
                  const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                  if (!pedago) return null;
                  return (
                    <Inline key={pedagoId} gap={1.5} className="px-3 py-1.5 bg-[var(--bg-secondary)] rounded-lg text-sm">
                      <Users size={14} />
                      <Text>{pedago.firstName} {pedago.lastName}</Text>
                      <IconButton icon={XCircle} size="sm" variant="danger-ghost" onClick={() => removePedago(pedagoId)} />
                    </Inline>
                  );
                })}
              </Flex>
            )}
            <Flex gap={2}>
              <Select value={selectedPedagoToAdd} onChange={(val) => setSelectedPedagoToAdd(val)} options={pedagoOptions} fullWidth />
              <Button type="button" onClick={() => addPedago(selectedPedagoToAdd)} disabled={!selectedPedagoToAdd} variant="primary-solid" icon={Plus} />
            </Flex>
          </FormField>

          <FormField label="Statut">
            <Select value={formData.status} onChange={(val) => updateField('status', val)} options={STATUS_OPTIONS} fullWidth />
          </FormField>
        </Stack>
      </CardContent>
    </Card>
  );
}

// ==================== PHASES TAB ====================

export function PhasesTab({ state }) {
  const {
    formData, newPhase, setNewPhase,
    showAddPhaseForm, setShowAddPhaseForm,
    editingPhaseIndex,
    addPhase, editPhase, cancelEditPhase, removePhase,
    toggleWeekday,
    draggedPhaseIndex,
    handlePhaseDragStart, handlePhaseDragOver, handlePhaseDragLeave,
    handlePhaseDrop, handlePhaseDragEnd,
    totalHours,
  } = state;

  return (
    <Card>
      <CardContent>
        <Stack gap={6}>
          <Alert variant="info" title="Configuration des phases">
            Configurez les phases du module avec recurrence. Les phases seront automatiquement planifiees lors de l'affectation a une promotion.
          </Alert>

          {!showAddPhaseForm && editingPhaseIndex === null ? (
            <Card bordered hover onClick={() => setShowAddPhaseForm(true)} className="py-4 border-dashed cursor-pointer">
              <Flex justify="center" className="text-[var(--text-secondary)]">
                <Inline gap={2}><Plus size={14} /><Text>Ajouter une phase</Text></Inline>
              </Flex>
            </Card>
          ) : (
            <PhaseForm
              newPhase={newPhase}
              setNewPhase={setNewPhase}
              editingPhaseIndex={editingPhaseIndex}
              onSave={addPhase}
              onCancel={() => editingPhaseIndex !== null ? cancelEditPhase() : setShowAddPhaseForm(false)}
              toggleWeekday={toggleWeekday}
            />
          )}

          {formData.phases.length > 0 && (
            <Stack gap={2}>
              <Flex justify="between" className="mb-2">
                <Title>Phases configurees ({formData.phases.length})</Title>
                <Muted><Inline gap={1}><GripVertical size={14} />Glisser-deposer pour reorganiser</Inline></Muted>
              </Flex>
              {formData.phases.map((phase, i) => {
                const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                const PhaseIcon = phaseType?.icon || Calendar;
                const recurrenceType = RECURRENCE_TYPES.find(t => t.id === phase.recurrence);
                const phaseTotal = phase.hours * (phase.recurrence === 'once' ? 1 : phase.recurrencePattern?.occurrences || 1);

                return (
                  <Card
                    key={i}
                    draggable
                    onDragStart={(e) => handlePhaseDragStart(e, i)}
                    onDragOver={(e) => handlePhaseDragOver(e, i)}
                    onDragLeave={handlePhaseDragLeave}
                    onDrop={(e) => handlePhaseDrop(e, i)}
                    onDragEnd={handlePhaseDragEnd}
                    bordered
                    className={`py-4 cursor-move ${draggedPhaseIndex === i ? 'opacity-50' : ''}`}
                  >
                    <Flex gap={3}>
                      <Flex className="w-8 flex-shrink-0 text-[var(--text-secondary)] cursor-grab active:cursor-grabbing">
                        <GripVertical size={14} />
                      </Flex>
                      <Flex gap={3} className="flex-1">
                        <Flex className="w-8 h-8 bg-[var(--bg-secondary)] rounded-lg flex-shrink-0 items-center justify-center">
                          <PhaseIcon size={14} className="text-[var(--text-secondary)]" />
                        </Flex>
                        <Stack gap={1} className="flex-1">
                          <Inline gap={2}>
                            <Muted className="font-mono">#{i + 1}</Muted>
                            <Title className="text-sm">{phase.name}</Title>
                          </Inline>
                          <Muted className="text-xs">{phaseType?.label}</Muted>
                          <Inline gap={3}>
                            <InfoRow icon={Clock}>
                              {phase.hours}h x {phase.recurrence === 'once' ? '1' : phase.recurrencePattern?.occurrences || 1} = {phaseTotal}h
                            </InfoRow>
                            <Badge variant="info">{recurrenceType?.label}</Badge>
                            {phase.workMode && phase.workMode !== 'individual' && (
                              <Badge variant="purple">{WORK_MODES.find(m => m.id === phase.workMode)?.label}</Badge>
                            )}
                          </Inline>
                        </Stack>
                      </Flex>
                      <Inline gap={1}>
                        <IconButton icon={Edit2} onClick={() => editPhase(i)} title="Modifier" />
                        <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removePhase(i)} title="Supprimer" />
                      </Inline>
                    </Flex>
                  </Card>
                );
              })}
            </Stack>
          )}

          <Card className="py-4">
            <Flex justify="between">
              <Stack gap={0.5}>
                <Muted className="uppercase tracking-wide text-xs">Volume horaire total</Muted>
                <Muted className="text-xs">{formData.phases.length} phase{formData.phases.length > 1 ? 's' : ''} configuree{formData.phases.length > 1 ? 's' : ''}</Muted>
              </Stack>
              <Strong className="text-2xl">{totalHours}h</Strong>
            </Flex>
          </Card>
        </Stack>
      </CardContent>
    </Card>
  );
}

function PhaseForm({ newPhase, setNewPhase, editingPhaseIndex, onSave, onCancel, toggleWeekday }) {
  return (
    <Card className={`p-4 ${editingPhaseIndex !== null ? 'bg-[var(--bg-secondary)]' : ''}`}>
      <Flex justify="between" className="mb-4">
        <Title>{editingPhaseIndex !== null ? 'Modifier la phase' : 'Ajouter une phase'}</Title>
        <Button type="button" variant="ghost" icon={X} onClick={onCancel}>Annuler</Button>
      </Flex>

      <Stack gap={4}>
        <ContentGrid columns={2}>
          <FormField label="Type de phase">
            <Select value={newPhase.type} onChange={(val) => setNewPhase({ ...newPhase, type: val })} options={PHASE_TYPE_OPTIONS} fullWidth />
          </FormField>
          <FormField label="Nom de la phase">
            <Input type="text" value={newPhase.name} onChange={(e) => setNewPhase({ ...newPhase, name: e.target.value })} placeholder="Ex: Introduction au C" />
          </FormField>
        </ContentGrid>

        <ContentGrid columns={3}>
          <FormField label="Duree (heures)">
            <Input type="number" min="0.5" step="0.5" value={newPhase.hours} onChange={(e) => setNewPhase({ ...newPhase, hours: parseFloat(e.target.value) || 0 })} />
          </FormField>
          <FormField label="Recurrence" className="col-span-2">
            <Select value={newPhase.recurrence} onChange={(val) => setNewPhase({ ...newPhase, recurrence: val })} options={RECURRENCE_OPTIONS} fullWidth />
          </FormField>
        </ContentGrid>

        {['tp', 'defense', 'exam', 'project', 'mini-project', 'workshop', 'bttf', 'rush', 'kickoff', 'bootcamp'].includes(newPhase.type) && (
          <Card className="p-3">
            <FormField label="Mode de travail">
              <Select
                value={newPhase.workMode}
                onChange={(val) => {
                  const mode = WORK_MODES.find(m => m.id === val);
                  setNewPhase({ ...newPhase, workMode: val, groupSizeMin: mode?.groupSize[0] || 1, groupSizeMax: mode?.groupSize[1] || 1 });
                }}
                options={WORK_MODE_OPTIONS}
                fullWidth
              />
            </FormField>
            {newPhase.workMode === 'custom' && (
              <ContentGrid columns={2} className="mt-3">
                <FormField label="Taille min du groupe">
                  <Input type="number" min="1" max="20" value={newPhase.groupSizeMin} onChange={(e) => setNewPhase({ ...newPhase, groupSizeMin: parseInt(e.target.value) || 1 })} />
                </FormField>
                <FormField label="Taille max du groupe">
                  <Input type="number" min="1" max="20" value={newPhase.groupSizeMax} onChange={(e) => setNewPhase({ ...newPhase, groupSizeMax: parseInt(e.target.value) || 1 })} />
                </FormField>
              </ContentGrid>
            )}
          </Card>
        )}

        {(newPhase.type === 'defense' || newPhase.type === 'exam') && (
          <Card className="p-3">
            <FormField label="Duree d'un creneau (minutes)">
              <Inline gap={3}>
                <Input type="number" min="10" max="120" step="5" value={newPhase.defenseSlotDuration} onChange={(e) => setNewPhase({ ...newPhase, defenseSlotDuration: parseInt(e.target.value) || 30 })} className="w-32" />
                <Description>minutes par {newPhase.type === 'defense' ? 'soutenance' : 'examen'}</Description>
              </Inline>
            </FormField>
          </Card>
        )}

        {newPhase.recurrence !== 'once' && (
          <Card className="p-3">
            <Stack gap={3}>
              <ContentGrid columns={2}>
                <FormField label={newPhase.recurrence === 'custom' ? 'Tous les X jours' : "Nombre d'occurrences"}>
                  <Input
                    type="number" min="1"
                    value={newPhase.recurrence === 'custom' ? newPhase.recurrencePattern.frequency : newPhase.recurrencePattern.occurrences}
                    onChange={(e) => setNewPhase({ ...newPhase, recurrencePattern: { ...newPhase.recurrencePattern, [newPhase.recurrence === 'custom' ? 'frequency' : 'occurrences']: parseInt(e.target.value) || 1 } })}
                  />
                </FormField>
                {newPhase.recurrence === 'custom' && (
                  <FormField label="Nombre de repetitions">
                    <Input type="number" min="1" value={newPhase.recurrencePattern.occurrences} onChange={(e) => setNewPhase({ ...newPhase, recurrencePattern: { ...newPhase.recurrencePattern, occurrences: parseInt(e.target.value) || 1 } })} />
                  </FormField>
                )}
              </ContentGrid>
              {(newPhase.recurrence === 'weekly' || newPhase.recurrence === 'biweekly') && (
                <FormField label="Jour(s) de la semaine">
                  <Inline gap={2}>
                    {WEEKDAYS.map(day => (
                      <Button key={day.id} type="button" onClick={() => toggleWeekday(day.id)} variant={newPhase.recurrencePattern.weekdays.includes(day.id) ? 'primary-solid' : 'secondary'}>{day.label}</Button>
                    ))}
                  </Inline>
                </FormField>
              )}
            </Stack>
          </Card>
        )}

        <FormField label="Description (optionnelle)">
          <Textarea value={newPhase.description} onChange={(e) => setNewPhase({ ...newPhase, description: e.target.value })} rows={2} placeholder="Details de la phase..." />
        </FormField>

        <Button type="button" onClick={onSave} variant="primary-solid" icon={editingPhaseIndex !== null ? CheckCircle : Plus} className="w-full">
          {editingPhaseIndex !== null ? 'Enregistrer les modifications' : 'Ajouter cette phase'}
        </Button>
      </Stack>
    </Card>
  );
}

// ==================== GRADING TAB ====================

export function GradingTab({ state }) {
  const {
    formData, cursusCompetencies,
    toggleCompetencyTarget, updateCompetencyTargetWeight, updatePhaseCompetencyWeight,
    newGrading, setNewGrading, addGrading, removeGrading,
    showLegacyGrading, setShowLegacyGrading,
    totalWeight,
  } = state;

  return (
    <Stack gap={4}>
      {/* Competency targets */}
      <Card>
        <CardContent>
          <Stack gap={4}>
            <Inline gap={2}>
              <Target size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
              <Title>Competences ciblees</Title>
            </Inline>

            {!formData.cursusId ? (
              <Alert variant="warning">
                Selectionnez un cursus dans l'onglet General pour definir les competences ciblees par ce module.
              </Alert>
            ) : cursusCompetencies.length === 0 ? (
              <Alert variant="info">
                Le cursus selectionne n'a pas encore de competences definies. Ajoutez-les dans la fiche du cursus.
              </Alert>
            ) : (
              <>
                <Muted className="text-xs">
                  Cochez les competences que ce module contribue a developper et attribuez un poids relatif a chacune.
                </Muted>
                <Stack gap={2}>
                  {cursusCompetencies.map(comp => {
                    const compId = String(comp._id);
                    const isSelected = formData.competencyTargets.some(ct => ct.competencyId === compId);
                    const target = formData.competencyTargets.find(ct => ct.competencyId === compId);

                    return (
                      <Flex
                        key={compId} gap={3} align="center"
                        className={`p-3 rounded-lg border cursor-pointer transition-colors ${isSelected ? 'border-[var(--accent-info)] bg-[var(--accent-info)]/5' : 'border-[var(--border-secondary)] hover:border-[var(--border-primary)]'}`}
                        onClick={() => toggleCompetencyTarget(compId)}
                      >
                        <Checkbox checked={isSelected} onChange={() => {}} />
                        <Badge variant="default" className="font-mono text-xs flex-shrink-0">{comp.code}</Badge>
                        <Stack gap={0} className="flex-1 min-w-0">
                          <Title className="text-sm truncate">{comp.name}</Title>
                          <Muted className="text-xs">
                            Seuil: {comp.validationThreshold ?? 10}/20
                            {comp.category && ` · ${comp.category}`}
                          </Muted>
                        </Stack>
                        {isSelected && (
                          <Flex gap={2} align="center" className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                            <Muted className="text-xs">Poids:</Muted>
                            <Input type="number" min="1" max="100" value={target?.weight || 1} onChange={(e) => updateCompetencyTargetWeight(compId, e.target.value)} className="w-20 text-center" />
                          </Flex>
                        )}
                      </Flex>
                    );
                  })}
                </Stack>

                {formData.competencyTargets.length > 0 && (
                  <Card className="py-3 bg-[var(--bg-secondary)]">
                    <Flex justify="between" align="center">
                      <Muted className="text-xs">{formData.competencyTargets.length} competence{formData.competencyTargets.length > 1 ? 's' : ''} ciblee{formData.competencyTargets.length > 1 ? 's' : ''}</Muted>
                      <Muted className="text-xs">Poids total: {formData.competencyTargets.reduce((s, ct) => s + (ct.weight || 0), 0)}</Muted>
                    </Flex>
                  </Card>
                )}
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Activity-Competency Weight Matrix */}
      {formData.competencyTargets.length > 0 && formData.phases.length > 0 && (
        <CompetencyMatrix
          formData={formData}
          cursusCompetencies={cursusCompetencies}
          updatePhaseCompetencyWeight={updatePhaseCompetencyWeight}
        />
      )}

      {formData.competencyTargets.length > 0 && formData.phases.length === 0 && (
        <Alert variant="warning">
          Ajoutez des phases dans l'onglet "Phases & Planning" pour configurer la matrice de poids activite-competence.
        </Alert>
      )}

      {/* Legacy grading scale */}
      <LegacyGradingSection
        formData={formData}
        showLegacyGrading={showLegacyGrading}
        setShowLegacyGrading={setShowLegacyGrading}
        newGrading={newGrading}
        setNewGrading={setNewGrading}
        addGrading={addGrading}
        removeGrading={removeGrading}
        totalWeight={totalWeight}
      />
    </Stack>
  );
}

function CompetencyMatrix({ formData, cursusCompetencies, updatePhaseCompetencyWeight }) {
  return (
    <Card>
      <CardContent>
        <Stack gap={4}>
          <Inline gap={2}>
            <BarChart3 size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
            <Title>Poids par activite</Title>
          </Inline>
          <Muted className="text-xs">
            Pour chaque phase, indiquez le poids de contribution a chaque competence. Laissez 0 si la phase ne cible pas cette competence.
          </Muted>

          <div className="overflow-x-auto">
            <SimpleTable className="text-sm">
              <TableHead>
                <TableRow>
                  <TableHeader>Phase / Activite</TableHeader>
                  {formData.competencyTargets.map(ct => {
                    const comp = cursusCompetencies.find(c => String(c._id) === ct.competencyId);
                    return (
                      <TableHeader key={ct.competencyId} align="center" className="min-w-[80px]">
                        <Stack gap={0}>
                          <Badge variant="default" className="font-mono text-[10px]">{comp?.code || '?'}</Badge>
                          <Muted className="text-[10px] truncate max-w-[80px]">{comp?.name || ''}</Muted>
                        </Stack>
                      </TableHeader>
                    );
                  })}
                </TableRow>
              </TableHead>
              <TableBody>
                {formData.phases.map((phase, phaseIdx) => {
                  const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                  return (
                    <TableRow key={phaseIdx}>
                      <TableCell>
                        <Inline gap={2}>
                          <Muted className="font-mono text-xs">#{phaseIdx + 1}</Muted>
                          <Text className="truncate">{phase.name}</Text>
                          <Badge variant="info" className="text-[10px]">{phaseType?.label || phase.type}</Badge>
                        </Inline>
                      </TableCell>
                      {formData.competencyTargets.map(ct => {
                        const currentWeight = (phase.competencyWeights || []).find(cw => cw.competencyId === ct.competencyId)?.weight || 0;
                        return (
                          <TableCell key={ct.competencyId} align="center">
                            <Input type="number" min="0" max="100" value={currentWeight || ''} onChange={(e) => updatePhaseCompetencyWeight(phaseIdx, ct.competencyId, e.target.value)} placeholder="0" className="w-16 text-center mx-auto" />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                })}
              </TableBody>
            </SimpleTable>
          </div>

          <Alert variant="info" title="Comment ca marche">
            Chaque cellule represente le poids de contribution d'une activite a une competence. Lors du calcul des notes,
            le score d'une competence sera la moyenne ponderee des notes des activites qui la ciblent.
          </Alert>
        </Stack>
      </CardContent>
    </Card>
  );
}

function LegacyGradingSection({ formData, showLegacyGrading, setShowLegacyGrading, newGrading, setNewGrading, addGrading, removeGrading, totalWeight }) {
  return (
    <Card>
      <CardContent>
        <Stack gap={4}>
          <Flex justify="between" align="center" className="cursor-pointer" onClick={() => setShowLegacyGrading(!showLegacyGrading)}>
            <Inline gap={2}>
              <BarChart3 size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
              <Title>Bareme classique</Title>
              {formData.competencyTargets.length > 0 && <Badge variant="default" className="text-[10px]">Ancien systeme</Badge>}
            </Inline>
            {showLegacyGrading ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </Flex>

          {formData.competencyTargets.length > 0 && !showLegacyGrading && (
            <Muted className="text-xs">Ce module utilise le systeme par competences. Le bareme classique est conserve pour compatibilite.</Muted>
          )}

          {showLegacyGrading && (
            <Stack gap={4}>
              {formData.defaultGradingTemplate && (
                <Alert variant="success" title={`Template Epitech actif : ${formData.defaultGradingTemplate}`}>
                  Ce module utilise un template de notation Epitech.
                </Alert>
              )}

              <Grid columns={4} gap={2} className="items-end">
                <Input type="text" value={newGrading.name} onChange={(e) => setNewGrading({ ...newGrading, name: e.target.value })} placeholder="Nom de l'evaluation" className="col-span-2" />
                <Input type="number" min="0" max="100" step="0.5" value={newGrading.weight || ''} onChange={(e) => setNewGrading({ ...newGrading, weight: parseFloat(e.target.value) || 0 })} placeholder="Poids %" />
                <Select value={newGrading.type} onChange={(val) => setNewGrading({ ...newGrading, type: val })} options={GRADING_TYPE_OPTIONS} />
              </Grid>
              <Button type="button" onClick={addGrading} variant="primary-solid" icon={Plus}>Ajouter</Button>

              {formData.gradingScale.length > 0 && (
                <Stack gap={1}>
                  {formData.gradingScale.map((grading, i) => (
                    <Flex key={i} justify="between" align="center" className="py-3 border-b border-[var(--border-secondary)]">
                      <Inline gap={4}>
                        <Strong className="w-16 text-center text-lg text-[var(--accent-info)]">{grading.weight}%</Strong>
                        <Stack gap={0}>
                          <Title className="text-sm">{grading.name}</Title>
                          <Muted className="capitalize text-xs">{grading.type}</Muted>
                        </Stack>
                      </Inline>
                      <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removeGrading(i)} />
                    </Flex>
                  ))}

                  <Card className={`py-4 ${Math.abs(totalWeight - 100) < 0.01 ? 'border-[var(--accent-success)]' : 'border-[var(--accent-warning)]'}`}>
                    <Flex justify="between" align="center">
                      <Text className={Math.abs(totalWeight - 100) < 0.01 ? 'text-[var(--accent-success)]' : 'text-[var(--accent-warning)]'}>
                        Total du bareme
                      </Text>
                      <Strong className={`text-xl ${Math.abs(totalWeight - 100) < 0.01 ? 'text-[var(--accent-success)]' : 'text-[var(--accent-warning)]'}`}>
                        {totalWeight}%
                      </Strong>
                    </Flex>
                    {Math.abs(totalWeight - 100) >= 0.01 && (
                      <Muted className="text-[var(--accent-warning)] mt-1 text-xs">Le total doit faire 100% pour valider le module</Muted>
                    )}
                  </Card>
                </Stack>
              )}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
