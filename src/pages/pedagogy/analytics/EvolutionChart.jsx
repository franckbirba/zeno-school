import React, { useState } from 'react';
import { LineChart, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { Text, Heading, Caption, Small, Strong, Label, Stack, Flex, Inline, Card, Center, Select, Button, DataTable } from '../../../components/ui';

const METRIC_OPTIONS = [
  { value: 'total', label: 'Total Etudiants' },
  { value: 'active', label: 'Inscrits (Actifs)' },
  { value: 'graduated', label: 'Diplomes' },
  { value: 'dismissed', label: 'Abandons' },
  { value: 'female', label: 'Femmes' },
  { value: 'male', label: 'Hommes' },
  { value: 'scholarships', label: 'Total Bourses (FCFA)' },
];

const BAR_COLORS = {
  total: 'bg-primary-500 hover:bg-primary-600',
  active: 'bg-emerald-500 hover:bg-emerald-600',
  graduated: 'bg-violet-500 hover:bg-violet-600',
  dismissed: 'bg-red-500 hover:bg-red-600',
  female: 'bg-pink-500 hover:bg-pink-600',
  male: 'bg-blue-500 hover:bg-blue-600',
  scholarships: 'bg-green-500 hover:bg-green-600',
};

const METRIC_LABELS = {
  total: 'Total',
  active: 'Actifs',
  graduated: 'Diplomes',
  dismissed: 'Abandons',
  female: 'Femmes',
  male: 'Hommes',
  scholarships: 'Bourses',
};

function getMetricValue(d, metric) {
  switch (metric) {
    case 'total': return d.totalStudents;
    case 'active': return d.active;
    case 'graduated': return d.graduated;
    case 'dismissed': return d.dismissed;
    case 'female': return d.female;
    case 'male': return d.male;
    case 'scholarships': return d.totalScholarshipAmount;
    default: return d.totalStudents;
  }
}

export default function EvolutionChart({ evolutionData, chartMetric, setChartMetric, onExport }) {
  const [showEvolutionTable, setShowEvolutionTable] = useState(false);

  return (
    <Card>
      <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
        <Inline gap={2}>
          <LineChart className="text-primary-600" size={14} strokeWidth={1.5} />
          <Heading level={4}>Evolution par Annee Academique</Heading>
        </Inline>
        <Inline gap={3}>
          <Label>Metrique:</Label>
          <Select
            value={chartMetric}
            onChange={(val) => setChartMetric(val)}
            options={METRIC_OPTIONS}
          />
        </Inline>
      </Flex>
      <Stack gap={4} className="p-5">
        {evolutionData.length > 0 ? (
          <Stack gap={6}>
            <BarChart data={evolutionData} metric={chartMetric} />

            <Flex justify="between" className="pt-6">
              <Button
                variant="ghost"
                size="sm"
                icon={showEvolutionTable ? ChevronUp : ChevronDown}
                onClick={() => setShowEvolutionTable(!showEvolutionTable)}
              >
                {showEvolutionTable ? 'Masquer' : 'Afficher'} les donnees
              </Button>
              <Button variant="ghost" size="sm" icon={Download} onClick={onExport}>
                Exporter CSV
              </Button>
            </Flex>

            {showEvolutionTable && (
              <DataTable
                columns={[
                  { key: 'year', label: 'Annee', sortable: true },
                  { key: 'totalStudents', label: 'Total', align: 'right', sortable: true, render: (val) => <Strong>{val}</Strong> },
                  { key: 'growthRate', label: 'Croissance', align: 'right', sortable: true, render: (val) => (
                    val !== 0 ? (
                      <Text variant="value" className={val > 0 ? 'text-emerald-600' : 'text-red-600'}>
                        {val > 0 ? '+' : ''}{val}%
                      </Text>
                    ) : <Caption>-</Caption>
                  )},
                  { key: 'active', label: 'Actifs', align: 'right', sortable: true, render: (val) => <Text variant="value" className="text-emerald-600">{val}</Text> },
                  { key: 'graduated', label: 'Diplomes', align: 'right', sortable: true, render: (val) => <Text variant="value" className="text-violet-600">{val}</Text> },
                  { key: 'dismissed', label: 'Abandons', align: 'right', sortable: true, render: (val) => <Text variant="value" className="text-red-600">{val}</Text> },
                  { key: 'female', label: 'Femmes', align: 'right', sortable: true, render: (val) => <Text variant="value" className="text-pink-600">{val}</Text> },
                  { key: 'male', label: 'Hommes', align: 'right', sortable: true, render: (val) => <Text variant="value" className="text-blue-600">{val}</Text> },
                  { key: 'totalScholarshipAmount', label: 'Bourses (M)', align: 'right', sortable: true, render: (val) => (
                    <Text variant="value" className="text-green-600">{(val / 1000000).toFixed(2)}</Text>
                  )},
                ]}
                data={evolutionData}
                pageSize={50}
                emptyMessage="Aucune donnee d'evolution disponible"
                className="mt-4"
              />
            )}
          </Stack>
        ) : (
          <Center className="py-12">
            <Caption>Aucune donnee d'evolution disponible</Caption>
          </Center>
        )}
      </Stack>
    </Card>
  );
}

function BarChart({ data, metric }) {
  const isScholarship = metric === 'scholarships';
  const values = data.map(d => getMetricValue(d, metric));
  const maxValue = Math.max(...values);
  const yMax = isScholarship
    ? Math.ceil(maxValue / 1000000) * 1000000 || 1000000
    : Math.ceil(maxValue / 100) * 100 || 100;
  const barColor = BAR_COLORS[metric];
  const metricLabel = METRIC_LABELS[metric];

  return (
    <div className="relative h-80">
      {/* Y-axis labels */}
      <Stack gap={0} className="absolute left-0 top-0 bottom-12 w-16" justify="between">
        <Caption>{isScholarship ? `${(yMax / 1000000).toFixed(0)}M` : yMax}</Caption>
        <Caption>{isScholarship ? `${(yMax * 0.75 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.75)}</Caption>
        <Caption>{isScholarship ? `${(yMax * 0.5 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.5)}</Caption>
        <Caption>{isScholarship ? `${(yMax * 0.25 / 1000000).toFixed(1)}M` : Math.round(yMax * 0.25)}</Caption>
        <Caption>0</Caption>
      </Stack>

      {/* Chart area */}
      <div className="absolute left-20 right-0 top-0 bottom-12">
        {/* Horizontal grid lines */}
        <div className="absolute inset-0">
          {[0, 25, 50, 75, 100].map(percent => (
            <div
              key={percent}
              className="absolute w-full bg-gray-200 h-px"
              style={{ bottom: `${percent}%` }}
            />
          ))}
        </div>

        {/* Bars */}
        <div className="absolute inset-0 px-4 flex items-end justify-around gap-2">
          {data.map((d, i) => {
            const value = values[i];
            const barHeight = (value / yMax) * 100;
            const barWidthPercent = Math.max(40 / data.length, 2);

            let metricGrowthRate = 0;
            if (i > 0) {
              const prevValue = values[i - 1];
              if (prevValue > 0) {
                metricGrowthRate = Math.round(((value - prevValue) / prevValue) * 100);
              }
            }

            return (
              <div
                key={d.year}
                className="relative flex flex-col items-center justify-end"
                style={{ width: `${barWidthPercent}%`, height: '100%' }}
              >
                {metricGrowthRate !== 0 && i > 0 && (
                  <div
                    className="absolute -left-8 whitespace-nowrap"
                    style={{ bottom: `${barHeight / 2}%`, transform: 'translateY(50%)' }}
                  >
                    <Strong className={metricGrowthRate > 0 ? 'text-emerald-600' : 'text-red-600'}>
                      {metricGrowthRate > 0 ? '+' : ''}{metricGrowthRate}%
                    </Strong>
                  </div>
                )}

                <div
                  className="absolute left-1/2 -translate-x-1/2"
                  style={{ bottom: `calc(${barHeight}% + 4px)` }}
                >
                  <Strong className="text-gray-700 whitespace-nowrap">
                    {isScholarship ? `${(value / 1000000).toFixed(1)}M` : value}
                  </Strong>
                </div>

                <div
                  className={`w-full ${barColor} transition-all cursor-pointer rounded-t-lg`}
                  style={{ height: `${barHeight}%`, minHeight: value > 0 ? '4px' : '0' }}
                  title={`${d.year}: ${isScholarship ? `${(value / 1000000).toFixed(2)}M FCFA` : value} ${metricLabel.toLowerCase()}`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* X-axis labels */}
      <Flex justify="around" align="start" className="absolute left-20 right-0 bottom-0 h-12 pt-2">
        {data.map((d) => (
          <Small key={d.year} className="text-center" style={{ width: `${Math.max(40 / data.length, 2)}%` }}>
            {d.year}
          </Small>
        ))}
      </Flex>
    </div>
  );
}
