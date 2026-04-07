import React from 'react';
import { BarChart3 } from 'lucide-react';
import {
  CardContent,
  Alert,
  FormField,
  Input,
  TabPanel,
  Stack,
  Title,
  Description,
  Muted,
  TextLink,
} from '../../../../components/ui';
import IntegrationSectionHeader from './IntegrationSectionHeader';
import TokenInput from './TokenInput';
import TestConnectionButton from './TestConnectionButton';
import { getApiUrl } from '../../../../config/api';

export default function MetricoolPanel({
  activeSection,
  metricool,
  updateMetricoolConfig,
  handleSave,
  showTokens,
  toggleTokenVisibility,
  isTesting,
  setIsTesting,
  testResult,
  setTestResult,
  showToast,
}) {
  const handleTest = async () => {
    if (!metricool.userToken) {
      showToast('Veuillez entrer un User Token', 'warning');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch(`${getApiUrl()}/metricool/test`);
      const data = await response.json();
      if (data.success) {
        setTestResult({
          success: true,
          message: data.message,
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Erreur de connexion a Metricool',
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message: `Erreur: ${error.message}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <TabPanel value="metricool" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={BarChart3}
          iconColor="text-emerald-600"
          title="Metricool"
          description="Connectez Metricool pour centraliser les statistiques de vos reseaux sociaux et le SEO."
        />

        <Alert variant="info" className="mt-4">
          <Stack gap={1}>
            <Title>Comment obtenir vos credentials:</Title>
            <Description>
              1. Connectez-vous a <TextLink href="https://app.metricool.com" external>app.metricool.com</TextLink>
            </Description>
            <Description>2. Allez dans Settings - Integrations - API</Description>
            <Description>3. Copiez le User Token (cle API)</Description>
            <Description>4. L'User ID est optionnel — il est requis uniquement si vous gerez plusieurs comptes</Description>
          </Stack>
        </Alert>

        <CardContent>
          <Stack gap={4}>
            <FormField label="User Token (API Key)" required>
              <TokenInput
                tokenKey="metricool"
                value={metricool.userToken}
                onChange={(e) => {
                  updateMetricoolConfig({ userToken: e.target.value });
                  handleSave();
                }}
                placeholder="Votre User Token Metricool"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Trouvez-le dans Settings - Integrations - API de votre compte Metricool
              </Muted>
            </FormField>

            <FormField label="User ID (optionnel)">
              <Input
                type="text"
                value={metricool.userId}
                onChange={(e) => {
                  updateMetricoolConfig({ userId: e.target.value });
                  handleSave();
                }}
                placeholder="ID utilisateur (si multi-comptes)"
              />
              <Muted className="mt-1 block">
                Requis uniquement si vous gerez plusieurs marques/comptes
              </Muted>
            </FormField>

            <TestConnectionButton
              onClick={handleTest}
              disabled={!metricool.userToken}
              isTesting={isTesting}
              testResult={testResult}
            />
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
