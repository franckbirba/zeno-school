import React, { useState } from 'react';
import { Users, GraduationCap, UserMinus, TrendingDown, TrendingUp, MapPin, BookOpen, User, Calendar, RotateCcw, XCircle, ChevronDown, ChevronUp, Award, DollarSign, BarChart3 } from 'lucide-react';
import { StatCard, Text, Heading, Caption, Small, Strong, Label, Stack, Flex, Inline, Grid, Card, IconButton, Button } from '../../../components/ui';

export default function AnalyticsAdvancedPanel({ stats, distributionStats, applyQuickFilter, selectedStatus, selectedGender, selectedProgram, selectedSection, selectedCity, selectedCertified, selectedRepeating, selectedFailure, selectedScholarship, setSelectedStatus, setSelectedGender, setCurrentPage }) {
  const [showScholarshipDetails, setShowScholarshipDetails] = useState(false);

  return (
    <>
      {/* Stats Cards */}
      <Card>
        <Stack gap={0} className="px-5 py-4 border-b border-gray-100">
          <Heading level={4}>Statistiques rapides</Heading>
        </Stack>
        <Grid columns={6} gap={4} className="p-5">
          {/* Row 1: Status filters */}
          <Button
            variant="ghost"
            onClick={() => { setSelectedStatus('all'); setSelectedGender('all'); setCurrentPage(1); }}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedStatus === 'all' && selectedGender === 'all' ? 'ring-1 ring-primary-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={Users} label="Total" value={stats.total} subValue={`${stats.uniqueStudents} uniques`} color="blue" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'active')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedStatus === 'active' ? 'ring-1 ring-emerald-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={Users} label="Inscrits" value={stats.byStatus.active} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.active / stats.total) * 100) : 0}%`} color="green" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'graduated')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedStatus === 'graduated' ? 'ring-1 ring-violet-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={GraduationCap} label="Diplomes" value={stats.byStatus.graduated} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.graduated / stats.total) * 100) : 0}%`} color="purple" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'dismissed')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedStatus === 'dismissed' ? 'ring-1 ring-red-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={UserMinus} label="Abandons" value={stats.byStatus.dismissed} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.dismissed / stats.total) * 100) : 0}%`} color="red" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('status', 'inactive')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedStatus === 'inactive' ? 'ring-1 ring-amber-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={TrendingDown} label="Sorties" value={stats.byStatus.inactive} subValue={`${stats.total > 0 ? Math.round((stats.byStatus.inactive / stats.total) * 100) : 0}%`} color="orange" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('certified', 'true')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedCertified === 'true' ? 'ring-1 ring-cyan-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={Award} label="Certifies" value={stats.certifiedCount} subValue={stats.total > 0 ? `${Math.round((stats.certifiedCount / stats.total) * 100)}%` : ''} color="blue" />
          </Button>

          {/* Row 2: Performance metrics */}
          <Card className="p-3" title="Metrique informative">
            <StatCard icon={TrendingUp} label="Reussite" value={`${stats.successRate}%`} subValue={`${stats.byStatus.graduated} diplomes`} color="green" />
          </Card>

          <Card className="p-3" title="Metrique informative">
            <StatCard icon={Users} label="Retention" value={`${stats.retentionRate}%`} subValue={`${stats.byStatus.active} actifs`} color="blue" />
          </Card>

          <Card className="p-3" title="Metrique informative">
            <StatCard icon={Calendar} label="Age moyen" value={`${stats.avgAge} ans`} subValue={`${stats.minAge} - ${stats.maxAge} ans`} color="purple" />
          </Card>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('repeating', 'true')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedRepeating === 'true' ? 'ring-1 ring-amber-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={RotateCcw} label="Redoublants" value={stats.repeatingCount} subValue={stats.total > 0 ? `${Math.round((stats.repeatingCount / stats.total) * 100)}%` : ''} color="orange" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('failure', 'true')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedFailure === 'true' ? 'ring-1 ring-red-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={XCircle} label="Echecs" value={stats.failureCount} subValue={stats.total > 0 ? `${Math.round((stats.failureCount / stats.total) * 100)}%` : ''} color="red" />
          </Button>

          <Button
            variant="ghost"
            onClick={() => applyQuickFilter('scholarship', 'true')}
            className={`text-left transition-all cursor-pointer border border-gray-100 rounded-lg p-3 hover:border-gray-200 ${
              selectedScholarship === 'true' ? 'ring-1 ring-green-500' : ''
            }`}
            title="Cliquer pour filtrer"
          >
            <StatCard icon={DollarSign} label="Boursiers" value={stats.scholarshipCount} subValue={stats.uniqueStudents > 0 ? `${Math.round((stats.scholarshipCount / stats.uniqueStudents) * 100)}%` : ''} color="green" />
          </Button>
        </Grid>
      </Card>

      {/* Distribution Charts */}
      <Grid columns={4} gap={4}>
        <DistributionCard
          icon={BookOpen}
          iconColor="text-primary-600"
          title="Par Programme"
          data={distributionStats.byProgram}
          filteredData={stats.byProgram}
          barColor="bg-primary-500"
          ringColor="ring-primary-500"
          selectedValue={selectedProgram}
          onSelect={(val) => applyQuickFilter('program', val)}
          sortBy="count"
        />
        <DistributionCard
          icon={MapPin}
          iconColor="text-emerald-600"
          title="Par Ville"
          data={distributionStats.byCity}
          filteredData={stats.byCity}
          barColor="bg-emerald-500"
          ringColor="ring-emerald-500"
          selectedValue={selectedCity}
          onSelect={(val) => applyQuickFilter('city', val)}
          sortBy="count"
        />
        <DistributionCard
          icon={BarChart3}
          iconColor="text-violet-600"
          title="Par Section"
          data={distributionStats.bySection}
          filteredData={stats.bySection}
          barColor="bg-violet-500"
          ringColor="ring-violet-500"
          selectedValue={selectedSection}
          onSelect={(val) => applyQuickFilter('section', val)}
          sortBy="alpha"
        />

        {/* By Gender */}
        <Card>
          <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
            <User className="text-pink-600" size={14} strokeWidth={1.5} />
            <Heading level={4}>Par Genre</Heading>
          </Inline>
          <Stack gap={2} className="p-4">
            {[
              { label: 'Hommes', key: 'M', color: 'bg-blue-500' },
              { label: 'Femmes', key: 'F', color: 'bg-pink-500' },
              { label: 'Autre', key: 'Other', color: 'bg-purple-500' },
              { label: 'Non specifie', key: 'Unknown', color: 'bg-gray-400' }
            ]
              .filter(({ key }) => distributionStats.byGender[key] > 0)
              .map(({ label, key, color }) => {
                const filteredCount = stats.byGender[key] || 0;
                const totalCount = distributionStats.byGender[key] || 0;
                return (
                  <Button
                    key={key}
                    variant="ghost"
                    onClick={() => applyQuickFilter('gender', key)}
                    className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                      selectedGender === key ? 'bg-gray-50 ring-1 ring-primary-500' : ''
                    }`}
                  >
                    <Small className="flex-1 text-left">{label}</Small>
                    <Inline gap={2}>
                      <div className="w-20 bg-gray-100 rounded-full h-1.5">
                        <div
                          className={`${color} h-1.5 rounded-full`}
                          style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                        />
                      </div>
                      <Text variant="value" className="w-8 text-right">{filteredCount}</Text>
                    </Inline>
                  </Button>
                );
              })}
            {(() => {
              const filteredTotalGenderCount = Object.values(stats.byGender).reduce((sum, count) => sum + count, 0);
              const filteredFemaleCount = stats.byGender.F || 0;
              return filteredTotalGenderCount > 0 && (
                <Stack gap={0} className="pt-3 mt-3 border-t border-gray-100">
                  <Small muted>
                    {filteredFemaleCount > 0 && `${Math.round((filteredFemaleCount / filteredTotalGenderCount) * 100)}% de femmes`}
                  </Small>
                </Stack>
              );
            })()}
          </Stack>
        </Card>
      </Grid>

      {/* Scholarship Distribution */}
      {stats.scholarshipCount > 0 && (
        <Card>
          <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
            <Inline gap={2}>
              <DollarSign className="text-green-600" size={14} strokeWidth={1.5} />
              <Heading level={4}>Bourses par Institution</Heading>
            </Inline>
            <IconButton
              icon={showScholarshipDetails ? ChevronUp : ChevronDown}
              variant="ghost"
              size="sm"
              onClick={() => setShowScholarshipDetails(!showScholarshipDetails)}
              title={showScholarshipDetails ? 'Masquer' : 'Afficher'}
            />
          </Flex>
          {showScholarshipDetails && (
            <Stack gap={2} className="p-4">
              {Object.entries(stats.byInstitution)
                .sort((a, b) => b[1].count - a[1].count)
                .map(([institution, data]) => (
                  <Flex
                    key={institution}
                    justify="between"
                    className="p-2 rounded-lg hover:bg-gray-50"
                  >
                    <Stack gap={0} className="flex-1">
                      <Text variant="value">{institution}</Text>
                      <Small muted>
                        {data.count} boursier{data.count > 1 ? 's' : ''} - {(data.totalAmount / 1000000).toFixed(1)}M FCFA
                      </Small>
                    </Stack>
                    <Strong className="text-green-600">
                      {Math.round(data.totalAmount / data.count / 1000)}k
                    </Strong>
                  </Flex>
                ))}
              <Stack gap={1} className="pt-3 mt-3 border-t border-gray-100">
                <Flex justify="between">
                  <Small>Total</Small>
                  <Strong>{(stats.totalScholarshipAmount / 1000000).toFixed(1)}M FCFA</Strong>
                </Flex>
                <Flex justify="between">
                  <Small>Moyenne</Small>
                  <Strong>{(stats.avgScholarshipAmount / 1000).toFixed(0)}k FCFA</Strong>
                </Flex>
              </Stack>
            </Stack>
          )}
        </Card>
      )}

      {/* Tuition/Financial Statistics */}
      {stats.tuitionStudentCount > 0 && (
        <Card>
          <Flex justify="between" className="px-5 py-4 border-b border-gray-100">
            <Inline gap={2}>
              <DollarSign className="text-blue-600" size={14} strokeWidth={1.5} />
              <Heading level={4}>Situation Financiere (Scolarite)</Heading>
            </Inline>
          </Flex>
          <Grid columns={4} gap={4} className="p-5">
            <Card className="p-4 text-center">
              <div className="relative w-20 h-20 mx-auto mb-3">
                <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 36 36">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9"
                    fill="none"
                    stroke={stats.tuitionCollectionRate >= 80 ? '#22c55e' : stats.tuitionCollectionRate >= 60 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="3"
                    strokeDasharray={`${stats.tuitionCollectionRate} 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <Strong className="absolute inset-0 flex items-center justify-center text-xl">
                  {stats.tuitionCollectionRate}%
                </Strong>
              </div>
              <Text variant="value">Taux de recouvrement</Text>
            </Card>

            <Card className="p-4 text-center bg-blue-50">
              <Heading level={2} className="text-blue-600">
                {(stats.totalTuitionExpected / 1000000).toFixed(1)}M
              </Heading>
              <Text variant="value">Attendu (FCFA)</Text>
              <Small muted>{stats.tuitionStudentCount} etudiants</Small>
            </Card>

            <Card className="p-4 text-center bg-green-50">
              <Heading level={2} className="text-green-600">
                {(stats.totalTuitionPaid / 1000000).toFixed(1)}M
              </Heading>
              <Text variant="value">Collecte (FCFA)</Text>
              <Small muted>{stats.tuitionByStatus.paid} soldes</Small>
            </Card>

            <Card className="p-4 text-center bg-amber-50">
              <Heading level={2} className="text-amber-600">
                {(stats.totalTuitionOutstanding / 1000000).toFixed(1)}M
              </Heading>
              <Text variant="value">Impaye (FCFA)</Text>
              <Small muted>{stats.tuitionByStatus.late + stats.tuitionByStatus.partial} en cours</Small>
            </Card>
          </Grid>

          <Stack gap={2} className="px-5 pb-5">
            <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
              <Inline gap={2}>
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <Small>Soldes (100% paye)</Small>
              </Inline>
              <Strong className="text-green-600">{stats.tuitionByStatus.paid}</Strong>
            </Flex>
            <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
              <Inline gap={2}>
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <Small>Partiels (en cours)</Small>
              </Inline>
              <Strong className="text-amber-600">{stats.tuitionByStatus.partial}</Strong>
            </Flex>
            <Flex justify="between" className="p-2 rounded-lg hover:bg-gray-50">
              <Inline gap={2}>
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <Small>En retard</Small>
              </Inline>
              <Strong className="text-red-600">{stats.tuitionByStatus.late}</Strong>
            </Flex>
          </Stack>
        </Card>
      )}
    </>
  );
}

/** Reusable distribution card for Program, City, Section */
function DistributionCard({ icon: Icon, iconColor, title, data, filteredData, barColor, ringColor, selectedValue, onSelect, sortBy }) {
  const keys = Object.keys(data).sort((a, b) =>
    sortBy === 'count' ? (data[b] || 0) - (data[a] || 0) : a.localeCompare(b)
  );

  return (
    <Card>
      <Inline gap={2} className="px-5 py-4 border-b border-gray-100">
        <Icon className={iconColor} size={14} strokeWidth={1.5} />
        <Heading level={4}>{title}</Heading>
      </Inline>
      <Stack gap={2} className="p-4">
        {keys.map((key) => {
          const filteredCount = filteredData[key] || 0;
          const totalCount = data[key] || 0;
          return (
            <Button
              key={key}
              variant="ghost"
              onClick={() => onSelect(key)}
              className={`flex items-center justify-between w-full p-2 rounded-lg transition-all hover:bg-gray-50 ${
                selectedValue === key ? `bg-gray-50 ring-1 ${ringColor}` : ''
              }`}
            >
              <Small className="flex-1 text-left">{key}</Small>
              <Inline gap={2}>
                <div className="w-20 bg-gray-100 rounded-full h-1.5">
                  <div
                    className={`${barColor} h-1.5 rounded-full`}
                    style={{ width: `${totalCount > 0 ? (filteredCount / totalCount) * 100 : 0}%` }}
                  />
                </div>
                <Text variant="value" className="w-8 text-right">{filteredCount}</Text>
              </Inline>
            </Button>
          );
        })}
      </Stack>
    </Card>
  );
}
