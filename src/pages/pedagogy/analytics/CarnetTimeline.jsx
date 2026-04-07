import React from 'react';
import { Lock, FileText } from 'lucide-react';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Badge,
  Button,
  Muted,
  Text,
  Title,
  EmptyState,
} from '../../../components/ui';
import { TYPE_CONFIG, IMMUTABLE_TYPES, getDateGroup, getEntryDetails } from './carnet-constants';

// --- Status badge helpers ---

function getStatusBadge(type, data) {
  if (type === 'sanctions') {
    if (data.status === 'active') return <Badge variant="error">Active</Badge>;
    return null;
  }
  if (type === 'alerts') {
    const map = {
      open: { variant: 'error', label: 'Ouverte' },
      in_progress: { variant: 'warning', label: 'En cours' },
      resolved: { variant: 'success', label: 'Resolue' },
    };
    const cfg = map[data.status];
    return cfg ? <Badge variant={cfg.variant}>{cfg.label}</Badge> : null;
  }
  if (type === 'convocations') {
    const map = {
      scheduled: { variant: 'info', label: 'Planifiee' },
      completed: { variant: 'success', label: 'Effectuee' },
      cancelled: { variant: 'default', label: 'Annulee' },
      absent: { variant: 'error', label: 'Absent' },
    };
    const cfg = map[data.status];
    return cfg ? <Badge variant={cfg.variant}>{cfg.label}</Badge> : null;
  }
  if (type === 'tig') {
    const map = {
      assigned: { variant: 'info', label: 'Assignee' },
      in_progress: { variant: 'warning', label: 'En cours' },
      completed: { variant: 'success', label: 'Terminee' },
    };
    const cfg = map[data.status];
    return cfg ? <Badge variant={cfg.variant}>{cfg.label}</Badge> : null;
  }
  return null;
}

// --- Action buttons per entry type/status ---

function EntryActions({ type, data, entryId, onUpdateAlertStatus, onUpdateConvocationStatus, onStartTIG, onCompleteTIG }) {
  if (type === 'alerts' && data.status === 'open') {
    return (
      <Flex gap="2">
        <Badge variant="error">En cours</Badge>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onUpdateAlertStatus?.(entryId, 'resolved')}
        >
          Resoudre
        </Button>
      </Flex>
    );
  }
  if (type === 'convocations' && data.status === 'scheduled') {
    return (
      <Flex gap="2">
        <Button
          size="sm"
          variant="secondary"
          onClick={() => onUpdateConvocationStatus?.(entryId, 'completed')}
        >
          Effectuee
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => onUpdateConvocationStatus?.(entryId, 'cancelled')}
        >
          Annuler
        </Button>
      </Flex>
    );
  }
  if (type === 'tig' && data.status === 'assigned') {
    return (
      <Button
        size="sm"
        variant="secondary"
        onClick={() => onStartTIG?.(entryId)}
      >
        Demarrer
      </Button>
    );
  }
  if (type === 'tig' && data.status === 'in_progress') {
    return (
      <Button
        size="sm"
        variant="secondary"
        onClick={() => onCompleteTIG?.(entryId)}
      >
        Terminer
      </Button>
    );
  }
  return null;
}

// --- Card background style for active items ---

function getCardStyle(type, data) {
  if (type === 'alerts' && data.status === 'open') {
    return { backgroundColor: '#fffbeb', border: '1px solid #fde68a' };
  }
  return {};
}

// --- Single entry card ---

function EntryCard({ entry, onUpdateAlertStatus, onUpdateConvocationStatus, onStartTIG, onCompleteTIG }) {
  const { type, date, data, id } = entry;
  const typeConfig = TYPE_CONFIG[type];
  if (!typeConfig) return null;

  const { title, description, author } = getEntryDetails(type, data);
  const isImmutable = IMMUTABLE_TYPES.includes(type);
  const statusBadge = getStatusBadge(type, data);

  const formattedDate = new Date(date).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const cardStyle = getCardStyle(type, data);

  return (
    <Card style={cardStyle} className="rounded-2xl">
      <CardContent className="p-4">
        <Stack gap="2">
          {/* Header row: type badge + status badge + lock + date */}
          <Flex align="center" justify="between">
            <Flex align="center" gap="2">
              <Badge variant={typeConfig.variant}>{typeConfig.label}</Badge>
              {statusBadge}
              {isImmutable && (
                <Lock
                  size={14}
                  strokeWidth={1.5}
                  className="text-[var(--text-secondary)]"
                  aria-label="Non modifiable"
                />
              )}
            </Flex>
            <Muted className="text-sm">{formattedDate}</Muted>
          </Flex>

          {/* Title */}
          {title && (
            <Text className="text-base font-semibold text-[var(--text-primary)]">
              {title}
            </Text>
          )}

          {/* Description */}
          {description && (
            <Text className="text-base text-[var(--text-secondary)]">
              {description}
            </Text>
          )}

          {/* Footer: author + action buttons */}
          <Flex align="center" justify="between" className="pt-1">
            {author && (
              <Muted className="text-sm">Par {author}</Muted>
            )}
            {!author && <span />}
            <EntryActions
              type={type}
              data={data}
              entryId={id}
              onUpdateAlertStatus={onUpdateAlertStatus}
              onUpdateConvocationStatus={onUpdateConvocationStatus}
              onStartTIG={onStartTIG}
              onCompleteTIG={onCompleteTIG}
            />
          </Flex>
        </Stack>
      </CardContent>
    </Card>
  );
}

// --- Timeline node ---

function TimelineNode({ typeConfig }) {
  const Icon = typeConfig.icon;
  return (
    <div
      className="flex-shrink-0 w-10 h-10 rounded-2xl flex items-center justify-center"
      style={{ backgroundColor: typeConfig.color + '18' }}
    >
      <Icon size={18} strokeWidth={1.5} style={{ color: typeConfig.color }} />
    </div>
  );
}

// --- Main component ---

export default function CarnetTimeline({
  entries,
  onUpdateAlertStatus,
  onUpdateConvocationStatus,
  onStartTIG,
  onCompleteTIG,
}) {
  if (!entries || entries.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="Carnet vide"
        description="Aucune entree enregistree pour cet etudiant."
      />
    );
  }

  // Group entries by date group, preserving order
  const groups = [];
  const groupMap = new Map();

  for (const entry of entries) {
    const label = getDateGroup(entry.date);
    if (!groupMap.has(label)) {
      const group = { label, entries: [] };
      groups.push(group);
      groupMap.set(label, group);
    }
    groupMap.get(label).entries.push(entry);
  }

  return (
    <Stack gap="6">
      {groups.map((group) => (
        <Stack key={group.label} gap="3">
          {/* Date group header */}
          <Text className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            {group.label}
          </Text>

          {/* Entries with timeline rail */}
          <Stack gap="4">
            {group.entries.map((entry, idx) => {
              const typeConfig = TYPE_CONFIG[entry.type];
              if (!typeConfig) return null;

              const isLast = idx === group.entries.length - 1;

              return (
                <div key={entry.id || idx} className="flex gap-3">
                  {/* Left column: node + vertical line */}
                  <div className="flex flex-col items-center">
                    <TimelineNode typeConfig={typeConfig} />
                    {!isLast && (
                      <div className="w-0.5 flex-1 bg-[var(--border-default)] mt-1" style={{ minHeight: '16px' }} />
                    )}
                  </div>

                  {/* Right column: card */}
                  <div className="flex-1 pb-1">
                    <EntryCard
                      entry={entry}
                      onUpdateAlertStatus={onUpdateAlertStatus}
                      onUpdateConvocationStatus={onUpdateConvocationStatus}
                      onStartTIG={onStartTIG}
                      onCompleteTIG={onCompleteTIG}
                    />
                  </div>
                </div>
              );
            })}
          </Stack>
        </Stack>
      ))}
    </Stack>
  );
}
