import React from 'react';
import { MessageCircle } from 'lucide-react';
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
} from '../../../../components/ui';
import IntegrationSectionHeader from './IntegrationSectionHeader';
import TokenInput from './TokenInput';

export default function WhatsAppPanel({
  activeSection,
  whatsapp,
  updateWhatsappConfig,
  handleSave,
  showTokens,
  toggleTokenVisibility,
}) {
  return (
    <TabPanel value="whatsapp" activeValue={activeSection}>
      <Stack gap={6}>
        <IntegrationSectionHeader
          icon={MessageCircle}
          iconColor="text-green-600"
          title="WhatsApp Cloud API"
          description="Connectez l'API WhatsApp Business pour envoyer des messages aux candidats et etudiants."
        />

        <Alert variant="info" className="mt-4">
          <Stack gap={1}>
            <Title>Comment obtenir vos credentials:</Title>
            <Description>1. Allez sur Meta for Developers et creez une application Business</Description>
            <Description>2. Ajoutez le produit "WhatsApp" a votre application</Description>
            <Description>3. Dans WhatsApp &gt; Configuration, retrouvez le Phone Number ID et Business Account ID</Description>
            <Description>4. Generez un Access Token permanent dans les parametres de l'application</Description>
          </Stack>
        </Alert>

        <CardContent>
          <Stack gap={4}>
            <FormField label="Phone Number ID" required>
              <Input
                type="text"
                value={whatsapp.phoneNumberId}
                onChange={(e) => {
                  updateWhatsappConfig({ phoneNumberId: e.target.value });
                  handleSave();
                }}
                placeholder="1234567890"
              />
              <Muted className="mt-1 block">
                Identifiant du numero WhatsApp Business (WhatsApp &gt; Configuration)
              </Muted>
            </FormField>

            <FormField label="Business Account ID (optionnel)">
              <Input
                type="text"
                value={whatsapp.businessAccountId}
                onChange={(e) => {
                  updateWhatsappConfig({ businessAccountId: e.target.value });
                  handleSave();
                }}
                placeholder="1234567890"
              />
              <Muted className="mt-1 block">
                Identifiant du compte WhatsApp Business
              </Muted>
            </FormField>

            <FormField label="Access Token" required>
              <TokenInput
                tokenKey="whatsapp"
                value={whatsapp.accessToken}
                onChange={(e) => {
                  updateWhatsappConfig({ accessToken: e.target.value });
                  handleSave();
                }}
                placeholder="EAAxxxxxxx..."
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Token d'acces permanent genere depuis Meta for Developers
              </Muted>
            </FormField>

            <FormField label="Webhook Verify Token (optionnel)">
              <TokenInput
                tokenKey="whatsappWebhook"
                value={whatsapp.webhookVerifyToken}
                onChange={(e) => {
                  updateWhatsappConfig({ webhookVerifyToken: e.target.value });
                  handleSave();
                }}
                placeholder="Token de verification des webhooks"
                showTokens={showTokens}
                toggleTokenVisibility={toggleTokenVisibility}
              />
              <Muted className="mt-1 block">
                Token utilise par Meta pour verifier votre endpoint webhook
              </Muted>
            </FormField>
          </Stack>
        </CardContent>
      </Stack>
    </TabPanel>
  );
}
