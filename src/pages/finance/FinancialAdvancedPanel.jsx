import React from 'react';
import { Users, CheckCircle, Clock, AlertTriangle, TrendingUp, Calendar, PieChart, BarChart3, CreditCard } from 'lucide-react';
import { StatCard, Card, Stack, Flex, Inline, Grid, Button, Badge, Heading, Small, Text } from '../../components/ui';
import { PAYMENT_METHOD_CONFIG } from '../../config/finance.constants';
import { formatShortCurrency } from './useFinancialData';

export default function FinancialAdvancedPanel({
  enrichedStudents, globalStats, distributionStats, filteredStats,
  paymentMethodStats, currentAcademicYear, promotions, cursus,
  selectedPromotion, selectedProgram, selectedStatus, selectedMethod,
  applyQuickFilter, clearAllFilters, hasActiveFilters,
}) {
  return (
    <>
      {/* Stats Cards */}
      <Card className="mb-6">
        <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
          <Heading level={4}>Statistiques rapides</Heading>
          <Small muted>Cliquez sur une carte pour filtrer</Small>
        </Stack>
        <Grid columns={6} gap={4} className="p-5">
          <Button
            variant="ghost"
            onClick={clearAllFilters}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 h-auto ${
              !hasActiveFilters ? 'ring-1 ring-primary-500' : ''
            }`}
          >
            <StatCard icon={Users} label="Total" value={enrichedStudents.length} subValue="etudiants" color="blue" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'paid')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 h-auto ${
              selectedStatus === 'paid' ? 'ring-1 ring-emerald-500' : ''
            }`}
          >
            <StatCard icon={CheckCircle} label="Soldes" value={globalStats.statusCounts.paid} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.paid / enrichedStudents.length) * 100) : 0}%`} color="green" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'partial')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 h-auto ${
              selectedStatus === 'partial' ? 'ring-1 ring-amber-500' : ''
            }`}
          >
            <StatCard icon={Clock} label="Partiels" value={globalStats.statusCounts.partial} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.partial / enrichedStudents.length) * 100) : 0}%`} color="orange" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'late')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 h-auto ${
              selectedStatus === 'late' ? 'ring-1 ring-red-500' : ''
            }`}
          >
            <StatCard icon={AlertTriangle} label="En retard" value={globalStats.statusCounts.late} subValue={`${enrichedStudents.length > 0 ? Math.round((distributionStats.byStatus.late / enrichedStudents.length) * 100) : 0}%`} color="red" />
          </Button>

          <Card className="p-3">
            <StatCard icon={TrendingUp} label="Taux collecte" value={`${globalStats.programCollectionRate.toFixed(0)}%`} subValue="du programme" color="purple" />
          </Card>

          <Card className="p-3">
            <StatCard icon={Calendar} label={`Taux ${currentAcademicYear.label}`} value={`${globalStats.currentYearCollectionRate.toFixed(0)}%`} subValue="annee en cours" color="blue" />
          </Card>
        </Grid>
      </Card>

      {/* Distribution Charts */}
      <Grid columns={4} gap={4} className="mb-6">
        {/* By Promotion */}
        <DistributionCard
          icon={Users}
          iconColor="text-primary-600"
          title="Par Promotion"
          data={distributionStats.byPromotion}
          filteredData={filteredStats.byPromotion}
          barColor="bg-primary-500"
          ringColor="ring-primary-500"
          maxItems={8}
          selectedValue={selectedPromotion}
          isSelected={(key) => {
            const promoObj = promotions.find(p => p.name === key);
            return selectedPromotion === String(promoObj?._id || promoObj?.id);
          }}
          onSelect={(key) => applyQuickFilter('promotion', key)}
          scrollable
        />

        {/* By Program */}
        <DistributionCard
          icon={BarChart3}
          iconColor="text-violet-600"
          title="Par Programme"
          data={distributionStats.byProgram}
          filteredData={filteredStats.byProgram}
          barColor="bg-violet-500"
          ringColor="ring-violet-500"
          isSelected={(key) => {
            const progObj = cursus.find(c => c.name === key);
            return selectedProgram === String(progObj?._id || progObj?.id);
          }}
          onSelect={(key) => applyQuickFilter('program', key)}
        />

        {/* By Status */}
        <Card>
          <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
            <PieChart className="text-emerald-600" size={14} />
            <Heading level={4}>Par Statut</Heading>
          </Inline>
          <Stack gap={2} className="p-4">
            {[
              { key: 'paid', label: 'Solde', color: 'bg-emerald-500' },
              { key: 'partial', label: 'Partiel', color: 'bg-amber-500' },
              { key: 'late', label: 'En retard', color: 'bg-red-500' },
            ].map(({ key, label, color }) => {
              const filteredCount = filteredStats.byStatus[key] || 0;
              const totalCount = distributionStats.byStatus[key] || 0;
              const isActive = selectedStatus === key;
              return (
                <Button
                  key={key}
                  variant="ghost"
                  onClick={() => applyQuickFilter('status', key)}
                  className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 h-auto ${
                    isActive ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                  }`}
                >
                  <Inline gap={2}>
                    <div className={`w-3 h-3 rounded-full ${color}`} />
                    <Small>{label}</Small>
                  </Inline>
                  <Inline gap={2}>
                    <div className="w-16 bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`${color} h-1.5 rounded-full`}
                        style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                      />
                    </div>
                    <Text variant="value" className="w-6 text-right">{filteredCount}</Text>
                  </Inline>
                </Button>
              );
            })}
          </Stack>
        </Card>

        {/* By Payment Method */}
        <Card>
          <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
            <CreditCard className="text-blue-600" size={14} />
            <Heading level={4}>Par Mode</Heading>
          </Inline>
          <Stack gap={2} className="p-4">
            {paymentMethodStats.map(({ method, count, amount }) => {
              const config = PAYMENT_METHOD_CONFIG[method] || PAYMENT_METHOD_CONFIG.other;
              const Icon = config.icon;
              const isActive = selectedMethod === method;
              return (
                <Button
                  key={method}
                  variant="ghost"
                  onClick={() => applyQuickFilter('method', method)}
                  className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 h-auto ${
                    isActive ? 'bg-gray-50 ring-1 ring-blue-500' : ''
                  }`}
                >
                  <Inline gap={2}>
                    <Icon size={14} className="text-gray-500" />
                    <Small>{config.label}</Small>
                  </Inline>
                  <Inline gap={2}>
                    <Badge variant="default">{count}</Badge>
                    <Text variant="value" className="w-12 text-right">{formatShortCurrency(amount)}</Text>
                  </Inline>
                </Button>
              );
            })}
          </Stack>
        </Card>
      </Grid>
    </>
  );
}

function DistributionCard({ icon: Icon, iconColor, title, data, filteredData, barColor, ringColor, maxItems, isSelected, onSelect, scrollable }) {
  const keys = Object.keys(data)
    .sort((a, b) => (data[b] || 0) - (data[a] || 0))
    .slice(0, maxItems || Infinity);

  return (
    <Card>
      <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
        <Icon className={iconColor} size={14} />
        <Heading level={4}>{title}</Heading>
      </Inline>
      <Stack gap={2} className={`p-4 ${scrollable ? 'max-h-64 overflow-y-auto' : ''}`}>
        {keys.map((key) => {
          const filteredCount = filteredData[key] || 0;
          const totalCount = data[key] || 0;
          const active = isSelected(key);
          return (
            <Button
              key={key}
              variant="ghost"
              onClick={() => onSelect(key)}
              className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 h-auto ${
                active ? `bg-gray-50 ring-1 ${ringColor}` : ''
              }`}
            >
              <Small className="flex-1 text-left truncate">{key}</Small>
              <Inline gap={2}>
                <div className="w-16 bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`${barColor} h-1.5 rounded-full`}
                    style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                  />
                </div>
                <Text variant="value" className="w-6 text-right">{filteredCount}</Text>
              </Inline>
            </Button>
          );
        })}
      </Stack>
    </Card>
  );
}
