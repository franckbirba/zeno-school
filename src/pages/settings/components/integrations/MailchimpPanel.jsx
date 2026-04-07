import React from 'react';
import { Mail } from 'lucide-react';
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

export default function MailchimpPanel({
  activeSection,
  mailchimp,
  updateMailchimpConfig,
  handleSave,
  showTokens,
  toggleTokenVisibility,
}) {
  return (
    <TabPanel value="mailchimp" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={Mail}
          iconColor="text-yellow-600"
          title="Mailchimp"
          description="Connectez Mailchimp pour envoyer des emails en masse aux candidats et etudiants."
        />

        <Alert variant="warning" className="mt-4">
          <Stack gap={1}>
            <Title>Comment obtenir vos credentials:</Title>
            <Description>
              1. Connectez-vous a <TextLink href="https://mailchimp.com" external>mailchimp.com</TextLink>
            </Description>
            <Description>2. Allez dans Profile - Extras - API Keys</Description>
            <Description>3. Creez une nouvelle API Key</Description>
            <Description>4. Le Server Prefix se trouve dans l'URL (ex: us1, us2, etc.)</Description>
            <Description>5. L'Audience ID se trouve dans Audience - Settings - Audience name and defaults</Description>
          </Stack>
        </Alert>

        <CardContent>
          <Stack gap={4}>
            <FormField label="API Key" required>
              <TokenInput
                tokenKey="mailchimp"
                value={mailchimp.apiKey}
                onChange={(e) => {
                  updateMailchimpConfig({ apiKey: e.target.value });
                  handleSave();
                }}
                placeholder="Votre cle API Mailchimp"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Creez une API Key dans Profile - Extras - API Keys
              </Muted>
            </FormField>

            <FormField label="Server Prefix" required>
              <Input
                type="text"
                value={mailchimp.serverPrefix}
                onChange={(e) => {
                  updateMailchimpConfig({ serverPrefix: e.target.value });
                  handleSave();
                }}
                placeholder="us1"
              />
              <Muted className="mt-1 block">
                Trouvez-le dans l'URL de votre compte Mailchimp (ex: us1, us2, us19, etc.)
              </Muted>
            </FormField>

            <FormField label="Audience ID" required>
              <Input
                type="text"
                value={mailchimp.audienceId}
                onChange={(e) => {
                  updateMailchimpConfig({ audienceId: e.target.value });
                  handleSave();
                }}
                placeholder="a1b2c3d4e5"
              />
              <Muted className="mt-1 block">
                Trouvez-le dans Audience - Settings - Audience name and defaults
              </Muted>
            </FormField>
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
