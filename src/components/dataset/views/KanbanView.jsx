import React, { useState, useMemo } from 'react';
import {
  Kanban,
  KanbanColumn,
  KanbanCard,
  KanbanCardHeader,
  KanbanCardBody,
  KanbanCardFooter,
  KanbanCardMeta,
  Badge,
  EmptyState,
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

  // Render a card from cardConfig
  const renderCard = (item) => {
    const title = (cardConfig.titleFields || [])
      .map(f => item[f])
      .filter(Boolean)
      .join(' ');

    const subtitle = cardConfig.subtitleField ? item[cardConfig.subtitleField] : null;

    const dateValue = item[cardConfig.dateField] || item[cardConfig.fallbackDateField];
    const formattedDate = dateValue
      ? new Date(dateValue).toLocaleDateString('fr-FR')
      : null;

    const badgeValue = cardConfig.badgeField ? item[cardConfig.badgeField] : null;
    const badgeCfg = cardConfig.badgeConfig || {};

    return (
      <KanbanCard
        key={item._id || item.id}
        onClick={() => onRowClick?.(item)}
        draggable={draggable}
        onDragStart={draggable ? (e) => handleDragStart(e, item) : undefined}
      >
        <KanbanCardHeader
          title={title || 'Sans nom'}
          badge={
            badgeValue != null && (
              <Badge variant={badgeValue >= (badgeCfg.threshold || 50) ? 'success' : 'warning'}>
                {badgeCfg.format === 'percent' ? `${badgeValue}%` : badgeValue}
              </Badge>
            )
          }
        />
        <KanbanCardBody>
          {subtitle && (
            <KanbanCardMeta icon={Icons.Mail}>{subtitle}</KanbanCardMeta>
          )}
          {(cardConfig.metaFields || []).map((meta, i) => {
            const MetaIcon = meta.icon ? Icons[meta.icon] : null;
            const value = item[meta.field];
            if (!value) return null;
            const label = meta.labelMap?.[value] || value;
            return (
              <KanbanCardMeta key={i} icon={MetaIcon}>{label}</KanbanCardMeta>
            );
          })}
        </KanbanCardBody>
        {formattedDate && (
          <KanbanCardFooter>
            <span>{formattedDate}</span>
          </KanbanCardFooter>
        )}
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
                <EmptyState
                  icon={Icons.Users}
                  title="Aucun element"
                  className="py-6"
                />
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
