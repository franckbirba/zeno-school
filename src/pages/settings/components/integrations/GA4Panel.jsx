import React from 'react';
import { LineChart } from 'lucide-react';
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
import TestConnectionButton from './TestConnectionButton';
import { getApiUrl } from '../../../../config/api';

export default function GA4Panel({
  activeSection,
  ga4,
  updateGA4Config,
  handleSave,
  isTesting,
  setIsTesting,
  testResult,
  setTestResult,
  showToast,
}) {
  const handleTest = async () => {
    if (!ga4.serviceAccountKey || !ga4.propertyId) {
      showToast('Property ID et Service Account Key requis', 'warning');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch(`${getApiUrl()}/analytics/ga4/test`);
      const data = await response.json();
      if (data.success) {
        setTestResult({
          success: true,
          message: `Connexion reussie ! ${data.activeUsers} utilisateur(s) actif(s) aujourd'hui.`,
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Erreur de connexion a GA4',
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
    <TabPanel value="ga4" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={LineChart}
          iconColor="text-amber-600"
          title="Google Analytics 4"
          description="Connectez Google Analytics pour suivre le trafic et les conversions de vos portails."
        />

        <Alert variant="info" className="mt-4">
          <Stack gap={1}>
            <Title>Configuration requise:</Title>
            <Description>
              1. Connectez-vous a <TextLink href="https://analytics.google.com" external>analytics.google.com</TextLink> (gratuit)
            </Description>
            <Description>2. Copiez le Measurement ID (G-XXXXXXXXXX) dans Admin &gt; Data Streams</Description>
            <Description>3. Notez le Property ID (numero) dans Admin &gt; Property Settings</Description>
            <Description>
              4. Creez un Service Account dans <TextLink href="https://console.cloud.google.com/iam-admin/serviceaccounts" external>Google Cloud Console</TextLink>
            </Description>
            <Description>5. Donnez-lui l'acces Viewer a votre propriete GA4 (Admin &gt; Property Access)</Description>
            <Description>6. Telechargez la cle JSON et collez son contenu ci-dessous</Description>
          </Stack>
        </Alert>

        <CardContent>
          <Stack gap={4}>
            <FormField label="Measurement ID" required>
              <Input
                type="text"
                value={ga4.measurementId}
                onChange={(e) => {
                  updateGA4Config({ measurementId: e.target.value });
                  handleSave();
                }}
                placeholder="G-XXXXXXXXXX"
              />
              <Muted className="mt-1 block">
                Tag de tracking — Admin &gt; Data Streams &gt; votre stream web
              </Muted>
            </FormField>

            <FormField label="Property ID" required>
              <Input
                type="text"
                value={ga4.propertyId}
                onChange={(e) => {
                  updateGA4Config({ propertyId: e.target.value });
                  handleSave();
                }}
                placeholder="123456789"
              />
              <Muted className="mt-1 block">
                Identifiant numerique — Admin &gt; Property Settings
              </Muted>
            </FormField>

            <FormField label="Service Account Key (JSON)" required>
              <textarea
                className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-primary)] px-3 py-2 text-sm font-mono min-h-[120px] resize-y focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]"
                value={ga4.serviceAccountKey}
                onChange={(e) => {
                  updateGA4Config({ serviceAccountKey: e.target.value });
                  handleSave();
                }}
                placeholder='{"type": "service_account", "project_id": "...", ...}'
              />
              <Muted className="mt-1 block">
                Contenu JSON complet de la cle du Service Account Google Cloud
              </Muted>
            </FormField>

            <TestConnectionButton
              onClick={handleTest}
              disabled={!ga4.serviceAccountKey || !ga4.propertyId}
              isTesting={isTesting}
              testResult={testResult}
            />
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
