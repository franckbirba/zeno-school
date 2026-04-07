import { useState, useEffect, useCallback } from 'react';
import {
  AlertTriangle,
  Shield,
  TrendingUp,
  TrendingDown,
  Minus,
  Users,
  Phone,
  Mail,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import {
  Page,
  PageHeader,
  Card,
  CardContent,
  Stack,
  Flex,
  Badge,
  Button,
  IconButton,
  Text,
  Muted,
  EmptyState,
  EntityLink,
  SearchableSelect,
  Toast,
  useToast,
  StatsGrid,
  StatCard,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  Title,
  LoadingState,
} from '../../components/ui';
import { useApiStore } from '../../store/apiStore';
import { useAuthStore } from '../../store/authStore';
import { apiUrl } from '../../config/api';
import { useURLFilter } from '../../hooks';

const LEVEL_CONFIG = {
  low: { label: 'Vert', color: 'green', icon: Shield },
  medium: { label: 'Orange', color: 'orange', icon: AlertTriangle },
  high: { label: 'Rouge', color: 'red', icon: AlertTriangle },
  critical: { label: 'Critique', color: 'red', icon: AlertTriangle },
};

const TREND_ICONS = {
  improving: TrendingDown,
  stable: Minus,
  worsening: TrendingUp,
};

const TREND_LABELS = {
  improving: 'En hausse',
  stable: 'Stable',
  worsening: 'En baisse',
};

const STATUS_LABELS = {
  new: 'Nouveau',
  acknowledged: 'Prise en charge',
  intervention_planned: 'Intervention planifiée',
  resolved: 'Résolu',
  monitoring: 'Sous surveillance',
};

const FACTOR_LABELS = {
  attendance: 'Absences',
  grades: 'Notes',
  payment: 'Paiement',
  engagement: 'Engagement',
  disciplinary: 'Discipline',
  statusInstability: 'Instabilite',
};

function getTopFactor(breakdown) {
  if (!breakdown) return '—';
  let top = { key: '—', val: 0 };
  for (const [key, data] of Object.entries(breakdown)) {
    const weighted = data?.weighted || 0;
    if (weighted > top.val) top = { key, val: weighted };
  }
  return FACTOR_LABELS[top.key] || top.key;
}

export default function DropoutDashboard() {
  const { promotions, fetchPromotions } = useApiStore();
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({ low: 0, medium: 0, high: 0, critical: 0 });
  const [loading, setLoading] = useState(true);
  const [promotionFilter, setPromotionFilter] = useURLFilter('promotion');
  const [levelFilter, setLevelFilter] = useURLFilter('level');
  const { toast, showToast } = useToast();

  useEffect(() => {
    if (!promotions.length) fetchPromotions().catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ isLatest: 'true' });
      if (promotionFilter) params.set('promotionId', promotionFilter);
      if (levelFilter) params.set('level', levelFilter);

      const res = await fetch(`${apiUrl('dropout-alerts')}?${params}`, {
        headers: useAuthStore.getState().getAuthHeader(),
      });
      const data = await res.json();
      setAlerts(data.data || []);
      setStats(data.stats || { low: 0, medium: 0, high: 0, critical: 0 });
    } catch {
      showToast('Erreur chargement alertes', 'error');
    } finally {
      setLoading(false);
    }
  }, [promotionFilter, levelFilter, showToast]);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);

  const handleComputeBatch = async () => {
    if (!promotionFilter) {
      showToast('Selectionnez une promotion', 'error');
      return;
    }
    try {
      const res = await fetch(apiUrl('dropout-alerts/compute-batch'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...useAuthStore.getState().getAuthHeader() },
        body: JSON.stringify({ promotionId: promotionFilter }),
      });
      const data = await res.json();
      showToast(`Scoring termine : ${data.processed} etudiants, ${data.critical} critiques`, 'success');
      fetchAlerts();
    } catch {
      showToast('Erreur scoring', 'error');
    }
  };

  const promotionOptions = promotions.map(p => ({ value: p._id, label: p.name }));
  const atRisk = alerts.filter(a => a.level !== 'low');

  return (
    <Page>
      <PageHeader
        icon={AlertTriangle}
        title="Scoring Decrochage"
        subtitle="Suivi des etudiants a risque — Vue coach"
        actions={
          <Flex gap="sm">
            <Button icon={RefreshCw} variant="secondary" onClick={fetchAlerts}>Actualiser</Button>
            <Button icon={AlertTriangle} variant="primary" onClick={handleComputeBatch} disabled={!promotionFilter}>Lancer scoring</Button>
          </Flex>
        }
      />

      {/* Filters — URL-synced */}
      <Flex gap="sm" className="mb-4">
        <Stack gap={0} className="w-64">
          <SearchableSelect
            value={promotionFilter}
            onChange={setPromotionFilter}
            options={promotionOptions}
            placeholder="Filtrer par promotion..."
            isClearable
          />
        </Stack>
        <Stack gap={0} className="w-48">
          <SearchableSelect
            value={levelFilter}
            onChange={setLevelFilter}
            options={[
              { value: 'medium', label: 'Orange' },
              { value: 'high', label: 'Rouge' },
              { value: 'critical', label: 'Critique' },
            ]}
            placeholder="Niveau..."
            isClearable
          />
        </Stack>
      </Flex>

      {/* Stats — using library StatCard */}
      <StatsGrid columns={4} className="mb-6">
        <StatCard label="Vert" value={stats.low} color="emerald" icon={Shield} subValue="Score 0-30" />
        <StatCard label="Orange" value={stats.medium} color="amber" icon={AlertTriangle} subValue="Score 31-60" />
        <StatCard label="Rouge" value={stats.high} color="red" icon={AlertTriangle} subValue="Score 61-80" />
        <StatCard label="Critique" value={stats.critical} color="rose" icon={AlertTriangle} subValue="Score 81-100" />
      </StatsGrid>

      {/* At-risk table — using Table components */}
      <Card>
        <CardContent>
          <Title size="sm" className="mb-3">
            Etudiants a risque ({atRisk.length})
          </Title>

          {loading ? (
            <LoadingState message="Chargement des alertes..." />
          ) : atRisk.length === 0 ? (
            <EmptyState icon={Users} title="Aucun etudiant a risque" description="Tous les scores sont dans le vert." />
          ) : (
            <div className="overflow-x-auto -mx-2">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Étudiant</TableHeader>
                  <TableHeader>Score</TableHeader>
                  <TableHeader>Niveau</TableHeader>
                  <TableHeader>Tendance</TableHeader>
                  <TableHeader>Facteur principal</TableHeader>
                  <TableHeader>Statut</TableHeader>
                  <TableHeader>Actions</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {atRisk.map(alert => {
                  const level = LEVEL_CONFIG[alert.level] || LEVEL_CONFIG.medium;
                  const TrendIcon = TREND_ICONS[alert.trend] || Minus;
                  const student = alert.studentId;

                  return (
                    <TableRow key={alert._id} className="hover:bg-[var(--bg-surface)] even:bg-[var(--bg-base)]/40 transition-colors">
                      <TableCell>
                        {student ? (
                          <Stack gap={0}>
                            <EntityLink entityType="student" entityId={student._id}>
                              {student.firstName} {student.lastName}
                            </EntityLink>
                            {student.promoName && <Muted className="text-xs">{student.promoName}</Muted>}
                          </Stack>
                        ) : (
                          <Text>—</Text>
                        )}
                      </TableCell>
                      <TableCell>
                        <Text className={`font-mono font-bold text-${level.color}-600`}>
                          {alert.score}/100
                        </Text>
                      </TableCell>
                      <TableCell>
                        <Badge color={level.color}>{level.label}</Badge>
                      </TableCell>
                      <TableCell>
                        <Flex align="center" gap="xs">
                          <TrendIcon size={18} className={
                            alert.trend === 'worsening' ? 'text-red-500'
                            : alert.trend === 'improving' ? 'text-green-500'
                            : 'text-gray-400'
                          } />
                          <Muted className="text-xs">{TREND_LABELS[alert.trend] || alert.trend}</Muted>
                        </Flex>
                      </TableCell>
                      <TableCell>
                        <Text className="text-xs">{getTopFactor(alert.breakdown)}</Text>
                      </TableCell>
                      <TableCell>
                        <Badge color={alert.status === 'new' ? 'red' : alert.status === 'acknowledged' ? 'amber' : 'gray'} size="sm">
                          {STATUS_LABELS[alert.status] || alert.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Flex gap="xs">
                          <IconButton icon={Phone} variant="ghost" size="sm" title="Appeler" />
                          <IconButton icon={Mail} variant="ghost" size="sm" title="Email" />
                          <IconButton icon={MessageSquare} variant="ghost" size="sm" title="Message" />
                        </Flex>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Toast {...toast} />
    </Page>
  );
}
