import React, { useMemo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Stack, Flex, Inline, Badge, Muted, Title } from '../../ui';
import { useApiStore } from '../../../store/apiStore';
import { EVENT_TYPES } from '../../../config/planning.constants';

export default function PlanningGanttView({ config, data, onRowClick, onAction, loading, error }) {
  const [expandedPromotions, setExpandedPromotions] = React.useState(new Set());
  const [expandedModules, setExpandedModules] = React.useState(new Set());

  const promotions = useApiStore((state) => state.promotions);
  const modules = useApiStore((state) => state.modules);

  // Calculate timeline range (months)
  const timelineMonths = useMemo(() => {
    if (!data || data.length === 0) return [];

    const dates = data.map(e => new Date(e.date)).filter(d => !isNaN(d));
    if (dates.length === 0) return [];

    const minDate = new Date(Math.min(...dates));
    const maxDate = new Date(Math.max(...dates));

    const months = [];
    const current = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    const end = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);

    while (current <= end) {
      months.push(new Date(current));
      current.setMonth(current.getMonth() + 1);
    }

    return months;
  }, [data]);

  // Group events by promotion > module > phase
  const groupedEvents = useMemo(() => {
    if (!data || data.length === 0) return [];

    const groups = {};

    data.forEach((event) => {
      const promoId = event.promotionId || 'no-promotion';
      const moduleId = event.moduleId || 'no-module';
      const phase = event.title || 'Sans titre';

      if (!groups[promoId]) {
        groups[promoId] = {
          promotionId: promoId,
          promotionName: event.promotionName || 'Sans promotion',
          modules: {},
        };
      }

      if (!groups[promoId].modules[moduleId]) {
        groups[promoId].modules[moduleId] = {
          moduleId: moduleId,
          moduleCode: event.moduleCode || 'Module inconnu',
          phases: {},
        };
      }

      if (!groups[promoId].modules[moduleId].phases[phase]) {
        groups[promoId].modules[moduleId].phases[phase] = {
          title: phase,
          events: [],
        };
      }

      groups[promoId].modules[moduleId].phases[phase].events.push(event);
    });

    return Object.values(groups).map(promo => ({
      ...promo,
      modules: Object.values(promo.modules).map(mod => ({
        ...mod,
        phases: Object.values(mod.phases),
      })),
    }));
  }, [data]);

  // Toggle promotion expansion
  const togglePromotion = (promoId) => {
    const newExpanded = new Set(expandedPromotions);
    if (newExpanded.has(promoId)) {
      newExpanded.delete(promoId);
    } else {
      newExpanded.add(promoId);
    }
    setExpandedPromotions(newExpanded);
  };

  // Toggle module expansion
  const toggleModule = (moduleKey) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleKey)) {
      newExpanded.delete(moduleKey);
    } else {
      newExpanded.add(moduleKey);
    }
    setExpandedModules(newExpanded);
  };

  // Calculate bar position and width
  const getBarStyle = (events) => {
    if (!events || events.length === 0) return null;

    const eventDates = events.map(e => new Date(e.date)).filter(d => !isNaN(d));
    if (eventDates.length === 0) return null;

    const minDate = new Date(Math.min(...eventDates));
    const maxDate = new Date(Math.max(...eventDates));

    const timelineStart = timelineMonths[0];
    const timelineEnd = new Date(timelineMonths[timelineMonths.length - 1]);
    timelineEnd.setMonth(timelineEnd.getMonth() + 1);

    const totalDuration = timelineEnd - timelineStart;
    const startOffset = minDate - timelineStart;
    const duration = maxDate - minDate + (1000 * 60 * 60 * 24); // Add 1 day for visibility

    const left = (startOffset / totalDuration) * 100;
    const width = (duration / totalDuration) * 100;

    return { left: `${left}%`, width: `${Math.max(width, 1)}%` };
  };

  // Get event color
  const getEventColor = (events) => {
    if (!events || events.length === 0) return 'bg-gray-400';
    const firstEvent = events[0];
    const eventType = EVENT_TYPES[firstEvent.type] || EVENT_TYPES.other;
    return eventType.color;
  };

  // Format month for display
  const formatMonth = (date) => {
    return date.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted>Chargement...</Muted>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted className="text-[var(--accent-error)]">Erreur: {error}</Muted>
      </div>
    );
  }

  if (groupedEvents.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <Muted>Aucun evenement a afficher</Muted>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Legend */}
      <div className="mb-4 pb-4 border-b border-[var(--border-subtle)]">
        <Title className="text-sm mb-2">Legende</Title>
        <Flex wrap gap={2}>
          {Object.entries(EVENT_TYPES).slice(0, 8).map(([key, type]) => (
            <Inline key={key} gap={1} align="center">
              <div className={`w-3 h-3 rounded ${type.color}`}></div>
              <Muted className="text-xs">{type.label}</Muted>
            </Inline>
          ))}
        </Flex>
      </div>

      {/* Gantt Chart */}
      <div className="flex-1 overflow-auto">
        <div className="min-w-[1000px]">
          {/* Timeline Header */}
          <div className="grid grid-cols-[300px_1fr] border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] sticky top-0 z-10">
            <div className="p-3 border-r border-[var(--border-subtle)]">
              <Title className="text-sm">Promotion / Module / Phase</Title>
            </div>
            <div className="flex">
              {timelineMonths.map((month, index) => (
                <div
                  key={index}
                  className="flex-1 p-3 border-r border-[var(--border-subtle)] text-center"
                >
                  <Muted className="text-xs">{formatMonth(month)}</Muted>
                </div>
              ))}
            </div>
          </div>

          {/* Gantt Rows */}
          <div>
            {groupedEvents.map((promo, promoIndex) => {
              const isPromoExpanded = expandedPromotions.has(promo.promotionId);

              return (
                <div key={promoIndex}>
                  {/* Promotion Row */}
                  <div className="grid grid-cols-[300px_1fr] border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]">
                    <div className="p-3 border-r border-[var(--border-subtle)]">
                      <Inline gap={2} align="center">
                        <button
                          onClick={() => togglePromotion(promo.promotionId)}
                          className="p-1 hover:bg-[var(--bg-elevated)] rounded"
                        >
                          {isPromoExpanded ? (
                            <ChevronDown size={16} strokeWidth={1.5} />
                          ) : (
                            <ChevronRight size={16} strokeWidth={1.5} />
                          )}
                        </button>
                        <Title className="text-sm font-semibold">{promo.promotionName}</Title>
                        <Badge variant="default" className="text-xs">{promo.modules.length}</Badge>
                      </Inline>
                    </div>
                    <div className="relative h-12">
                      {/* Promotion timeline bar (aggregate) */}
                    </div>
                  </div>

                  {/* Module Rows */}
                  {isPromoExpanded && promo.modules.map((module, moduleIndex) => {
                    const moduleKey = `${promo.promotionId}-${module.moduleId}`;
                    const isModuleExpanded = expandedModules.has(moduleKey);

                    return (
                      <div key={moduleIndex}>
                        {/* Module Row */}
                        <div className="grid grid-cols-[300px_1fr] border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]">
                          <div className="p-3 pl-12 border-r border-[var(--border-subtle)]">
                            <Inline gap={2} align="center">
                              <button
                                onClick={() => toggleModule(moduleKey)}
                                className="p-1 hover:bg-[var(--bg-elevated)] rounded"
                              >
                                {isModuleExpanded ? (
                                  <ChevronDown size={14} strokeWidth={1.5} />
                                ) : (
                                  <ChevronRight size={14} strokeWidth={1.5} />
                                )}
                              </button>
                              <Muted className="text-sm">{module.moduleCode}</Muted>
                              <Badge variant="default" className="text-xs">{module.phases.length}</Badge>
                            </Inline>
                          </div>
                          <div className="relative h-10">
                            {/* Module timeline bar (aggregate) */}
                          </div>
                        </div>

                        {/* Phase Rows */}
                        {isModuleExpanded && module.phases.map((phase, phaseIndex) => {
                          const barStyle = getBarStyle(phase.events);
                          const barColor = getEventColor(phase.events);

                          return (
                            <div
                              key={phaseIndex}
                              className="grid grid-cols-[300px_1fr] border-b border-[var(--border-subtle)] hover:bg-[var(--bg-surface)]"
                            >
                              <div className="p-3 pl-20 border-r border-[var(--border-subtle)]">
                                <Muted className="text-xs truncate">{phase.title}</Muted>
                              </div>
                              <div className="relative h-8">
                                {barStyle && (
                                  <div
                                    className={`absolute top-1/2 -translate-y-1/2 h-6 ${barColor} rounded cursor-pointer hover:opacity-80 transition-opacity`}
                                    style={barStyle}
                                    onClick={() => onRowClick(phase.events[0])}
                                    title={`${phase.events.length} evenement(s)`}
                                  >
                                    <div className="flex items-center justify-center h-full px-2">
                                      <span className="text-white text-xs font-medium truncate">
                                        {phase.events.length > 1 ? `${phase.events.length}x` : ''}
                                      </span>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
