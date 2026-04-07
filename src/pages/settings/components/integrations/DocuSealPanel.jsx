import React from 'react';
import { FileSignature } from 'lucide-react';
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

export default function DocuSealPanel({
  activeSection,
  docuseal,
  updateDocuSealConfig,
  handleSave,
  showTokens,
  toggleTokenVisibility,
}) {
  return (
    <TabPanel value="docuseal" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={FileSignature}
          iconColor="text-green-600"
          title="DocuSeal"
          description="Connectez DocuSeal pour envoyer et signer les contrats electroniquement."
        />

        <CardContent>
          <Stack gap={4}>
            <FormField label="URL de base DocuSeal">
              <Input
                type="url"
                value={docuseal.baseUrl}
                onChange={(e) => {
                  updateDocuSealConfig({ baseUrl: e.target.value });
                  handleSave();
                }}
                placeholder="https://docuseal.yourdomain.com"
              />
              <Muted className="mt-1 block">
                URL de votre instance DocuSeal self-hosted
              </Muted>
            </FormField>

            <FormField label="API Key">
              <TokenInput
                tokenKey="docuseal"
                value={docuseal.apiKey}
                onChange={(e) => {
                  updateDocuSealConfig({ apiKey: e.target.value });
                  handleSave();
                }}
                placeholder="Votre cle API DocuSeal"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
            </FormField>
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
