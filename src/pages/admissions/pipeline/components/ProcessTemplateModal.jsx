import { useState } from 'react';
import { useAppStore } from '../../../../store/appStore';
import { ACTION_TYPES } from '../../../../services/automations';
import AutomationConfigModal from './AutomationConfigModal';
import {
  Modal,
  Stack,
  Flex,
  Inline,
  Center,
  Grid,
  Button,
  IconButton,
  Badge,
  Avatar,
  EmptyState,
  ActionBar,
  Text,
  Small,
  Strong,
  Label,
  Caption,
  Card,
} from '../../../../components/ui';
import {
  Settings,
  Plus,
  Trash2,
  X,
  FileText,
  TrendingUp,
  Clock,
  GripVertical,
  Zap,
} from 'lucide-react';

function ProcessTemplateModal({ onClose, onSave, process }) {
  const { promotions } = useAppStore();
  const isEditing = !!process;

  const [formData, setFormData] = useState({
    name: process?.name || '',
    description: process?.description || '',
    promotionId: process?.promotionId || '',
    cursusId: process?.cursusId || '',
    isDefault: process?.isDefault || false,
    steps: process?.stages || process?.steps || [
      { id: Date.now(), label: 'Lead', type: 'status', required: true, order: 0, automations: [] },
    ],
  });

  const [draggedStepIndex, setDraggedStepIndex] = useState(null);
  const [editingAutomationStepId, setEditingAutomationStepId] = useState(null);
  const [showAutomationModal, setShowAutomationModal] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const stepTypes = [
    { id: 'status', label: 'Changement de statut', icon: '📊' },
    { id: 'test_technical', label: 'Test technique', icon: '💻', platforms: ['coderbyte', 'hackerrank', 'custom'] },
    { id: 'test_english', label: 'Test anglais', icon: '🇬🇧', platforms: ['moodle', 'ef_set', 'custom'] },
    { id: 'test_logic', label: 'Test logique', icon: '🧠', platforms: ['moodle', 'testgorilla', 'custom'] },
    { id: 'test_personality', label: 'Test de personnalité', icon: '🎭', platforms: ['testgorilla', 'custom'] },
    { id: 'interview', label: 'Entretien', icon: '🎤', types: ['phone', 'video', 'in_person'] },
    { id: 'document', label: 'Envoi document', icon: '📄' },
    { id: 'contract', label: 'Contrat', icon: '📝', platforms: ['docuseal'] },
    { id: 'payment', label: 'Paiement', icon: '💳' },
    { id: 'custom', label: 'Étape personnalisée', icon: '⚙️' },
  ];

  const addStep = () => {
    const newStep = {
      id: Date.now(),
      label: '',
      type: 'status',
      required: true,
      order: formData.steps.length,
      platform: null,
      config: {},
      automations: [],
    };
    setFormData(prev => ({
      ...prev,
      steps: [...prev.steps, newStep]
    }));
  };

  const removeStep = (stepId) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.filter(s => s.id !== stepId).map((s, idx) => ({ ...s, order: idx }))
    }));
  };

  const updateStep = (stepId, field, value) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId ? { ...s, [field]: value } : s
      )
    }));
  };

  // Drag and drop handlers
  const handleStepDragStart = (e, index) => {
    setDraggedStepIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleStepDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    if (draggedStepIndex !== null && draggedStepIndex !== index) {
      e.currentTarget.classList.add('border-indigo-500', 'bg-indigo-50');
    }
  };

  const handleStepDragLeave = (e) => {
    e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');
  };

  const handleStepDrop = (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-indigo-500', 'bg-indigo-50');

    if (draggedStepIndex === null || draggedStepIndex === dropIndex) {
      return;
    }

    const newSteps = [...formData.steps];
    const draggedStep = newSteps[draggedStepIndex];

    // Remove from old position
    newSteps.splice(draggedStepIndex, 1);
    // Insert at new position
    newSteps.splice(dropIndex, 0, draggedStep);

    // Update order for all steps
    newSteps.forEach((step, idx) => {
      step.order = idx;
    });

    setFormData(prev => ({ ...prev, steps: newSteps }));
  };

  const handleStepDragEnd = () => {
    setDraggedStepIndex(null);
  };

  // Automation handlers
  const openAutomationModal = (stepId) => {
    setEditingAutomationStepId(stepId);
    setShowAutomationModal(true);
  };

  const addAutomationToStep = (stepId, automation) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId
          ? { ...s, automations: [...(s.automations || []), automation] }
          : s
      )
    }));
  };

  const removeAutomationFromStep = (stepId, automationIndex) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map(s =>
        s.id === stepId
          ? { ...s, automations: s.automations.filter((_, idx) => idx !== automationIndex) }
          : s
      )
    }));
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={Settings} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>{isEditing ? 'Modifier le template' : 'Nouveau template de processus'}</span>
            <Small muted>Definissez les etapes du parcours d'admission</Small>
          </Stack>
        </Flex>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={6}>
          {/* Informations générales */}
          <Stack gap={4}>
            <Inline gap={2}>
              <FileText className="w-5 h-5" />
              <Strong>Informations generales</Strong>
            </Inline>

            <Grid columns={2} gap={4}>
              <Stack gap={1}>
                <Label>Nom du template *</Label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Ex: Processus Tek1 Standard"
                />
              </Stack>
              <Stack gap={1}>
                <Label>Promotion cible</Label>
                <select
                  value={formData.promotionId}
                  onChange={(e) => setFormData({...formData, promotionId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  <option value="">Aucune (template général)</option>
                  {promotions.map(promo => (
                    <option key={promo.id} value={promo.id}>
                      {promo.name} - {promo.program} ({promo.year})
                    </option>
                  ))}
                </select>
              </Stack>
            </Grid>

            <Stack gap={1}>
              <Label>Description</Label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="Décrivez ce processus d'admission..."
              />
            </Stack>

            <Inline gap={2}>
              <input
                type="checkbox"
                id="isDefault"
                checked={formData.isDefault}
                onChange={(e) => setFormData({...formData, isDefault: e.target.checked})}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <Text variant="body" as="label" htmlFor="isDefault">
                Definir comme template par defaut
              </Text>
            </Inline>
          </Stack>

          {/* Étapes du processus */}
          <Stack gap={4}>
            <Flex justify="between" align="center">
              <Inline gap={2}>
                <TrendingUp className="w-5 h-5" />
                <Strong>Etapes du processus</Strong>
              </Inline>
              <Button
                type="button"
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={addStep}
              >
                Ajouter une étape
              </Button>
            </Flex>

            <Stack gap={3}>
              {formData.steps.map((step, index) => {
                const stepTypeInfo = stepTypes.find(t => t.id === step.type);

                return (
                  <Card
                    key={step.id}
                    draggable
                    onDragStart={(e) => handleStepDragStart(e, index)}
                    onDragOver={(e) => handleStepDragOver(e, index)}
                    onDragLeave={handleStepDragLeave}
                    onDrop={(e) => handleStepDrop(e, index)}
                    onDragEnd={handleStepDragEnd}
                    className={`p-4 bg-gray-50 cursor-move ${
                      draggedStepIndex === index ? 'opacity-50 scale-95' : ''
                    }`}
                  >
                    <Flex gap={3} align="start">
                      {/* Drag Handle */}
                      <Center className="w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing pt-8">
                        <GripVertical size={20} />
                      </Center>

                      {/* Numéro d'ordre */}
                      <Center className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-bold text-sm flex-shrink-0 mt-7">
                        {index + 1}
                      </Center>

                      {/* Contenu de l'étape */}
                      <Stack gap={3} className="flex-1">
                        <Grid columns={3} gap={3}>
                          <Stack gap={1}>
                            <Small className="font-medium">Nom de l'etape</Small>
                            <input
                              type="text"
                              value={step.label}
                              onChange={(e) => updateStep(step.id, 'label', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="Ex: Entretien RH"
                            />
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Type d'etape</Small>
                            <select
                              value={step.type}
                              onChange={(e) => updateStep(step.id, 'type', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              {stepTypes.map(type => (
                                <option key={type.id} value={type.id}>
                                  {type.icon} {type.label}
                                </option>
                              ))}
                            </select>
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Obligatoire</Small>
                            <select
                              value={step.required ? 'yes' : 'no'}
                              onChange={(e) => updateStep(step.id, 'required', e.target.value === 'yes')}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="yes">Oui</option>
                              <option value="no">Non</option>
                            </select>
                          </Stack>
                        </Grid>

                        {/* Configuration spécifique selon le type */}
                        {stepTypeInfo?.platforms && (
                          <Stack gap={1}>
                            <Small className="font-medium">Plateforme</Small>
                            <select
                              value={step.platform || ''}
                              onChange={(e) => updateStep(step.id, 'platform', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="">Sélectionner...</option>
                              {stepTypeInfo.platforms.map(platform => (
                                <option key={platform} value={platform}>
                                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                                </option>
                              ))}
                            </select>
                          </Stack>
                        )}

                        {step.type === 'interview' && stepTypeInfo?.types && (
                          <Stack gap={1}>
                            <Small className="font-medium">Type d'entretien</Small>
                            <select
                              value={step.interviewType || ''}
                              onChange={(e) => updateStep(step.id, 'interviewType', e.target.value)}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="">Sélectionner...</option>
                              {stepTypeInfo.types.map(type => (
                                <option key={type} value={type}>
                                  {type === 'phone' ? 'Téléphone' : type === 'video' ? 'Visio' : 'En personne'}
                                </option>
                              ))}
                            </select>
                          </Stack>
                        )}

                        {/* NOUVELLE FONCTIONNALITÉ: Deadline configurable par étape */}
                        <Grid columns={3} gap={3}>
                          <Stack gap={1}>
                            <Small className="font-medium">
                              <Clock className="w-3 h-3 inline mr-1" />
                              Deadline
                            </Small>
                            <input
                              type="number"
                              min="0"
                              value={step.deadline?.value || ''}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                value: parseInt(e.target.value) || 0
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="Ex: 48"
                            />
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Unite</Small>
                            <select
                              value={step.deadline?.unit || 'hours'}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                unit: e.target.value
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            >
                              <option value="hours">Heures</option>
                              <option value="days">Jours</option>
                              <option value="weeks">Semaines</option>
                            </select>
                          </Stack>
                          <Stack gap={1}>
                            <Small className="font-medium">Type</Small>
                            <select
                              value={step.deadline?.type || 'soft'}
                              onChange={(e) => updateStep(step.id, 'deadline', {
                                ...(step.deadline || {}),
                                type: e.target.value
                              })}
                              className="w-full px-2 py-1.5 text-sm border border-gray-200 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              title={step.deadline?.type === 'hard' ? 'Bloquant: empêche le passage à l\'étape suivante' : 'Non bloquant: simple alerte'}
                            >
                              <option value="soft">Soft (alerte)</option>
                              <option value="hard">Hard (bloquant)</option>
                            </select>
                          </Stack>
                        </Grid>

                        {/* Automatisations */}
                        <Stack gap={2} className="mt-3 pt-3 border-t border-gray-200">
                          <Flex justify="between" align="center">
                            <Inline gap={1}>
                              <Zap className="w-3.5 h-3.5 text-amber-500" />
                              <Small className="font-medium">Actions automatiques</Small>
                            </Inline>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              icon={Plus}
                              onClick={() => openAutomationModal(step.id)}
                              className="text-xs bg-amber-50 text-amber-700 hover:bg-amber-100"
                            >
                              Ajouter
                            </Button>
                          </Flex>

                          {step.automations && step.automations.length > 0 ? (
                            <Stack gap={1}>
                              {step.automations.map((automation, autoIdx) => {
                                const actionType = ACTION_TYPES[automation.type];
                                return (
                                  <Card key={autoIdx} className="px-2 py-1.5 bg-white text-xs">
                                    <Flex justify="between" gap={2} align="center">
                                      <Inline gap={1} className="flex-1 min-w-0">
                                        <span className="text-sm">{actionType?.icon || '⚡'}</span>
                                        <Strong className="truncate">{actionType?.label || automation.type}</Strong>
                                        {automation.delay > 0 && (
                                          <Caption>({automation.delay}min)</Caption>
                                        )}
                                      </Inline>
                                      <IconButton
                                        icon={X}
                                        variant="danger-ghost"
                                        size="sm"
                                        onClick={() => removeAutomationFromStep(step.id, autoIdx)}
                                        title="Supprimer"
                                      />
                                    </Flex>
                                  </Card>
                                );
                              })}
                            </Stack>
                          ) : (
                            <Caption className="italic">Aucune action automatique</Caption>
                          )}
                        </Stack>
                      </Stack>

                      {/* Supprimer */}
                      <IconButton
                        icon={Trash2}
                        variant="danger-ghost"
                        onClick={() => removeStep(step.id)}
                        title="Supprimer cette étape"
                        className="mt-6"
                      />
                    </Flex>
                  </Card>
                );
              })}

              {formData.steps.length === 0 && (
                <EmptyState
                  icon={Settings}
                  title="Aucune étape définie"
                  action={
                    <Button type="button" variant="ghost" onClick={addStep}>
                      Ajouter votre première étape
                    </Button>
                  }
                />
              )}
            </Stack>
          </Stack>

          <ActionBar className="pt-4">
            <Button type="submit" variant="primary-solid" className="flex-1">
              {isEditing ? 'Mettre à jour le template' : 'Créer le template'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              Annuler
            </Button>
          </ActionBar>
        </Stack>
      </form>

      {/* Automation Modal */}
      {showAutomationModal && editingAutomationStepId && (
        <AutomationConfigModal
          onClose={() => {
            setShowAutomationModal(false);
            setEditingAutomationStepId(null);
          }}
          onSave={(automation) => {
            addAutomationToStep(editingAutomationStepId, automation);
            setShowAutomationModal(false);
            setEditingAutomationStepId(null);
          }}
        />
      )}
    </Modal>
  );
}

export default ProcessTemplateModal;
