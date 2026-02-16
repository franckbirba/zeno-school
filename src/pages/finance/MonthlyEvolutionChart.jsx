import React, { useState } from 'react';
import { PieChart, LineChart, Download, ChevronDown, ChevronUp } from 'lucide-react';
import {
  Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Inline, Grid,
  Button, Badge, Muted, Heading, Small, Strong, Text, Caption, Center,
  CircularProgress, Checkbox, DataTable,
} from '../../components/ui';
import { formatCurrency, formatShortCurrency } from './useFinancialData';

export default function MonthlyEvolutionChart({ globalStats, monthlyTrends, onExport }) {
  const [showProjection, setShowProjection] = useState(true);
  const [showEvolutionTable, setShowEvolutionTable] = useState(false);

  return (
    <Grid columns={3} gap={6} className="mb-6">
      {/* Collection Rate Gauge */}
      <Card>
        <CardHeader>
          <Flex gap={2}>
            <PieChart size={16} className="text-[var(--accent-primary)]" />
            <CardTitle>Taux de recouvrement</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Flex direction="column" align="center" gap={4}>
            <CircularProgress
              value={globalStats.programCollectionRate}
              size={180}
              strokeWidth={14}
              color={globalStats.programCollectionRate >= 80 ? 'success' : globalStats.programCollectionRate >= 60 ? 'warning' : 'danger'}
            />
            <Stack gap={2} className="w-full">
              <Flex justify="between">
                <Muted>Collecte</Muted>
                <Badge variant="success">{formatShortCurrency(globalStats.totalPaid)}</Badge>
              </Flex>
              <Flex justify="between">
                <Muted>Reste</Muted>
                <Badge variant="warning">{formatShortCurrency(Math.max(0, globalStats.totalProgramOutstanding))}</Badge>
              </Flex>
            </Stack>
          </Flex>
        </CardContent>
      </Card>

      {/* Monthly Evolution Chart */}
      <Card className="col-span-2">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
          <Inline gap={2}>
            <LineChart className="text-primary-600" size={14} />
            <Heading level={4}>Evolution mensuelle</Heading>
            <Checkbox
              checked={showProjection}
              onChange={(val) => setShowProjection(val)}
              label="Afficher projection"
              className="ml-4"
            />
          </Inline>
          <Inline gap={3}>
            <Muted className="text-sm">
              {monthlyTrends.reduce((sum, m) => sum + m.count, 0)} paiements | {formatShortCurrency(monthlyTrends.reduce((sum, m) => sum + m.amount, 0))}
            </Muted>
            <Button variant="ghost" size="sm" icon={Download} onClick={onExport}>
              CSV
            </Button>
          </Inline>
        </Flex>
        <Stack gap={4} className="p-5">
          {monthlyTrends.some(m => m.amount > 0 || m.projection > 0) ? (
            <>
              <div className="flex flex-col">
                <div className="flex gap-1 items-end px-2">
                  {monthlyTrends.map((month, i) => {
                    const maxAmount = Math.max(...monthlyTrends.map(m => Math.max(m.amount, showProjection ? m.projection : 0)));
                    const realHeight = maxAmount > 0 ? (month.amount / maxAmount) * 140 : 0;
                    const projHeight = showProjection && maxAmount > 0 ? (month.projection / maxAmount) * 140 : 0;
                    return (
                      <div key={i} className="flex-1 flex flex-col items-center min-w-0">
                        <Text className="text-[10px] text-gray-500 mb-1 truncate w-full text-center">
                          {month.amount > 0 ? formatShortCurrency(month.amount) : '\u00A0'}
                        </Text>
                        <div className="w-full flex gap-0.5 items-end justify-center h-[140px]">
                          {showProjection && projHeight > 0 && (
                            <div
                              className="flex-1 max-w-6 bg-violet-300 rounded-t-sm transition-all opacity-60 cursor-help"
                              style={{ height: `${Math.max(projHeight, 4)}px` }}
                              title={`Projection: ${formatCurrency(month.projection)}`}
                            />
                          )}
                          <div
                            className={`flex-1 max-w-6 rounded-t-md transition-all cursor-help ${
                              realHeight > 0 ? 'bg-primary-600 hover:bg-primary-500' : 'bg-gray-100'
                            }`}
                            style={{ height: `${Math.max(realHeight, 4)}px` }}
                            title={realHeight > 0 ? `Reel: ${formatCurrency(month.amount)} (${month.count} paiements)` : 'Aucun paiement'}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-1 mt-2 px-2 border-t border-gray-100 pt-2">
                  {monthlyTrends.map((month, i) => (
                    <div key={i} className="flex-1 text-center min-w-0">
                      <Text className="text-[10px] text-gray-500 truncate block">{month.label}</Text>
                    </div>
                  ))}
                </div>
              </div>

              <Flex justify="center" gap={6}>
                <Inline gap={2}>
                  <div className="w-3 h-3 bg-[var(--accent-primary)] rounded" />
                  <Small>Paiements recus</Small>
                </Inline>
                {showProjection && (
                  <Inline gap={2}>
                    <div className="w-3 h-3 bg-violet-300 rounded opacity-60" />
                    <Small>Echeances planifiees</Small>
                  </Inline>
                )}
              </Flex>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowEvolutionTable(!showEvolutionTable)}
              >
                {showEvolutionTable ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                {showEvolutionTable ? 'Masquer' : 'Afficher'} les donnees
              </Button>

              {showEvolutionTable && (
                <DataTable
                  columns={[
                    { key: 'label', label: 'Mois', render: (val) => <Text variant="value">{val}</Text> },
                    ...(showProjection ? [{
                      key: 'projection',
                      label: 'Projection',
                      align: 'right',
                      render: (val) => <Text className="text-violet-600">{formatShortCurrency(val)}</Text>
                    }] : []),
                    {
                      key: 'amount',
                      label: 'Reel',
                      align: 'right',
                      render: (val) => <Strong className="text-emerald-600">{formatShortCurrency(val)}</Strong>
                    },
                    {
                      key: 'count',
                      label: 'Paiements',
                      align: 'right',
                      render: (val) => <Text variant="value">{val}</Text>
                    },
                  ]}
                  data={monthlyTrends}
                  pageSize={12}
                  emptyMessage="Aucune donnee mensuelle"
                  hoverable
                />
              )}
            </>
          ) : (
            <Center className="py-12">
              <Caption>Aucun paiement sur les 12 derniers mois</Caption>
            </Center>
          )}
        </Stack>
      </Card>
    </Grid>
  );
}
