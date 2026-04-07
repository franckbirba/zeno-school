import React, { useEffect, useMemo } from 'react';
import { Users, GraduationCap, UserMinus, TrendingUp, AlertTriangle, BookOpen, Award } from 'lucide-react';
import {
  Stack, Flex, Inline, Grid, Card, CardContent,
  Heading, Text, Caption, Small, Strong, Muted,
  Badge, StatCard, StatsGrid, ProgressBar,
  Select, Label, EmptyState,
} from '../../../components/ui';
import { useURLState } from '../../../hooks';
import { useApiStore } from '../../../store/apiStore';

/**
 * PromotionComparison — Side-by-side comparison of 2-3 promotions.
 * All selections are URL-synced so the view is shareable/bookmarkable.
 */
export default function PromotionComparison() {
  const { promotions, students, fetchPromotions, fetchStudents } = useApiStore();

  // URL-synced promotion selections (up to 3)
  const [promo1, setPromo1] = useURLState('cmp1', '');
  const [promo2, setPromo2] = useURLState('cmp2', '');
  const [promo3, setPromo3] = useURLState('cmp3', '');

  useEffect(() => {
    if (promotions.length === 0) fetchPromotions();
    if (students.length === 0) fetchStudents();
  }, [promotions.length, students.length, fetchPromotions, fetchStudents]);

  // Build options list for Select
  const promotionOptions = useMemo(() => [
    { value: '', label: 'Selectionner...' },
    ...promotions.map(p => ({
      value: String(p._id || p.id),
      label: p.name || `Promotion ${p.year || p._id || p.id}`,
    })),
  ], [promotions]);

  // Get selected promotion IDs (filter empty)
  const selectedIds = useMemo(
    () => [promo1, promo2, promo3].filter(Boolean),
    [promo1, promo2, promo3],
  );

  // Compute stats per selected promotion
  const comparisonData = useMemo(() => {
    if (selectedIds.length === 0) return [];

    return selectedIds.map(promoId => {
      const promotion = promotions.find(p => String(p._id || p.id) === promoId);
      if (!promotion) return null;

      const promoStudents = students.filter(
        s => String(s.promotionId) === promoId,
      );

      const total = promoStudents.length;
      const active = promoStudents.filter(s => s.status === 'active').length;
      const graduated = promoStudents.filter(s => s.status === 'graduated').length;
      const dismissed = promoStudents.filter(s => s.status === 'dismissed').length;
      const warning = promoStudents.filter(s => s.status === 'warning').length;
      const suspended = promoStudents.filter(s => s.status === 'suspended').length;

      const avgCredits = total > 0
        ? Math.round(promoStudents.reduce((sum, s) => sum + (s.credits || 0), 0) / total)
        : 0;
      const totalCredits = promotion.totalCredits || 60;
      const completionRate = totalCredits > 0
        ? Math.round((avgCredits / totalCredits) * 100)
        : 0;

      const attendanceSum = promoStudents.reduce((sum, s) => sum + (s.attendanceRate || 0), 0);
      const avgAttendance = total > 0 ? Math.round(attendanceSum / total) : 0;

      const atRisk = warning + suspended + dismissed;
      const atRiskRate = total > 0 ? Math.round((atRisk / total) * 100) : 0;

      const completedStudents = graduated + dismissed;
      const successRate = completedStudents > 0 ? Math.round((graduated / completedStudents) * 100) : 0;

      const retentionRate = total > 0 ? Math.round((active / total) * 100) : 0;

      const scholarshipStudents = promoStudents.filter(s => s.scholarship?.hasScholarship);
      const scholarshipCount = scholarshipStudents.length;
      const scholarshipRate = total > 0 ? Math.round((scholarshipCount / total) * 100) : 0;

      const genderM = promoStudents.filter(s => s.gender === 'M').length;
      const genderF = promoStudents.filter(s => s.gender === 'F').length;
      const femaleRate = total > 0 ? Math.round((genderF / total) * 100) : 0;

      return {
        id: promoId,
        name: promotion.name || `Promotion ${promotion.year || promoId}`,
        year: promotion.year,
        total,
        active,
        graduated,
        dismissed,
        warning,
        suspended,
        avgCredits,
        totalCredits,
        completionRate,
        avgAttendance,
        atRisk,
        atRiskRate,
        successRate,
        retentionRate,
        scholarshipCount,
        scholarshipRate,
        genderM,
        genderF,
        femaleRate,
      };
    }).filter(Boolean);
  }, [selectedIds, promotions, students]);

  // Color palette for each comparison slot
  const COLORS = ['primary', 'purple', 'blue'];
  const BG_COLORS = ['bg-primary-50', 'bg-violet-50', 'bg-blue-50'];
  const TEXT_COLORS = ['text-primary-600', 'text-violet-600', 'text-blue-600'];
  const BAR_COLORS = ['primary', 'purple', 'blue'];

  return (
    <Stack gap={6} className="mt-4">
      {/* Promotion Selectors */}
      <Card>
        <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
          <Heading level={4}>Selectionner les promotions a comparer</Heading>
          <Caption>Choisissez 2 ou 3 promotions pour une analyse comparative</Caption>
        </Stack>
        <Flex wrap gap={4} align="end" className="p-5">
          <Stack gap={1}>
            <Label>Promotion 1</Label>
            <Select
              value={promo1}
              onChange={setPromo1}
              options={promotionOptions}
            />
          </Stack>
          <Stack gap={1}>
            <Label>Promotion 2</Label>
            <Select
              value={promo2}
              onChange={setPromo2}
              options={promotionOptions}
            />
          </Stack>
          <Stack gap={1}>
            <Label>Promotion 3 (optionnel)</Label>
            <Select
              value={promo3}
              onChange={setPromo3}
              options={promotionOptions}
            />
          </Stack>
        </Flex>
      </Card>

      {/* Empty state when no promotions selected */}
      {comparisonData.length < 2 && (
        <EmptyState
          icon={GraduationCap}
          title="Selectionnez au moins 2 promotions"
          description="Choisissez des promotions dans les menus ci-dessus pour voir la comparaison."
        />
      )}

      {/* Comparison content */}
      {comparisonData.length >= 2 && (
        <Stack gap={6}>
          {/* Legend */}
          <Inline gap={4}>
            {comparisonData.map((data, i) => (
              <Badge key={data.id} variant={BAR_COLORS[i]}>
                {data.name} ({data.total} etudiants)
              </Badge>
            ))}
          </Inline>

          {/* Key Metrics Comparison */}
          <Card>
            <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Indicateurs cles</Heading>
            </Stack>
            <Grid columns={comparisonData.length} gap={0} className="divide-x divide-gray-100">
              {comparisonData.map((data, i) => (
                <Stack key={data.id} gap={4} className="p-5">
                  <Inline gap={2}>
                    <Badge variant={BAR_COLORS[i]}>{data.name}</Badge>
                  </Inline>
                  <StatsGrid columns={2}>
                    <StatCard icon={Users} label="Total" value={data.total} color={COLORS[i]} />
                    <StatCard icon={TrendingUp} label="Actifs" value={data.active} color="green" />
                    <StatCard icon={GraduationCap} label="Diplômés" value={data.graduated} color="purple" />
                    <StatCard icon={UserMinus} label="Abandons" value={data.dismissed} color="red" />
                  </StatsGrid>
                </Stack>
              ))}
            </Grid>
          </Card>

          {/* Performance Metrics */}
          <Card>
            <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Performance</Heading>
            </Stack>
            <CardContent>
              <Stack gap={5}>
                {/* Success Rate */}
                <MetricRow
                  label="Taux de reussite"
                  items={comparisonData.map((d, i) => ({
                    value: d.successRate,
                    suffix: '%',
                    color: BAR_COLORS[i],
                    name: d.name,
                  }))}
                />

                {/* Retention Rate */}
                <MetricRow
                  label="Taux de retention"
                  items={comparisonData.map((d, i) => ({
                    value: d.retentionRate,
                    suffix: '%',
                    color: BAR_COLORS[i],
                    name: d.name,
                  }))}
                />

                {/* Attendance */}
                <MetricRow
                  label="Assiduité moyenne"
                  items={comparisonData.map((d, i) => ({
                    value: d.avgAttendance,
                    suffix: '%',
                    color: BAR_COLORS[i],
                    name: d.name,
                  }))}
                />

                {/* Credits Completion */}
                <MetricRow
                  label="Completion credits"
                  items={comparisonData.map((d, i) => ({
                    value: d.completionRate,
                    suffix: '%',
                    color: BAR_COLORS[i],
                    name: d.name,
                    detail: `${d.avgCredits} / ${d.totalCredits}`,
                  }))}
                />

                {/* At-Risk */}
                <MetricRow
                  label="Étudiants à risque"
                  items={comparisonData.map((d, i) => ({
                    value: d.atRiskRate,
                    suffix: '%',
                    color: BAR_COLORS[i],
                    name: d.name,
                    detail: `${d.atRisk} étudiants`,
                    invert: true,
                  }))}
                />
              </Stack>
            </CardContent>
          </Card>

          {/* Demographics */}
          <Card>
            <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
              <Heading level={4}>Demographie</Heading>
            </Stack>
            <CardContent>
              <Grid columns={comparisonData.length} gap={6}>
                {comparisonData.map((data, i) => (
                  <Stack key={data.id} gap={4}>
                    <Badge variant={BAR_COLORS[i]}>{data.name}</Badge>

                    {/* Gender Distribution */}
                    <Stack gap={2}>
                      <Small>Repartition par genre</Small>
                      <Flex gap={1} className="h-3 rounded-lg overflow-hidden">
                        <Flex
                          className="bg-blue-500 transition-all"
                          style={{ width: `${data.total > 0 ? ((data.genderM / data.total) * 100) : 0}%` }}
                        />
                        <Flex
                          className="bg-pink-500 transition-all"
                          style={{ width: `${data.femaleRate}%` }}
                        />
                      </Flex>
                      <Inline gap={4}>
                        <Inline gap={1}>
                          <Badge className="bg-blue-500/10 text-blue-600">H</Badge>
                          <Small>{data.genderM}</Small>
                        </Inline>
                        <Inline gap={1}>
                          <Badge className="bg-pink-500/10 text-pink-600">F</Badge>
                          <Small>{data.genderF} ({data.femaleRate}%)</Small>
                        </Inline>
                      </Inline>
                    </Stack>

                    {/* Scholarship */}
                    <Stack gap={1}>
                      <Small>Boursiers</Small>
                      <Inline gap={2}>
                        <Strong>{data.scholarshipCount}</Strong>
                        <Caption>({data.scholarshipRate}%)</Caption>
                      </Inline>
                    </Stack>
                  </Stack>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Stack>
      )}
    </Stack>
  );
}

/**
 * MetricRow — One comparison metric with progress bars for each promotion.
 */
function MetricRow({ label, items }) {
  const maxValue = Math.max(...items.map(i => i.value), 1);

  return (
    <Stack gap={2}>
      <Strong>{label}</Strong>
      <Stack gap={2}>
        {items.map((item) => (
          <Flex key={item.name} gap={3} align="center">
            <Small className="w-28 shrink-0">{item.name}</Small>
            <Flex className="flex-1">
              <ProgressBar
                value={item.value}
                max={item.invert ? 100 : Math.max(maxValue, 100)}
                size="sm"
                color={item.invert
                  ? (item.value > 20 ? 'red' : item.value > 10 ? 'orange' : 'green')
                  : item.color
                }
              />
            </Flex>
            <Inline gap={1} className="w-20 justify-end shrink-0">
              <Strong>{item.value}{item.suffix}</Strong>
              {item.detail && <Caption>{item.detail}</Caption>}
            </Inline>
          </Flex>
        ))}
      </Stack>
    </Stack>
  );
}
