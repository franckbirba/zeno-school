import React, { useState, useMemo } from 'react';
import {
  Kanban,
  KanbanColumn,
  KanbanCard,
  Avatar,
  Button,
} from '../../ui';
import * as Icons from 'lucide-react';

/**
 * KanbanView - Dataset view that renders data as a kanban board
 *
 * Reads config.kanban for:
 * - groupField: field to group items by (e.g. 'stage')
 * - stages: column definitions [{id, label, icon, color}]
 * - perColumnLimit: items shown per column before "load more"
 * - draggable: enable drag-and-drop between columns
 * - cardConfig: declarative card rendering config
 */
export function KanbanView({
  config,
  data,
  onRowClick,
  onAction,
  loading,
  fillHeight = false,
}) {
  const kanban = config?.kanban;
  const groupField = kanban?.groupField || 'status';
  const fallbackGroupField = kanban?.fallbackGroupField;
  const stages = kanban?.stages || [];
  const perColumnLimit = kanban?.perColumnLimit || 20;
  const draggable = kanban?.draggable !== false;
  const cardConfig = kanban?.cardConfig || {};

  // Per-column "load more" state
  const [columnLimits, setColumnLimits] = useState({});

  // Group data by stage
  const grouped = useMemo(() => {
    const groups = {};
    stages.forEach(s => { groups[s.id] = []; });

    (data || []).forEach(item => {
      const key = item[groupField] || (fallbackGroupField && item[fallbackGroupField]);
      if (key && groups[key]) {
        groups[key].push(item);
      } else if (stages.length > 0) {
        // Put unmatched items in first column
        groups[stages[0].id]?.push(item);
      }
    });

    return groups;
  }, [data, stages, groupField, fallbackGroupField]);

  const getLimit = (stageId) => columnLimits[stageId] || perColumnLimit;

  const showMore = (stageId) => {
    setColumnLimits(prev => ({
      ...prev,
      [stageId]: (prev[stageId] || perColumnLimit) + perColumnLimit,
    }));
  };

  // Drag-and-drop handlers
  const handleDragStart = (e, item) => {
    e.dataTransfer.setData('itemId', String(item._id || item.id));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e, stageId) => {
    e.preventDefault();
    const itemId = e.dataTransfer.getData('itemId');
    if (itemId && onAction) {
      onAction('updateField', {
        id: itemId,
        field: groupField,
        value: stageId,
      });
    }
  };

  // Format relative date in natural French
  const formatRelativeDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return null;
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffDays < 0) return null;
    if (diffDays === 0) return "Aujourd'hui";
    if (diffDays === 1) return 'il y a 1 jour';
    if (diffDays < 7) return `il y a ${diffDays} jours`;
    const weeks = Math.floor(diffDays / 7);
    if (diffDays < 30) return weeks === 1 ? 'il y a 1 semaine' : `il y a ${weeks} semaines`;
    const months = Math.floor(diffDays / 30);
    if (diffDays < 365) return months === 1 ? 'il y a 1 mois' : `il y a ${months} mois`;
    const years = Math.floor(diffDays / 365);
    return years === 1 ? 'il y a 1 an' : `il y a ${years} ans`;
  };

  // Get initials for avatar
  const getInitials = (item) => {
    const first = (item.firstName || item.name || '')[0] || '';
    const last = (item.lastName || '')[0] || '';
    return (first + last).toUpperCase() || '?';
  };

  // Render a card from cardConfig — spacious, zoomed-in, no clutter
  const renderCard = (item) => {
    const title = (cardConfig.titleFields || [])
      .map(f => item[f])
      .filter(Boolean)
      .join(' ');

    const subtitle = cardConfig.subtitleField ? item[cardConfig.subtitleField] : null;

    const dateValue = item[cardConfig.dateField] || item[cardConfig.fallbackDateField];
    const relativeDate = formatRelativeDate(dateValue);

    // Status indicators
    const isFavorite = item.favorite || item.starred || item.priority === 'high';
    const isVerified = item.verified || item.emailVerified;

    // One meta tag max (first non-empty)
    const metaTag = (cardConfig.metaFields || [])
      .map(meta => {
        const value = item[meta.field];
        if (!value) return null;
        return { icon: meta.icon ? Icons[meta.icon] : null, label: meta.labelMap?.[value] || value };
      })
      .find(Boolean);

    return (
      <KanbanCard
        key={item._id || item.id}
        onClick={() => onRowClick?.(item)}
        draggable={draggable}
        onDragStart={draggable ? (e) => handleDragStart(e, item) : undefined}
      >
        {/* Avatar */}
        <div className="mb-4">
          <Avatar
            firstName={item.firstName || item.name}
            lastName={item.lastName}
            src={item.avatar || item.photo}
            size="xl"
            shape="circle"
          />
        </div>

        {/* Name */}
        <h4 className="text-lg font-bold text-[var(--text-primary)] leading-tight">
          {title || 'Sans nom'}
        </h4>

        {/* Email */}
        {subtitle && (
          <p className="text-[15px] text-slate-500 truncate mt-2">{subtitle}</p>
        )}

        {/* Meta tag */}
        {metaTag && (
          <div className="flex items-center gap-1.5 mt-3">
            {metaTag.icon && <metaTag.icon size={14} className="text-slate-400" />}
            <span className="text-sm text-slate-500">{metaTag.label}</span>
          </div>
        )}

        {/* Bottom row: time + status */}
        <div className="flex items-center justify-between mt-6">
          {relativeDate ? (
            <span className="text-sm text-slate-500 flex items-center gap-2">
              <Icons.Clock size={16} strokeWidth={1.5} />
              {relativeDate}
            </span>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            {isVerified && (
              <Icons.CheckCircle size={16} strokeWidth={2} className="text-emerald-500" />
            )}
            {isFavorite && (
              <Icons.Star size={16} strokeWidth={2} className="text-amber-400 fill-amber-400" />
            )}
          </div>
        </div>
      </KanbanCard>
    );
  };

  if (stages.length === 0) {
    return (
      <EmptyState
        icon={Icons.Columns3}
        title="Configuration kanban manquante"
        description="Aucune colonne definie dans la configuration"
      />
    );
  }

  return (
    <div className={`${fillHeight ? 'h-full overflow-hidden' : ''}`}>
      <Kanban className="h-full">
        {stages.map(stage => {
          const items = grouped[stage.id] || [];
          const limit = getLimit(stage.id);
          const visible = items.slice(0, limit);
          const remaining = items.length - limit;

          return (
            <KanbanColumn
              key={stage.id}
              title={stage.label}
              count={items.length}
              color={stage.color || 'gray'}
              onDragOver={draggable ? handleDragOver : undefined}
              onDrop={draggable ? (e) => handleDrop(e, stage.id) : undefined}
            >
              {visible.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="w-24 h-24 rounded-full border-2 border-dashed border-[var(--border-default)] flex items-center justify-center mb-5">
                    <Icons.Users size={36} strokeWidth={1.5} className="text-[var(--text-muted)]" />
                  </div>
                  <p className="text-base text-[var(--text-muted)] italic">Aucun element dans cette etape</p>
                </div>
              ) : (
                <>
                  {visible.map(renderCard)}
                  {remaining > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full mt-2 text-xs"
                      onClick={() => showMore(stage.id)}
                    >
                      Afficher {remaining} de plus
                    </Button>
                  )}
                </>
              )}
            </KanbanColumn>
          );
        })}
      </Kanban>
    </div>
  );
}

export default KanbanView;
