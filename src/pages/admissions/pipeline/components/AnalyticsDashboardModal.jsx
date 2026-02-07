import {
  Modal,
  Stack,
  Flex,
  Inline,
  Grid,
  Button,
  Badge,
  Avatar,
  ActionBar,
  Text,
  Strong,
  Small,
  Caption,
  Card,
} from '../../../../components/ui';
import {
  BarChart2,
  TrendingUp,
  Clock,
  Target,
  Zap,
  AlertCircle,
} from 'lucide-react';

// NOUVEAU COMPOSANT: Analytics Dashboard Modal
function AnalyticsDashboardModal({ onClose, getConversionRateByStage, getAverageTimePerStage, getStatsBySource, getPredictedAcceptances, candidates }) {
  const conversionByStage = getConversionRateByStage();
  const averageTime = getAverageTimePerStage();
  const statsBySource = getStatsBySource();

  // Prédictions pour dans 30 jours
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 30);
  const predictions = getPredictedAcceptances(futureDate.toISOString());

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="xl"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={BarChart2} className="bg-primary-100 text-primary-600" />
          <Stack gap={0}>
            <span>Analytics Dashboard</span>
            <Small muted>Statistiques avancees et predictions</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={6}>
        {/* Taux de conversion par étape */}
        <Stack gap={4}>
          <Inline gap={2}>
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <Strong>Taux de conversion par étape</Strong>
          </Inline>
          <Grid columns={3} gap={4}>
            {Object.entries(conversionByStage).map(([stage, stats]) => (
              <Card key={stage} className="bg-gray-50 p-4">
                <Strong className="capitalize mb-2">{stage.replace(/_/g, ' ')}</Strong>
                <Flex gap={3} align="end">
                  <Text variant="stat" className="text-indigo-600">{stats.rate}%</Text>
                  <Text variant="body" muted className="pb-1">
                    {stats.converted}/{stats.count}
                  </Text>
                </Flex>
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 transition-all"
                    style={{ width: `${stats.rate}%` }}
                  />
                </div>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Temps moyen par étape */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Clock className="w-5 h-5 text-purple-600" />
            <Strong>Temps moyen par étape (en jours)</Strong>
          </Inline>
          <Grid columns={4} gap={4}>
            {Object.entries(averageTime).map(([stage, days]) => (
              <Card key={stage} className="bg-purple-50 p-4 text-center">
                <Caption className="capitalize">{stage.replace(/_/g, ' ')}</Caption>
                <Text variant="stat" className="text-purple-600">{days}</Text>
                <Caption>jours</Caption>
              </Card>
            ))}
          </Grid>
        </Stack>

        {/* Stats par source */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Target className="w-5 h-5 text-emerald-600" />
            <Strong>Performance par source de candidature</Strong>
          </Inline>
          <Card bordered className="overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Total</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Acceptés</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Refusés</th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Taux conversion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {Object.entries(statsBySource).map(([source, stats]) => (
                  <tr key={source} className="hover:bg-gray-50">
                    <td className="px-4 py-3 text-sm font-medium text-gray-900 capitalize">{source}</td>
                    <td className="px-4 py-3 text-sm text-center text-gray-700">{stats.total}</td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Badge variant="success">{stats.accepted}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Badge variant="error">{stats.rejected}</Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-center">
                      <Flex gap={2} justify="center" align="center">
                        <Strong className="text-indigo-600">{stats.conversionRate}%</Strong>
                        <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500"
                            style={{ width: `${stats.conversionRate}%` }}
                          />
                        </div>
                      </Flex>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </Stack>

        {/* Prédictions */}
        <Stack gap={4}>
          <Inline gap={2}>
            <Zap className="w-5 h-5 text-amber-600" />
            <Strong>Prédictions (30 prochains jours)</Strong>
          </Inline>
          <Grid columns={4} gap={4}>
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 p-4">
              <Caption className="text-blue-700 font-medium">Actuellement acceptés</Caption>
              <Text variant="stat" className="text-blue-600">{predictions.currentAccepted}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 p-4">
              <Caption className="text-purple-700 font-medium">En cours de traitement</Caption>
              <Text variant="stat" className="text-purple-600">{predictions.inProgress}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-4">
              <Caption className="text-emerald-700 font-medium">Acceptations prévues</Caption>
              <Text variant="stat" className="text-emerald-600">+{predictions.predicted}</Text>
            </Card>
            <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4">
              <Caption className="text-indigo-700 font-medium">Total estimé</Caption>
              <Text variant="stat" className="text-indigo-600">{predictions.estimatedTotal}</Text>
            </Card>
          </Grid>
          <Card className="bg-amber-50 border-amber-200 p-4">
            <Flex gap={2}>
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <Stack gap={1}>
                <Strong className="text-amber-800">Note sur les prédictions</Strong>
                <Text variant="body" className="text-amber-800">Ces estimations sont basées sur l'historique des conversions et le temps moyen par étape. Les chiffres réels peuvent varier en fonction des actions marketing et de la qualité des leads.</Text>
              </Stack>
            </Flex>
          </Card>
        </Stack>

        <ActionBar className="border-t border-gray-100 pt-4 bg-gray-50">
          <Button onClick={onClose} variant="primary-solid" className="w-full">
            Fermer
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

export default AnalyticsDashboardModal;
