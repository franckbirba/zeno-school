import React from 'react';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Text,
  Muted,
  ProgressBar,
} from '../../../components/ui';

// === SANCTION TYPE LABELS ===
const SANCTION_TYPE_LABELS = {
  warning: 'Avertissement',
  exclusion_temporary: 'Exclusion temporaire',
  exclusion_definitive: 'Exclusion definitive',
  work_service: "Travail d'interet general",
  other: 'Autre',
};

// === MONTH ABBREVIATIONS (French) ===
const MONTH_ABBR = ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Jun', 'Jul', 'Aou', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function daysSince(dateStr) {
  if (!dateStr) return 0;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return 0;
  const now = new Date();
  return Math.floor((now - d) / (1000 * 60 * 60 * 24));
}

// === 1. ACTIVE SANCTIONS CARD ===
function ActiveSanctionsCard({ sanctions }) {
  const active = sanctions?.filter(s => s.status === 'active') || [];
  if (active.length === 0) return null;

  return (
    <div className="bg-[#fef2f2] rounded-2xl p-4">
      <Muted className="text-xs font-bold uppercase tracking-wider block mb-3">
        Sanctions actives
      </Muted>
      <Stack gap={2}>
        {active.map((s, i) => (
          <div key={s.id || i}>
            <Text className="text-sm font-medium text-red-700">
              {SANCTION_TYPE_LABELS[s.type] || s.type}
            </Text>
            <Muted className="text-xs">
              depuis le {formatDate(s.startDate || s.createdAt)}
            </Muted>
          </div>
        ))}
      </Stack>
    </div>
  );
}

// === 2. NEXT CONVOCATION CARD ===
function NextConvocationCard({ convocations }) {
  const scheduled = convocations?.filter(c => c.status === 'scheduled') || [];
  if (scheduled.length === 0) return null;

  const next = [...scheduled].sort((a, b) => new Date(a.date) - new Date(b.date))[0];
  const d = new Date(next.date);
  const isValid = !isNaN(d.getTime());

  return (
    <div className="rounded-2xl p-4" style={{ backgroundColor: '#1a2332' }}>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
        Prochaine convocation
      </p>
      {isValid && (
        <Flex align="end" gap={1} className="mb-2">
          <span className="text-2xl font-bold text-white leading-none">{d.getDate()}</span>
          <span className="text-sm font-medium text-slate-300 mb-0.5">{MONTH_ABBR[d.getMonth()]}</span>
        </Flex>
      )}
      <Text className="text-sm font-semibold text-white mb-0.5">
        {next.reason || next.title || 'Convocation'}
      </Text>
      {next.time && (
        <p className="text-xs text-slate-400">{next.time}</p>
      )}
      {next.location && (
        <p className="text-xs text-slate-400">{next.location}</p>
      )}
    </div>
  );
}

// === 3. TIG PROGRESS CARD ===
function TigProgressCard({ tig }) {
  const active = tig?.filter(t => ['assigned', 'in_progress'].includes(t.status)) || [];
  if (active.length === 0) return null;

  return (
    <Card className="rounded-2xl">
      <CardContent className="p-4">
        <Muted className="text-xs font-bold uppercase tracking-wider block mb-3">
          TIG en cours
        </Muted>
        <Stack gap={3}>
          {active.map((t, i) => {
            const completed = parseFloat(t.hoursCompleted) || 0;
            const required = parseFloat(t.hoursRequired) || 1;
            const pct = Math.round((completed / required) * 100);
            return (
              <div key={t.id || i}>
                <Text className="text-sm font-medium mb-1">
                  {t.reason || t.tigType || 'TIG'}
                </Text>
                <Flex justify="between" className="mb-1">
                  <Muted className="text-xs">{completed}h / {required}h</Muted>
                  <Muted className="text-xs">{pct}%</Muted>
                </Flex>
                <ProgressBar value={completed} max={required} size="sm" color="warning" />
                {t.deadline && (
                  <Muted className="text-xs mt-1">Echeance : {formatDate(t.deadline)}</Muted>
                )}
              </div>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}

// === 4. OPEN ALERTS CARD ===
function OpenAlertsCard({ alerts }) {
  const open = alerts?.filter(a => ['open', 'in_progress'].includes(a.status)) || [];
  if (open.length === 0) return null;

  return (
    <div className="bg-[#fffbeb] rounded-2xl p-4">
      <Muted className="text-xs font-bold uppercase tracking-wider block mb-3">
        Alertes ouvertes
      </Muted>
      <Stack gap={2}>
        {open.map((a, i) => {
          const days = daysSince(a.createdAt);
          return (
            <div key={a.id || i}>
              <Text className="text-sm font-medium text-amber-800">
                {a.title || 'Alerte'}
              </Text>
              <Muted className="text-xs">
                ouverte depuis {days}j
              </Muted>
            </div>
          );
        })}
      </Stack>
    </div>
  );
}

// === MAIN COMPONENT ===
export default function CarnetSidebar({ record }) {
  if (!record) return null;

  const hasSanctions = record.sanctions?.some(s => s.status === 'active');
  const hasConvocations = record.convocations?.some(c => c.status === 'scheduled');
  const hasTig = record.tig?.some(t => ['assigned', 'in_progress'].includes(t.status));
  const hasAlerts = record.alerts?.some(a => ['open', 'in_progress'].includes(a.status));

  const hasAny = hasSanctions || hasConvocations || hasTig || hasAlerts;

  if (!hasAny) {
    return (
      <div className="px-1">
        <Muted className="text-sm">Aucun point d'attention</Muted>
      </div>
    );
  }

  return (
    <Stack gap={4}>
      <ActiveSanctionsCard sanctions={record.sanctions} />
      <NextConvocationCard convocations={record.convocations} />
      <TigProgressCard tig={record.tig} />
      <OpenAlertsCard alerts={record.alerts} />
    </Stack>
  );
}
