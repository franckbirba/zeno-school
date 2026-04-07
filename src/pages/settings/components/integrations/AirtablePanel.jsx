import React from 'react';
import { Database, RefreshCw, TestTube } from 'lucide-react';
import {
  CardContent,
  Button,
  Alert,
  FormField,
  Input,
  TabPanel,
  Stack,
  Inline,
  Card,
  Title,
  Description,
  Muted,
  TextLink,
} from '../../../../components/ui';
import IntegrationSectionHeader from './IntegrationSectionHeader';
import TokenInput from './TokenInput';

export default function AirtablePanel({
  activeSection,
  airtable,
  updateAirtableConfig,
  handleSave,
  showTokens,
  toggleTokenVisibility,
  testAirtableConnection,
  isTesting,
  testResult,
}) {
  return (
    <TabPanel value="airtable" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={Database}
          iconColor="text-orange-600"
          title="Airtable"
          description="Connectez votre base Airtable pour synchroniser les candidatures."
        />

        <CardContent>
          <Stack gap={4}>
            <FormField label="Base ID">
              <Input
                type="text"
                value={airtable.baseId}
                onChange={(e) => {
                  updateAirtableConfig({ baseId: e.target.value });
                  handleSave();
                }}
                placeholder="appXXXXXXXXXXXXXX"
              />
              <Muted className="mt-1 block">
                Trouvez le dans l'URL de votre base (commence par "app")
              </Muted>
            </FormField>

            <FormField label="Personal Access Token">
              <TokenInput
                tokenKey="airtable"
                value={airtable.apiKey}
                onChange={(e) => {
                  updateAirtableConfig({ apiKey: e.target.value });
                  handleSave();
                }}
                placeholder="patXXXXXXXXXXXXXX"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Creez un token sur <TextLink href="https://airtable.com/create/tokens" external>airtable.com/create/tokens</TextLink>
              </Muted>
            </FormField>

            <FormField label="Table ID (optionnel)">
              <Input
                type="text"
                value={airtable.tableId}
                onChange={(e) => {
                  updateAirtableConfig({ tableId: e.target.value });
                  handleSave();
                }}
                placeholder="tblXXXXXXXXXXXXXX"
              />
              <Muted className="mt-1 block">
                Trouvez le dans l'URL de votre table (commence par "tbl")
              </Muted>
            </FormField>

            {/* Test Connection Button */}
            <Inline gap={3}>
              <Button
                onClick={testAirtableConnection}
                disabled={!airtable.baseId || !airtable.apiKey || isTesting}
                loading={isTesting}
                icon={isTesting ? RefreshCw : TestTube}
              >
                {isTesting ? 'Test en cours...' : 'Tester la connexion'}
              </Button>
            </Inline>

            {/* Test Result */}
            {testResult && (
              <Alert
                variant={testResult.success ? 'success' : 'error'}
                title={testResult.success ? 'Connexion reussie !' : 'Echec de connexion'}
              >
                <Stack gap={2}>
                  <Description>{testResult.message}</Description>
                  {!testResult.success && testResult.details && (
                    <Card className="mt-2 text-xs bg-red-500/10 p-2 rounded-xl overflow-auto whitespace-pre-wrap">
                      {testResult.details}
                    </Card>
                  )}
                  {testResult.success && testResult.data && testResult.data.length > 0 && (
                    <Stack gap={2} className="mt-3">
                      <Title>Apercu des donnees :</Title>
                      <Stack gap={1}>
                        {testResult.data.map((record, idx) => (
                          <Description key={idx}>
                            {record.firstName} {record.lastName} ({record.email})
                          </Description>
                        ))}
                      </Stack>
                    </Stack>
                  )}
                </Stack>
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
