import React, { useState, useCallback } from 'react';
import {
  Card, CardContent,
  Button, IconButton,
  Badge, Text, Strong, Caption, Muted,
  Stack, Flex, Inline, Divider,
  Toggle,
  Dropdown, DropdownItem, DropdownDivider,
} from '../../../../components/ui';
import {
  Plus, Trash2, ChevronUp, ChevronDown,
  Zap, Mail, MessageCircle, Smartphone, RefreshCw, Tag, Bell,
  Globe, Clock, GitBranch, FileSignature, CheckCircle,
  CalendarDays, MoreVertical, Copy, X,
  Send, Settings, Link2, SplitSquareVertical,
} from 'lucide-react';
import TriggerConfig from './TriggerConfig';
import ActionConfig from './ActionConfig';
import { ACTION_TYPES } from '../../../../services/automations';

// ── Icon map for action types ──────────────────────────────────────────────
const ACTION_ICONS = {
  send_email: Mail,
  send_whatsapp: MessageCircle,
  send_sms: Smartphone,
  send_document: FileSignature,
  create_task: CheckCircle,
  schedule_meeting: CalendarDays,
  update_status: RefreshCw,
  add_tag: Tag,
  notify_team: Bell,
  webhook: Globe,
  wait: Clock,
  conditional: GitBranch,
};

// ── Category badge colors (Stitch-style) ────────────────────────────────────
const CATEGORY_BADGE = {
  trigger: { label: 'DECLENCHEUR', bg: 'bg-amber-100 text-amber-700' },
  send_email: { label: 'COMMUNICATION', bg: 'bg-blue-100 text-blue-700' },
  send_whatsapp: { label: 'COMMUNICATION', bg: 'bg-blue-100 text-blue-700' },
  send_sms: { label: 'COMMUNICATION', bg: 'bg-blue-100 text-blue-700' },
  send_document: { label: 'ACTIONS', bg: 'bg-violet-100 text-violet-700' },
  create_task: { label: 'ACTIONS', bg: 'bg-violet-100 text-violet-700' },
  schedule_meeting: { label: 'ACTIONS', bg: 'bg-violet-100 text-violet-700' },
  update_status: { label: 'ACTIONS', bg: 'bg-violet-100 text-violet-700' },
  add_tag: { label: 'ACTIONS', bg: 'bg-violet-100 text-violet-700' },
  notify_team: { label: 'INTEGRATION', bg: 'bg-cyan-100 text-cyan-700' },
  webhook: { label: 'INTEGRATION', bg: 'bg-cyan-100 text-cyan-700' },
  wait: { label: 'LOGIQUE', bg: 'bg-slate-100 text-slate-600' },
  conditional: { label: 'LOGIQUE', bg: 'bg-slate-100 text-slate-600' },
};

// ── BG color map for icon containers ───────────────────────────────────────
const ACTION_ICON_BG = {
  send_email: 'bg-blue-50 text-blue-600',
  send_whatsapp: 'bg-green-50 text-green-600',
  send_sms: 'bg-purple-50 text-purple-600',
  send_document: 'bg-indigo-50 text-indigo-600',
  create_task: 'bg-orange-50 text-orange-600',
  schedule_meeting: 'bg-teal-50 text-teal-600',
  update_status: 'bg-gray-100 text-gray-600',
  add_tag: 'bg-pink-50 text-pink-600',
  notify_team: 'bg-yellow-50 text-yellow-600',
  webhook: 'bg-cyan-50 text-cyan-600',
  wait: 'bg-slate-100 text-slate-500',
  conditional: 'bg-violet-50 text-violet-600',
};

// ── Default name generation ────────────────────────────────────────────────
const ACTION_DEFAULT_NAMES = {
  send_email: 'Envoyer un email',
  send_whatsapp: 'Envoyer un WhatsApp',
  send_sms: 'Envoyer un SMS',
  send_document: 'Envoyer document a signer',
  create_task: 'Creer une tache',
  schedule_meeting: 'Planifier un RDV',
  update_status: 'Changer le statut',
  add_tag: 'Ajouter un tag',
  notify_team: 'Notifier l\'equipe',
  webhook: 'Appeler webhook',
  wait: 'Attendre',
  conditional: 'Condition',
};

// ── Action categories for the picker grid ──────────────────────────────────
const ACTION_CATEGORIES = [
  {
    label: 'Communication',
    subtitle: 'Emails, WhatsApp, SMS',
    icon: Send,
    color: 'bg-blue-50 text-blue-600',
    types: ['send_email', 'send_whatsapp', 'send_sms'],
  },
  {
    label: 'Actions',
    subtitle: 'Statut, tags, taches',
    icon: Settings,
    color: 'bg-violet-50 text-violet-600',
    types: ['update_status', 'add_tag', 'create_task', 'schedule_meeting', 'send_document'],
  },
  {
    label: 'Logique',
    subtitle: 'Delais, conditions',
    icon: SplitSquareVertical,
    color: 'bg-slate-100 text-slate-600',
    types: ['wait', 'conditional'],
  },
  {
    label: 'Integration',
    subtitle: 'Webhooks, notifications',
    icon: Link2,
    color: 'bg-cyan-50 text-cyan-600',
    types: ['webhook', 'notify_team'],
  },
];

// ── Get a summary line for an action's config ──────────────────────────────
function getActionSummary(action) {
  const c = action.config || {};
  switch (action.type) {
    case 'send_email':
      if (c.templateId) return 'Template selectionne';
      if (c.subject) return `Objet: ${c.subject}`;
      return 'Configurer le contenu de l\'email';
    case 'send_whatsapp':
      return c.templateId ? 'Template selectionne' : 'Selectionner un template WhatsApp';
    case 'send_sms':
      return c.templateId ? 'Template selectionne' : 'Configurer le SMS';
    case 'update_status': {
      const stages = {
        lead: 'Lead', new: 'Nouveau', 'form-completed': 'Formulaire rempli',
        preregistered: 'Pre-inscrit', tests_sent: 'Tests envoyes',
        tests_passed: 'Tests reussis', interview: 'Entretien',
        admitted: 'Admis', enrolled: 'Inscrit', rejected: 'Refuse',
      };
      return c.newStatus ? `Vers: ${stages[c.newStatus] || c.newStatus}` : 'Selectionner le nouveau statut';
    }
    case 'add_tag':
      return c.tags || 'Definir les tags a ajouter';
    case 'wait': {
      const units = { minutes: 'min', hours: 'h', days: 'j', weeks: 'sem' };
      return c.duration ? `Pause de ${c.duration} ${units[c.unit] || 'h'}` : 'Definir la duree d\'attente';
    }
    case 'conditional':
      if (c.field && c.operator) {
        const ops = { equals: '=', not_equals: '!=', greater_than: '>', less_than: '<', contains: 'contient' };
        return `Si ${c.field} ${ops[c.operator] || c.operator} ${c.value || '?'}`;
      }
      return 'Definir la condition';
    case 'webhook':
      return c.url ? `${c.method || 'POST'} ${c.url}` : 'Configurer le webhook';
    case 'create_task':
      return c.title || 'Definir la tache';
    case 'schedule_meeting':
      return c.title || 'Configurer le rendez-vous';
    case 'notify_team':
      return c.message ? c.message.slice(0, 50) : 'Rediger la notification';
    case 'send_document':
      return c.documentTemplateId ? `Template ID: ${c.documentTemplateId}` : 'Selectionner le document';
    default:
      return null;
  }
}

// ── Connector "+" button between cards ─────────────────────────────────────
function FlowConnector({ onClick, delay, delayUnit }) {
  if (delay && delay > 0) {
    const units = { minutes: 'min', hours: 'heures', days: 'jours', weeks: 'semaines' };
    const unitLabel = units[delayUnit] || 'min';
    return (
      <div className="flex flex-col items-center py-1">
        <div className="w-px h-3 bg-[var(--border-default)]" />
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-500 text-sm font-medium">
          <Clock size={14} />
          <span>{delay} {unitLabel}</span>
        </div>
        <div className="w-px h-3 bg-[var(--border-default)]" />
        {onClick && (
          <button
            onClick={onClick}
            className="w-9 h-9 rounded-full border-2 border-dashed border-[var(--border-default)] flex items-center justify-center hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] transition-all duration-200 cursor-pointer group"
          >
            <Plus size={18} className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-1">
      <div className="w-px h-4 bg-[var(--border-default)]" />
      {onClick && (
        <button
          onClick={onClick}
          className="w-9 h-9 rounded-full border-2 border-dashed border-[var(--border-default)] flex items-center justify-center hover:border-[var(--accent-primary)] hover:bg-[var(--bg-elevated)] transition-all duration-200 cursor-pointer group"
        >
          <Plus size={18} className="text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
        </button>
      )}
      {!onClick && <div className="w-px h-4 bg-[var(--border-default)]" />}
    </div>
  );
}

// ── Single step card (Stitch visual flow style) ────────────────────────────
function StepCard({ badge, icon: Icon, iconBg, title, summary, children, enabled = true, actions }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card
      className={`rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 border border-[var(--border-default)] ${!enabled ? 'opacity-50' : ''}`}
    >
      <CardContent className="p-6">
        {/* Category badge */}
        {badge && (
          <div className="mb-3">
            <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-bold tracking-wider ${badge.bg}`}>
              {badge.label}
            </span>
          </div>
        )}

        <Flex align="center" justify="between" gap={3}>
          <Inline gap={3} align="center" className="min-w-0 flex-1">
            <div className={`flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0 ${iconBg}`}>
              <Icon size={20} />
            </div>
            <div className="min-w-0 flex-1">
              <Strong className="text-base block">{title}</Strong>
              {summary && (
                <Muted className="text-sm block mt-0.5 truncate">{summary}</Muted>
              )}
            </div>
          </Inline>

          {actions && (
            <Inline gap={1} align="center" className="flex-shrink-0">
              {actions}
              <IconButton
                icon={expanded ? ChevronUp : ChevronDown}
                variant="ghost"
                onClick={() => setExpanded(!expanded)}
              />
            </Inline>
          )}
          {!actions && (
            <IconButton
              icon={expanded ? ChevronUp : ChevronDown}
              variant="ghost"
              onClick={() => setExpanded(!expanded)}
            />
          )}
        </Flex>

        {/* Expandable config */}
        {expanded && children && (
          <div className="mt-5 pt-4 border-t border-[var(--border-default)]">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ── Action step card (wraps StepCard with action-specific chrome) ──────────
function ActionStepCard({ action, index, total, onUpdate, onRemove, onMoveUp, onMoveDown, onDuplicate, readOnly }) {
  const actionType = Object.values(ACTION_TYPES).find(t => t.id === action.type);
  const Icon = ACTION_ICONS[action.type] || Zap;
  const iconBg = ACTION_ICON_BG[action.type] || 'bg-gray-100 text-gray-600';
  const badge = CATEGORY_BADGE[action.type] || { label: 'ACTION', bg: 'bg-gray-100 text-gray-600' };
  const summary = getActionSummary(action);

  const handleToggleEnabled = useCallback(() => {
    onUpdate({ ...action, enabled: !action.enabled });
  }, [action, onUpdate]);

  const handleConfigChange = useCallback((config) => {
    onUpdate({ ...action, config: { ...action.config, ...config } });
  }, [action, onUpdate]);

  const stepActions = !readOnly ? (
    <>
      <Toggle
        checked={action.enabled}
        onChange={handleToggleEnabled}
        size="sm"
      />
      <Dropdown trigger={<IconButton icon={MoreVertical} variant="ghost" size="sm" />}>
        <DropdownItem icon={ChevronUp} onClick={onMoveUp} disabled={index === 0}>
          Monter
        </DropdownItem>
        <DropdownItem icon={ChevronDown} onClick={onMoveDown} disabled={index === total - 1}>
          Descendre
        </DropdownItem>
        <DropdownItem icon={Copy} onClick={onDuplicate}>
          Dupliquer
        </DropdownItem>
        <DropdownDivider />
        <DropdownItem icon={Trash2} onClick={onRemove} variant="danger">
          Supprimer
        </DropdownItem>
      </Dropdown>
    </>
  ) : null;

  return (
    <StepCard
      badge={badge}
      icon={Icon}
      iconBg={iconBg}
      title={action.name || actionType?.label || action.type}
      summary={summary}
      enabled={action.enabled}
      actions={stepActions}
    >
      <ActionConfig
        actionType={action.type}
        config={action.config || {}}
        onChange={handleConfigChange}
        readOnly={readOnly}
      />
    </StepCard>
  );
}

// ── Add action section (Stitch category cards grid) ────────────────────────
function AddActionSection({ onAdd }) {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleAdd = useCallback((typeId) => {
    onAdd(typeId);
    setShowPicker(false);
    setSelectedCategory(null);
  }, [onAdd]);

  if (selectedCategory) {
    const category = ACTION_CATEGORIES.find(c => c.label === selectedCategory);
    return (
      <div className="mt-2">
        <Flex align="center" justify="between" className="mb-4">
          <Inline gap={2} align="center">
            <Strong className="text-base">{category.label}</Strong>
            <Muted className="text-sm">{category.subtitle}</Muted>
          </Inline>
          <IconButton icon={X} variant="ghost" onClick={() => setSelectedCategory(null)} />
        </Flex>
        <div className="grid grid-cols-2 gap-3">
          {category.types.map(typeId => {
            const typeDef = Object.values(ACTION_TYPES).find(t => t.id === typeId);
            if (!typeDef) return null;
            const Icon = ACTION_ICONS[typeId] || Zap;
            const iconBg = ACTION_ICON_BG[typeId] || 'bg-gray-100 text-gray-600';
            return (
              <button
                key={typeId}
                onClick={() => handleAdd(typeId)}
                className="flex items-center gap-3 p-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-primary)] hover:bg-[var(--bg-elevated)] hover:shadow-sm transition-all duration-200 cursor-pointer group text-left"
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0 ${iconBg} transition-transform group-hover:scale-110`}>
                  <Icon size={20} />
                </div>
                <div className="min-w-0">
                  <Text className="text-sm font-semibold">{typeDef.label}</Text>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <div className="text-center mb-5">
        <Strong className="text-base">Ajouter une action</Strong>
        <Muted className="text-sm block mt-1">Choisissez une categorie pour ajouter une etape au workflow</Muted>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {ACTION_CATEGORIES.map(category => {
          const CatIcon = category.icon;
          return (
            <button
              key={category.label}
              onClick={() => setSelectedCategory(category.label)}
              className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-primary)] hover:bg-[var(--bg-elevated)] hover:shadow-md transition-all duration-200 cursor-pointer group text-center"
            >
              <div className={`flex items-center justify-center w-12 h-12 rounded-2xl flex-shrink-0 ${category.color} transition-transform group-hover:scale-110`}>
                <CatIcon size={24} />
              </div>
              <div>
                <Text className="text-base font-semibold block">{category.label}</Text>
                <Muted className="text-sm mt-0.5 block">{category.subtitle}</Muted>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ── Inline "+" add button (between steps) ──────────────────────────────────
function InlineAddPicker({ onAdd, onClose }) {
  return (
    <Card className="rounded-2xl border border-[var(--border-default)] shadow-lg">
      <CardContent className="p-4">
        <Flex align="center" justify="between" className="mb-3">
          <Strong className="text-sm">Ajouter une action</Strong>
          <IconButton icon={X} variant="ghost" size="sm" onClick={onClose} />
        </Flex>

        <Stack gap={3}>
          {ACTION_CATEGORIES.map(category => (
            <div key={category.label}>
              <Caption className="block mb-2 uppercase tracking-wider text-xs">{category.label}</Caption>
              <div className="grid grid-cols-2 gap-2">
                {category.types.map(typeId => {
                  const typeDef = Object.values(ACTION_TYPES).find(t => t.id === typeId);
                  if (!typeDef) return null;
                  const Icon = ACTION_ICONS[typeId] || Zap;
                  const iconBg = ACTION_ICON_BG[typeId] || 'bg-gray-100 text-gray-600';
                  return (
                    <button
                      key={typeId}
                      onClick={() => onAdd(typeId)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-[var(--bg-elevated)] transition-colors text-left cursor-pointer group"
                    >
                      <div className={`flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0 ${iconBg} transition-transform group-hover:scale-110`}>
                        <Icon size={16} />
                      </div>
                      <Text className="text-sm font-medium truncate">{typeDef.label}</Text>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

// ── Main WorkflowBuilder ───────────────────────────────────────────────────
export default function WorkflowBuilder({ trigger, actions, onTriggerChange, onActionsChange, readOnly = false }) {
  const [insertAtIndex, setInsertAtIndex] = useState(null);

  const handleAddAction = useCallback((actionTypeId, atIndex) => {
    const newAction = {
      id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: actionTypeId,
      name: ACTION_DEFAULT_NAMES[actionTypeId] || actionTypeId,
      enabled: true,
      delay: 0,
      delayUnit: 'minutes',
      config: {},
      order: actions.length,
    };
    if (atIndex !== undefined && atIndex !== null) {
      const newActions = [...actions];
      newActions.splice(atIndex, 0, newAction);
      onActionsChange(newActions);
    } else {
      onActionsChange([...actions, newAction]);
    }
    setInsertAtIndex(null);
  }, [actions, onActionsChange]);

  const handleUpdateAction = useCallback((index, updatedAction) => {
    const newActions = [...actions];
    newActions[index] = updatedAction;
    onActionsChange(newActions);
  }, [actions, onActionsChange]);

  const handleRemoveAction = useCallback((index) => {
    onActionsChange(actions.filter((_, i) => i !== index));
  }, [actions, onActionsChange]);

  const handleMoveUp = useCallback((index) => {
    if (index === 0) return;
    const newActions = [...actions];
    [newActions[index - 1], newActions[index]] = [newActions[index], newActions[index - 1]];
    onActionsChange(newActions);
  }, [actions, onActionsChange]);

  const handleMoveDown = useCallback((index) => {
    if (index === actions.length - 1) return;
    const newActions = [...actions];
    [newActions[index], newActions[index + 1]] = [newActions[index + 1], newActions[index]];
    onActionsChange(newActions);
  }, [actions, onActionsChange]);

  const handleDuplicate = useCallback((index) => {
    const original = actions[index];
    const duplicate = {
      ...original,
      id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: `${original.name} (copie)`,
    };
    const newActions = [...actions];
    newActions.splice(index + 1, 0, duplicate);
    onActionsChange(newActions);
  }, [actions, onActionsChange]);

  return (
    <Stack gap={0} className="max-w-2xl mx-auto">
      {/* ── Trigger Card (Stitch style) ── */}
      <StepCard
        badge={CATEGORY_BADGE.trigger}
        icon={Zap}
        iconBg="bg-amber-50 text-amber-600"
        title="Declencheur"
        summary="Quand cette condition est remplie, le workflow demarre"
      >
        <TriggerConfig
          trigger={trigger}
          onChange={onTriggerChange}
          readOnly={readOnly}
        />
      </StepCard>

      {/* ── Action cards with "+" connectors ── */}
      {actions.map((action, index) => (
        <React.Fragment key={action.id}>
          {/* Connector between steps */}
          {!readOnly ? (
            insertAtIndex === index ? (
              <div className="flex flex-col items-center py-2">
                <div className="w-px h-3 bg-[var(--border-default)]" />
                <InlineAddPicker
                  onAdd={(typeId) => handleAddAction(typeId, index)}
                  onClose={() => setInsertAtIndex(null)}
                />
                <div className="w-px h-3 bg-[var(--border-default)]" />
              </div>
            ) : (
              <FlowConnector
                onClick={() => setInsertAtIndex(index)}
                delay={action.delay}
                delayUnit={action.delayUnit}
              />
            )
          ) : (
            <FlowConnector delay={action.delay} delayUnit={action.delayUnit} />
          )}

          <ActionStepCard
            action={action}
            index={index}
            total={actions.length}
            onUpdate={(updated) => handleUpdateAction(index, updated)}
            onRemove={() => handleRemoveAction(index)}
            onMoveUp={() => handleMoveUp(index)}
            onMoveDown={() => handleMoveDown(index)}
            onDuplicate={() => handleDuplicate(index)}
            readOnly={readOnly}
          />
        </React.Fragment>
      ))}

      {/* ── Bottom connector + add section ── */}
      {!readOnly && (
        <>
          <div className="flex flex-col items-center py-2">
            <div className="w-px h-6 bg-[var(--border-default)]" />
          </div>
          <AddActionSection onAdd={(typeId) => handleAddAction(typeId)} />
        </>
      )}
    </Stack>
  );
}
