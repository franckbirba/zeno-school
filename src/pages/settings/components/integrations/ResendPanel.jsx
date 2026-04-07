import React from 'react';
import { Mail } from 'lucide-react';
import {
  CardContent,
  Alert,
  FormField,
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

export default function ResendPanel({
  activeSection,
  resend,
  updateResendConfig,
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
    if (!resend.apiKey) {
      showToast('Veuillez entrer une API Key', 'warning');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch(`${getApiUrl()}/resend/domains`);
      const data = await response.json();
      if (data.success && data.domains.length > 0) {
        setTestResult({
          success: true,
          message: `Connexion reussie! ${data.domains.length} domaine(s) verifie(s) trouve(s): ${data.domains.map(d => d.name).join(', ')}`,
        });
      } else {
        setTestResult({
          success: false,
          message: 'Aucun domaine verifie trouve. Veuillez configurer un domaine dans Resend.',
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
    <TabPanel value="resend" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={Mail}
          iconColor="text-purple-600"
          title="Resend"
          description="Connectez Resend pour envoyer des emails transactionnels (invitations de signature, notifications, etc.)."
        />

        <Alert variant="info" className="mt-4">
          <Stack gap={1}>
            <Title>Comment obtenir votre API Key:</Title>
            <Description>
              1. Connectez-vous a <TextLink href="https://resend.com" external>resend.com</TextLink>
            </Description>
            <Description>2. Allez dans API Keys dans le menu de gauche</Description>
            <Description>3. Creez une nouvelle API Key</Description>
            <Description>4. Copiez la cle (elle ne sera affichee qu'une seule fois)</Description>
            <Description className="mt-2">
              <strong>Note:</strong> Les domaines d'envoi sont configures directement dans Resend et seront recuperes automatiquement lors de l'envoi d'emails.
            </Description>
          </Stack>
        </Alert>

        <CardContent>
          <Stack gap={4}>
            <FormField label="API Key" required>
              <TokenInput
                tokenKey="resend"
                value={resend.apiKey}
                onChange={(e) => {
                  updateResendConfig({ apiKey: e.target.value });
                  handleSave();
                }}
                placeholder="re_xxxxxxxxxxxxxxxxxxxx"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Creez une API Key dans votre dashboard Resend
              </Muted>
            </FormField>

            <TestConnectionButton
              onClick={handleTest}
              disabled={!resend.apiKey}
              isTesting={isTesting}
              testResult={testResult}
            />
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
