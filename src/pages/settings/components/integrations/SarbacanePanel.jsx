import React from 'react';
import { Send } from 'lucide-react';
import {
  CardContent,
  FormField,
  Input,
  TabPanel,
  Stack,
  Muted,
} from '../../../../components/ui';
import IntegrationSectionHeader from './IntegrationSectionHeader';
import TokenInput from './TokenInput';
import TestConnectionButton from './TestConnectionButton';
import { getApiUrl } from '../../../../config/api';

export default function SarbacanePanel({
  activeSection,
  sarbacane,
  updateSarbacaneConfig,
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
    if (!sarbacane.apiKey) {
      showToast('Veuillez entrer une API Key', 'warning');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch(`${getApiUrl()}/sarbacane/campaigns`);
      const data = await response.json();
      if (response.ok) {
        setTestResult({
          success: true,
          message: `Connexion reussie ! ${Array.isArray(data) ? data.length : 0} campagne(s) trouvee(s).`,
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || 'Erreur de connexion a Sarbacane',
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
    <TabPanel value="sarbacane" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={Send}
          iconColor="text-sky-600"
          title="Sarbacane"
          description="Connectez Sarbacane pour envoyer des campagnes email et suivre les statistiques."
        />

        <CardContent>
          <Stack gap={4}>
            <FormField label="API Key" required>
              <TokenInput
                tokenKey="sarbacane"
                value={sarbacane.apiKey}
                onChange={(e) => {
                  updateSarbacaneConfig({ apiKey: e.target.value });
                  handleSave();
                }}
                placeholder="Votre cle API Sarbacane"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Trouvez votre API Key dans les parametres de votre compte Sarbacane
              </Muted>
            </FormField>

            <FormField label="Account ID (optionnel)">
              <Input
                type="text"
                value={sarbacane.accountId}
                onChange={(e) => {
                  updateSarbacaneConfig({ accountId: e.target.value });
                  handleSave();
                }}
                placeholder="Votre Account ID Sarbacane"
              />
              <Muted className="mt-1 block">
                Utilise pour l'integration Tipimail (emails transactionnels)
              </Muted>
            </FormField>

            <FormField label="Webhook Secret (optionnel)">
              <TokenInput
                tokenKey="sarbacaneWebhook"
                value={sarbacane.webhookSecret}
                onChange={(e) => {
                  updateSarbacaneConfig({ webhookSecret: e.target.value });
                  handleSave();
                }}
                placeholder="Secret pour valider les webhooks"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Optionnel - pour securiser les webhooks de suivi des campagnes
              </Muted>
            </FormField>

            <TestConnectionButton
              onClick={handleTest}
              disabled={!sarbacane.apiKey}
              isTesting={isTesting}
              testResult={testResult}
            />
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
