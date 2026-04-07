import React, { useMemo, useEffect } from 'react';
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
  Type, Mail, Phone, Hash, Calendar, AlignLeft, List, CheckSquare,
  Circle, Upload, Star, Sliders, Minus, FileText, Zap,
} from 'lucide-react';

// ── Field type icon map ──────────────────────────────────────────────────────

const FIELD_ICONS = {
  text: Type, email: Mail, phone: Phone, number: Hash, date: Calendar,
  textarea: AlignLeft, select: List, multiselect: CheckSquare, radio: Circle,
  checkbox: CheckSquare, file: Upload, rating: Star, scale: Sliders,
  section_header: FileText, divider: Minus, description: AlignLeft,
};

// ── Step colors by index ─────────────────────────────────────────────────────

const STEP_COLORS = [
  { bg: '#EEF2FF', border: '#6366F1', header: '#4F46E5', text: '#3730A3' },
  { bg: '#EFF6FF', border: '#3B82F6', header: '#2563EB', text: '#1E40AF' },
  { bg: '#F0FDF4', border: '#22C55E', header: '#16A34A', text: '#166534' },
  { bg: '#FFF7ED', border: '#F97316', header: '#EA580C', text: '#9A3412' },
  { bg: '#FAF5FF', border: '#A855F7', header: '#9333EA', text: '#6B21A8' },
  { bg: '#F0FDFA', border: '#14B8A6', header: '#0D9488', text: '#115E59' },
  { bg: '#FDF2F8', border: '#EC4899', header: '#DB2777', text: '#9D174D' },
  { bg: '#FEFCE8', border: '#EAB308', header: '#CA8A04', text: '#854D0E' },
];

function getStepColor(index) {
  return STEP_COLORS[index % STEP_COLORS.length];
}

// ── Custom Node: StepNode ────────────────────────────────────────────────────

function StepNode({ data }) {
  const colors = getStepColor(data.stepNumber - 1);
  const fields = data.fields || [];

  return (
    <div
      className="rounded-xl shadow-sm border-2 cursor-default transition-shadow hover:shadow-md"
      style={{
        background: '#FFFFFF',
        borderColor: colors.border,
        width: 300,
        minHeight: 60,
      }}
    >
      {/* Top handle */}
      {!data.isFirst && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !border-2 !border-white"
          style={{ background: colors.border }}
        />
      )}

      {/* Header */}
      <div
        className="px-4 py-2.5 rounded-t-[10px] flex items-center justify-between"
        style={{ background: colors.header }}
      >
        <div className="flex items-center gap-2">
          <span
            className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold"
            style={{ background: 'rgba(255,255,255,0.25)', color: '#fff' }}
          >
            {data.stepNumber}
          </span>
          <span className="text-sm font-semibold text-white truncate max-w-[160px]">
            {data.title}
          </span>
        </div>
        <span
          className="text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: 'rgba(255,255,255,0.25)', color: '#fff' }}
        >
          {fields.length} champ{fields.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Description */}
      {data.description && (
        <div className="px-4 pt-2 pb-1">
          <p className="text-xs text-gray-400 truncate">{data.description}</p>
        </div>
      )}

      {/* Fields list */}
      {fields.length > 0 && (
        <div className="px-3 py-2 space-y-0.5">
          {fields.map((field, fi) => {
            const Icon = FIELD_ICONS[field.type] || Type;
            const isLayout = ['section_header', 'divider', 'description'].includes(field.type);
            const hasConditions = field.conditions?.length > 0;

            if (field.type === 'divider') {
              return (
                <div key={field.fieldId || fi} className="flex items-center gap-2 py-1 px-1">
                  <Minus size={10} className="text-gray-300 flex-shrink-0" />
                  <hr className="flex-1 border-gray-200" />
                </div>
              );
            }

            if (field.type === 'section_header') {
              return (
                <div key={field.fieldId || fi} className="flex items-center gap-2 py-1.5 px-1 mt-1">
                  <FileText size={10} className="text-gray-400 flex-shrink-0" />
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wide truncate">
                    {field.label}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={field.fieldId || fi}
                className="flex items-center gap-2 py-1 px-1.5 rounded-md hover:bg-gray-50 transition-colors"
              >
                <div
                  className="flex items-center justify-center w-5 h-5 rounded flex-shrink-0"
                  style={{ background: colors.bg }}
                >
                  <Icon size={10} style={{ color: colors.text }} />
                </div>
                <span className="text-xs text-gray-700 truncate flex-1">{field.label}</span>
                {field.validation?.required && (
                  <span className="text-red-400 text-xs font-bold flex-shrink-0">*</span>
                )}
                {hasConditions && (
                  <Zap size={10} className="text-amber-400 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Empty state */}
      {fields.length === 0 && (
        <div className="px-4 py-4 text-center">
          <p className="text-xs text-gray-300 italic">Aucun champ</p>
        </div>
      )}

      {/* Bottom handle */}
      <Handle
        type="source"
        position={Position.Bottom}
        className="!w-3 !h-3 !border-2 !border-white"
        style={{ background: colors.border }}
      />
      {/* Condition handle (right side) */}
      <Handle
        type="source"
        position={Position.Right}
        id="condition"
        className="!w-2.5 !h-2.5 !bg-amber-400 !border-2 !border-white"
      />
    </div>
  );
}

const NODE_TYPES = { step: StepNode };

// ── Custom Edge: LabeledEdge ─────────────────────────────────────────────────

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
            className="absolute text-xs font-semibold px-2 py-0.5 rounded-full pointer-events-none whitespace-nowrap"
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
              background: data.labelBg || '#fff',
              color: data.labelColor || '#64748B',
              border: `1px solid ${data.labelBorderColor || '#E2E8F0'}`,
              maxWidth: 200,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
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

// ── Graph generation ─────────────────────────────────────────────────────────

function formToGraph(form) {
  const nodes = [];
  const edges = [];
  const pages = form?.pages || [];

  pages.forEach((page, i) => {
    // Estimate node height based on field count
    const fieldCount = (page.fields || []).length;
    const baseHeight = 80; // header + padding
    const fieldHeight = Math.max(fieldCount, 1) * 26;
    const descHeight = page.description ? 20 : 0;
    const nodeHeight = baseHeight + fieldHeight + descHeight;

    nodes.push({
      id: `step-${i}`,
      type: 'step',
      position: { x: 250, y: i === 0 ? 0 : undefined }, // will be computed below
      data: {
        title: page.title || `Etape ${i + 1}`,
        description: page.description,
        fields: page.fields || [],
        stepNumber: i + 1,
        isFirst: i === 0,
        isLast: i === pages.length - 1,
      },
      draggable: true,
      _height: nodeHeight,
    });

    // Sequential edge to previous step
    if (i > 0) {
      edges.push({
        id: `e-step-${i - 1}-step-${i}`,
        source: `step-${i - 1}`,
        target: `step-${i}`,
        type: 'smoothstep',
        animated: true,
        style: { stroke: '#6366F1', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#6366F1' },
      });
    }
  });

  // Compute Y positions based on cumulative heights
  let yOffset = 0;
  nodes.forEach((node) => {
    node.position = { x: 250, y: yOffset };
    yOffset += (node._height || 200) + 60; // 60px gap between steps
    delete node._height;
  });

  // Collect all fields with page indices for conditional edges
  const allFields = pages.flatMap((p, pi) =>
    (p.fields || []).map(f => ({ ...f, pageIndex: pi }))
  );

  allFields.forEach(field => {
    if (field.conditions?.length > 0) {
      field.conditions.forEach((cond, ci) => {
        const sourceField = allFields.find(f => f.fieldId === cond.fieldId);
        if (sourceField && sourceField.pageIndex !== field.pageIndex) {
          const edgeId = `e-cond-${sourceField.fieldId}-${field.fieldId}-${ci}`;
          // Avoid duplicate edges
          if (!edges.find(e => e.id === edgeId)) {
            const opSymbol = cond.operator === 'equals' ? '=' : cond.operator === 'not_equals' ? '\u2260' : cond.operator === 'contains' ? '\u2283' : cond.operator === 'is_empty' ? '= vide' : cond.operator === 'is_not_empty' ? '\u2260 vide' : cond.operator;
            edges.push({
              id: edgeId,
              source: `step-${sourceField.pageIndex}`,
              target: `step-${field.pageIndex}`,
              sourceHandle: 'condition',
              type: 'labeled',
              style: { stroke: '#F59E0B', strokeWidth: 1.5, strokeDasharray: '5,5' },
              markerEnd: { type: MarkerType.ArrowClosed, color: '#F59E0B' },
              data: {
                label: `${cond.fieldId} ${opSymbol} ${cond.value || ''}`.trim(),
                labelBg: '#FFFBEB',
                labelColor: '#92400E',
                labelBorderColor: '#FDE68A',
              },
            });
          }
        }
      });
    }
  });

  return { nodes, edges };
}

// ── Main component ───────────────────────────────────────────────────────────

export default function FormFlowView({ form, onStepClick }) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => formToGraph(form),
    [form]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync when form changes
  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = formToGraph(form);
    setNodes(newNodes);
    setEdges(newEdges);
  }, [form, setNodes, setEdges]);

  const handleNodeClick = React.useCallback((event, node) => {
    if (node.type === 'step' && onStepClick) {
      const stepIndex = parseInt(node.id.replace('step-', ''), 10);
      onStepClick(stepIndex);
    }
  }, [onStepClick]);

  const nodeColor = React.useCallback((node) => {
    if (node.type === 'step') {
      const idx = parseInt(node.id.replace('step-', ''), 10);
      return getStepColor(idx).border;
    }
    return '#94A3B8';
  }, []);

  return (
    <div className="w-full h-full min-h-[500px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={NODE_TYPES}
        edgeTypes={EDGE_TYPES}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.3}
        maxZoom={1.5}
        proOptions={{ hideAttribution: true }}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
      >
        <Background color="#E2E8F0" gap={20} size={1} />
        <Controls showInteractive={false} className="!rounded-xl !shadow-md !border-gray-200" />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={nodeColor}
          className="!rounded-xl !shadow-md !border-gray-200"
          maskColor="rgba(0,0,0,0.05)"
        />
      </ReactFlow>
    </div>
  );
}
