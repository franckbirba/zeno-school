import React, { useCallback, useMemo, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  MarkerType,
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Zap, Mail, MessageCircle, Smartphone, RefreshCw, Tag, Bell,
  Globe, Clock, GitBranch, FileSignature, CheckCircle,
  CalendarDays, Plus, X,
} from 'lucide-react';
import { Badge, Text, Strong, Caption, IconButton } from '../../../../components/ui';
import { ACTION_TYPES, TRIGGER_TYPES, CONDITION_OPERATORS } from '../../../../services/automations';
import ActionConfig from './ActionConfig';

// ── Icon + color maps ────────────────────────────────────────────────────────

const ACTION_ICONS = {
  send_email: Mail, send_whatsapp: MessageCircle, send_sms: Smartphone,
  send_document: FileSignature, create_task: CheckCircle, schedule_meeting: CalendarDays,
  update_status: RefreshCw, add_tag: Tag, notify_team: Bell,
  webhook: Globe, wait: Clock, condition: GitBranch, conditional: GitBranch,
};

const ACTION_COLORS = {
  send_email: { bg: '#EFF6FF', border: '#3B82F6', text: '#1E40AF' },
  send_whatsapp: { bg: '#F0FDF4', border: '#22C55E', text: '#166534' },
  send_sms: { bg: '#FAF5FF', border: '#A855F7', text: '#6B21A8' },
  send_document: { bg: '#EEF2FF', border: '#6366F1', text: '#3730A3' },
  create_task: { bg: '#FFF7ED', border: '#F97316', text: '#9A3412' },
  schedule_meeting: { bg: '#F0FDFA', border: '#14B8A6', text: '#115E59' },
  update_status: { bg: '#F8FAFC', border: '#64748B', text: '#334155' },
  add_tag: { bg: '#FDF2F8', border: '#EC4899', text: '#9D174D' },
  notify_team: { bg: '#FEFCE8', border: '#EAB308', text: '#854D0E' },
  webhook: { bg: '#ECFEFF', border: '#06B6D4', text: '#155E75' },
  wait: { bg: '#F8FAFC', border: '#94A3B8', text: '#475569' },
  condition: { bg: '#F5F3FF', border: '#8B5CF6', text: '#5B21B6' },
  conditional: { bg: '#F5F3FF', border: '#8B5CF6', text: '#5B21B6' },
};

const TRIGGER_COLOR = { bg: '#FFFBEB', border: '#F59E0B', text: '#92400E' };

// ── Custom Node Components ───────────────────────────────────────────────────

function TriggerNode({ data }) {
  return (
    <div
      className="rounded-xl shadow-sm border-2 min-w-[240px] max-w-[280px] cursor-default transition-shadow hover:shadow-md"
      style={{ background: TRIGGER_COLOR.bg, borderColor: TRIGGER_COLOR.border }}
    >
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: TRIGGER_COLOR.border + '20' }}>
            <Zap size={18} style={{ color: TRIGGER_COLOR.text }} />
          </div>
          <Strong className="text-sm" style={{ color: TRIGGER_COLOR.text }}>Declencheur</Strong>
        </div>
        <Caption>{data.label}</Caption>
      </div>
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !bg-amber-500 !border-2 !border-white" />
    </div>
  );
}

function ActionNode({ data, selected }) {
  const Icon = ACTION_ICONS[data.actionType] || Zap;
  const colors = ACTION_COLORS[data.actionType] || ACTION_COLORS.webhook;
  const actionDef = Object.values(ACTION_TYPES).find(t => t.id === data.actionType);

  return (
    <div
      className={`rounded-xl border-2 min-w-[240px] max-w-[280px] cursor-pointer transition-all duration-150 ${
        selected ? 'shadow-lg ring-2 ring-offset-2' : 'shadow-sm hover:shadow-md'
      }`}
      style={{
        background: colors.bg,
        borderColor: colors.border,
        ...(selected ? { ringColor: colors.border } : {}),
      }}
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-white" style={{ background: colors.border }} />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: colors.border + '20' }}>
            <Icon size={18} style={{ color: colors.text }} />
          </div>
          <Strong className="text-sm" style={{ color: colors.text }}>{data.label || actionDef?.label}</Strong>
          {!data.enabled && <Badge variant="default" size="sm">Off</Badge>}
        </div>
        {data.delay > 0 && (
          <div className="flex items-center gap-1 mt-1">
            <Clock size={10} className="text-gray-400" />
            <Caption>{data.delay} {data.delayUnit || 'min'}</Caption>
          </div>
        )}
        {data.summary && <Caption className="mt-1 block truncate max-w-[220px]">{data.summary}</Caption>}
      </div>
      <Handle type="source" position={Position.Bottom} className="!w-3 !h-3 !border-2 !border-white" style={{ background: colors.border }} />
    </div>
  );
}

function ConditionNode({ data, selected }) {
  const colors = ACTION_COLORS.condition;

  // Build readable sentence
  const operatorDef = Object.values(CONDITION_OPERATORS).find(op => op.id === data.operator);
  const opSymbol = operatorDef?.symbol || data.operator || '=';
  const conditionText = data.field
    ? `Si ${data.field} ${opSymbol} ${data.value || '?'}`
    : 'Configurer la condition...';

  return (
    <div
      className={`rounded-xl border-2 min-w-[260px] max-w-[300px] cursor-pointer transition-all duration-150 ${
        selected ? 'shadow-lg ring-2 ring-offset-2' : 'shadow-sm hover:shadow-md'
      }`}
      style={{
        background: colors.bg,
        borderColor: colors.border,
        ...(selected ? { ringColor: colors.border } : {}),
      }}
    >
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !border-2 !border-white" style={{ background: colors.border }} />
      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: colors.border + '20' }}>
            <GitBranch size={18} style={{ color: colors.text }} />
          </div>
          <Strong className="text-sm" style={{ color: colors.text }}>Condition</Strong>
        </div>
        <div className="text-xs font-medium bg-white/60 rounded-lg px-3 py-1.5" style={{ color: colors.text }}>
          {conditionText}
        </div>
      </div>
      {/* Two output handles: left = yes, right = no */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        className="!w-3 !h-3 !bg-emerald-500 !border-2 !border-white"
        style={{ left: '30%' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        className="!w-3 !h-3 !bg-red-500 !border-2 !border-white"
        style={{ left: '70%' }}
      />
    </div>
  );
}

function AddNode({ data }) {
  return (
    <div className="flex flex-col items-center">
      <Handle type="target" position={Position.Top} className="!w-3 !h-3 !bg-gray-300 !border-2 !border-white" />
      <button
        onClick={data.onAdd}
        className="flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 hover:border-indigo-400 hover:text-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer"
      >
        <Plus size={16} />
        <span className="text-sm font-medium">Ajouter</span>
      </button>
    </div>
  );
}

const NODE_TYPES = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  add: AddNode,
};

// ── Custom edge with labels ──────────────────────────────────────────────────

function LabeledEdge({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, data, style, markerEnd }) {
  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition,
  });

  return (
    <>
      <BaseEdge id={id} path={edgePath} style={style} markerEnd={markerEnd} />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            className="absolute text-xs font-semibold px-2 py-0.5 rounded-full pointer-events-none"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: data.labelBg || '#fff',
              color: data.labelColor || '#64748B',
              border: `1px solid ${data.labelBorderColor || '#E2E8F0'}`,
            }}
          >
            {data.label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

const EDGE_TYPES = { labeled: LabeledEdge };

// ── Helper: get action summary text ──────────────────────────────────────────

function getActionSummary(action) {
  const c = action.config || {};
  switch (action.type) {
    case 'send_email': return c.subject ? `Objet: ${c.subject}` : c.templateId ? 'Template selectionne' : '';
    case 'send_whatsapp': return c.templateId ? 'Template selectionne' : '';
    case 'update_status': return c.newStatus ? `Vers: ${c.newStatus}` : '';
    case 'add_tag': return c.tags || '';
    case 'wait': return `${c.duration || 1} ${c.unit || 'hours'}`;
    case 'webhook': return c.url ? `${c.method || 'POST'} ${c.url}` : '';
    case 'notify_team': return c.message ? c.message.slice(0, 40) : '';
    case 'create_task': return c.title || '';
    case 'schedule_meeting': return c.title || '';
    default: return '';
  }
}

// ── Convert actions array to nodes/edges ──────────────────────────────────────

function actionsToGraph(trigger, actions, onAddAction) {
  const nodes = [];
  const edges = [];
  let y = 0;
  const X_CENTER = 300;
  const Y_STEP = 130;

  // Trigger node
  const triggerLabel = trigger?.type
    ? Object.values(TRIGGER_TYPES).find(t => t.id === trigger.type)?.label || trigger.type
    : 'Choisir un declencheur';

  nodes.push({
    id: 'trigger',
    type: 'trigger',
    position: { x: X_CENTER - 120, y },
    data: { label: triggerLabel },
    draggable: true,
  });

  let prevId = 'trigger';
  let prevHandle = undefined;

  // Action nodes
  actions.forEach((action, i) => {
    y += Y_STEP;
    const nodeId = `action-${action.id || i}`;
    const isCondition = action.type === 'condition' || action.type === 'conditional';

    if (isCondition) {
      nodes.push({
        id: nodeId,
        type: 'condition',
        position: { x: X_CENTER - 130, y },
        data: {
          field: action.config?.field || '',
          operator: action.config?.operator || 'equals',
          value: action.config?.value || '',
          actionId: action.id,
        },
        draggable: true,
      });
    } else {
      nodes.push({
        id: nodeId,
        type: 'action',
        position: { x: X_CENTER - 120, y },
        data: {
          label: action.name,
          actionType: action.type,
          enabled: action.enabled !== false,
          delay: action.delay || 0,
          delayUnit: action.delayUnit,
          summary: getActionSummary(action),
          actionId: action.id,
        },
        draggable: true,
      });
    }

    // Edge from previous to current
    const isFromCondition = prevHandle === 'yes' || prevHandle === 'no';
    const edgeData = {};
    if (isFromCondition) {
      edgeData.label = prevHandle === 'yes' ? 'Oui' : 'Non';
      edgeData.labelBg = prevHandle === 'yes' ? '#ECFDF5' : '#FEF2F2';
      edgeData.labelColor = prevHandle === 'yes' ? '#059669' : '#DC2626';
      edgeData.labelBorderColor = prevHandle === 'yes' ? '#A7F3D0' : '#FECACA';
    }

    edges.push({
      id: `e-${prevId}-${nodeId}`,
      source: prevId,
      target: nodeId,
      sourceHandle: prevHandle,
      type: isFromCondition ? 'labeled' : 'smoothstep',
      animated: true,
      style: { stroke: '#94A3B8', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#94A3B8' },
      data: edgeData,
    });

    prevId = nodeId;
    prevHandle = isCondition ? 'yes' : undefined;
  });

  // Add node at bottom
  y += Y_STEP;
  nodes.push({
    id: 'add',
    type: 'add',
    position: { x: X_CENTER - 60, y },
    data: { onAdd: onAddAction },
    draggable: false,
  });

  edges.push({
    id: `e-${prevId}-add`,
    source: prevId,
    target: 'add',
    sourceHandle: prevHandle,
    type: 'smoothstep',
    style: { stroke: '#CBD5E1', strokeWidth: 1.5, strokeDasharray: '6 3' },
  });

  return { nodes, edges };
}

// ── Action Picker Panel ──────────────────────────────────────────────────────

const ACTION_CATEGORIES = [
  { label: 'Communication', types: ['send_email', 'send_whatsapp', 'send_sms'] },
  { label: 'Actions', types: ['update_status', 'add_tag', 'create_task', 'schedule_meeting', 'send_document'] },
  { label: 'Logique', types: ['wait', 'conditional'] },
  { label: 'Integration', types: ['webhook', 'notify_team'] },
];

function ActionPicker({ onSelect, onClose }) {
  return (
    <div className="absolute right-4 top-4 z-50 bg-white rounded-xl shadow-xl border border-gray-200 w-80 max-h-[520px] overflow-y-auto">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <Strong className="text-sm">Ajouter une action</Strong>
        <IconButton icon={X} variant="ghost" size="sm" onClick={onClose} />
      </div>
      <div className="p-3">
        {ACTION_CATEGORIES.map(category => (
          <div key={category.label} className="mb-3 last:mb-0">
            <Caption className="block mb-1.5 uppercase tracking-wider text-xs px-1">{category.label}</Caption>
            <div className="grid grid-cols-2 gap-1">
              {category.types.map(typeId => {
                const typeDef = Object.values(ACTION_TYPES).find(t => t.id === typeId);
                if (!typeDef) return null;
                const Icon = ACTION_ICONS[typeId] || Zap;
                const colors = ACTION_COLORS[typeId] || ACTION_COLORS.webhook;
                return (
                  <button
                    key={typeId}
                    onClick={() => onSelect(typeId)}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-gray-50 transition-colors text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-center w-7 h-7 rounded-md flex-shrink-0 transition-transform group-hover:scale-110" style={{ background: colors.bg }}>
                      <Icon size={13} style={{ color: colors.text }} />
                    </div>
                    <Text className="text-xs font-medium">{typeDef.label}</Text>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Edit Sidebar Panel ───────────────────────────────────────────────────────

function EditSidebar({ action, onChange, onClose }) {
  if (!action) return null;

  const actionDef = Object.values(ACTION_TYPES).find(t => t.id === action.type);
  const Icon = ACTION_ICONS[action.type] || Zap;
  const colors = ACTION_COLORS[action.type] || ACTION_COLORS.webhook;

  return (
    <div className="absolute right-0 top-0 bottom-0 w-96 bg-white border-l border-gray-200 shadow-xl z-50 overflow-y-auto flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ background: colors.bg }}>
            <Icon size={18} style={{ color: colors.text }} />
          </div>
          <Strong className="text-sm">{actionDef?.label || action.type}</Strong>
        </div>
        <IconButton icon={X} variant="ghost" size="sm" onClick={onClose} />
      </div>

      {/* Config */}
      <div className="p-4 flex-1">
        <ActionConfig
          actionType={action.type}
          config={action.config || {}}
          onChange={(newConfig) => onChange({ ...action, config: { ...action.config, ...newConfig } })}
        />
      </div>
    </div>
  );
}

// ── Main FlowCanvas Component ────────────────────────────────────────────────

export default function FlowCanvas({ trigger, actions, onActionsChange, readOnly = false }) {
  const [showPicker, setShowPicker] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState(null);

  const handleAddAction = useCallback(() => {
    setShowPicker(true);
  }, []);

  const handleSelectAction = useCallback((actionTypeId) => {
    const actionDef = Object.values(ACTION_TYPES).find(t => t.id === actionTypeId);
    const newAction = {
      id: `action_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: actionTypeId,
      name: actionDef?.label || actionTypeId,
      enabled: true,
      delay: 0,
      delayUnit: 'minutes',
      config: {},
      order: actions.length,
    };
    onActionsChange([...actions, newAction]);
    setShowPicker(false);
  }, [actions, onActionsChange]);

  // Find the selected action from actions array
  const selectedAction = useMemo(() => {
    if (!selectedNodeId) return null;
    const actionId = selectedNodeId.replace('action-', '');
    return actions.find(a => String(a.id) === actionId) || null;
  }, [selectedNodeId, actions]);

  const handleUpdateSelectedAction = useCallback((updatedAction) => {
    const newActions = actions.map(a =>
      String(a.id) === String(updatedAction.id) ? updatedAction : a
    );
    onActionsChange(newActions);
  }, [actions, onActionsChange]);

  const handleNodeClick = useCallback((event, node) => {
    if (node.type !== 'add' && node.type !== 'trigger' && !readOnly) {
      setSelectedNodeId(node.id);
    }
  }, [readOnly]);

  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => actionsToGraph(trigger, actions, handleAddAction),
    [trigger, actions, handleAddAction]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync when trigger/actions change externally
  React.useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = actionsToGraph(trigger, actions, handleAddAction);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [trigger, actions, handleAddAction, setNodes, setEdges]);

  return (
    <div
      className="relative w-full rounded-xl border border-gray-200 bg-gray-50 overflow-hidden"
      style={{ height: Math.max(400, (actions.length + 2) * 130 + 80) }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={readOnly ? undefined : onNodesChange}
        onEdgesChange={readOnly ? undefined : onEdgesChange}
        onNodeClick={handleNodeClick}
        onPaneClick={() => setSelectedNodeId(null)}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.5}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={!readOnly}
        nodesConnectable={false}
        elementsSelectable={!readOnly}
      >
        <Background color="#E2E8F0" gap={20} size={1} />
        <Controls showInteractive={false} className="!rounded-xl !shadow-md !border-gray-200" />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(node) => {
            if (node.type === 'trigger') return TRIGGER_COLOR.border;
            if (node.type === 'condition') return ACTION_COLORS.condition.border;
            if (node.type === 'add') return '#CBD5E1';
            return ACTION_COLORS[node.data?.actionType]?.border || '#94A3B8';
          }}
          className="!rounded-xl !shadow-md !border-gray-200"
          maskColor="rgba(0,0,0,0.05)"
        />
      </ReactFlow>

      {showPicker && (
        <ActionPicker
          onSelect={handleSelectAction}
          onClose={() => setShowPicker(false)}
        />
      )}

      {selectedAction && (
        <EditSidebar
          action={selectedAction}
          onChange={handleUpdateSelectedAction}
          onClose={() => setSelectedNodeId(null)}
        />
      )}
    </div>
  );
}
