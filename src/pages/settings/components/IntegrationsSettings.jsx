import React, { useState, useEffect } from 'react';
import { useIntegrationsStore } from '../../../store/integrationsStore';
import { getApiUrl } from '../../../config/api';
import {
  Database,
  FileSignature,
  Mail,
  Send,
  MessageCircle,
  Check,
  X,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  TestTube,
  RefreshCw,
  Bug,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Button,
  IconButton,
  Badge,
  Alert,
  FormField,
  Input,
  Tabs,
  Tab,
  TabPanel,
  Stack,
  Flex,
  Inline,
  Grid,
  Title,
  Description,
  Muted,
  Text,
  TextLink,
  Toast,
  useToast,
} from '../../../components/ui';
import { useURLTab } from '../../../hooks/useURLState';

export default function IntegrationsSettings() {
  const {
    airtable,
    docuseal,
    mailchimp,
    resend,
    sarbacane,
    whatsapp,
    updateAirtableConfig,
    updateDocuSealConfig,
    updateMailchimpConfig,
    updateResendConfig,
    updateSarbacaneConfig,
    updateWhatsappConfig,
    getIntegrationsStatus,
  } = useIntegrationsStore();

  const { toastProps, showToast } = useToast();
  const [activeSection, setActiveSection] = useURLTab('airtable', 'section');
  const [showTokens, setShowTokens] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const integrationStatus = getIntegrationsStatus();

  const handleSave = (message = 'Configuration sauvegardee !') => {
    setSavedMessage(message);
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const toggleTokenVisibility = (key) => {
    setShowTokens(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const testAirtableConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const { fetchCandidatesFromAirtable } = await import('../../../services/integrations');

      const tableId = airtable.tableId || 'Candidates';
      const data = await fetchCandidatesFromAirtable(tableId);

      setTestResult({
        success: true,
        message: `Connexion reussie ! ${data.length} enregistrement(s) trouve(s) dans la table "${tableId}".`,
        data: data.slice(0, 3),
      });
    } catch (error) {
      console.error('[Test Airtable] Error:', error);

      setTestResult({
        success: false,
        message: error.message,
        details: `Base ID: ${airtable.baseId}\nTable: ${airtable.tableId || 'Candidates'}\nToken: ${airtable.apiKey?.substring(0, 10)}...`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const sections = [
    {
      id: 'airtable',
      label: 'Airtable',
      icon: Database,
      color: 'text-orange-600',
      bgColor: 'bg-orange-500/10',
      configured: airtable.configured,
    },
    {
      id: 'docuseal',
      label: 'DocuSeal',
      icon: FileSignature,
      color: 'text-green-600',
      bgColor: 'bg-green-500/10',
      configured: docuseal.configured,
    },
    {
      id: 'mailchimp',
      label: 'Mailchimp',
      icon: Mail,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-500/10',
      configured: mailchimp.configured,
    },
    {
      id: 'resend',
      label: 'Resend',
      icon: Mail,
      color: 'text-purple-600',
      bgColor: 'bg-purple-500/10',
      configured: resend.configured,
    },
    {
      id: 'sarbacane',
      label: 'Sarbacane',
      icon: Send,
      color: 'text-sky-600',
      bgColor: 'bg-sky-500/10',
      configured: sarbacane.configured,
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      icon: MessageCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-500/10',
      configured: whatsapp.configured,
    },
  ];

  const TokenInput = ({ value, onChange, placeholder, tokenKey }) => (
    <Flex gap={0} className="relative">
      <Input
        type={showTokens[tokenKey] ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        className="pr-10"
        placeholder={placeholder}
      />
      <IconButton
        icon={showTokens[tokenKey] ? EyeOff : Eye}
        onClick={() => toggleTokenVisibility(tokenKey)}
        variant="ghost"
        className="absolute right-2 top-1/2 -translate-y-1/2"
      />
    </Flex>
  );

  return (
    <Stack gap={6}>
      {/* Header with status */}
      <Card>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Inline gap={3}>
              <Database className="text-primary-600" size={28} strokeWidth={1.75} />
              <Title className="text-2xl font-bold text-gray-900">Configuration des Integrations</Title>
            </Inline>
            <Description>
              Connectez vos outils externes pour automatiser votre workflow
            </Description>
          </Stack>
          <Badge
            variant={integrationStatus.totalConfigured > 0 ? 'success' : 'warning'}
            size="lg"
          >
            <Inline gap={2}>
              {integrationStatus.totalConfigured > 0 ? (
                <CheckCircle size={16} strokeWidth={1.75} />
              ) : (
                <AlertCircle size={16} strokeWidth={1.75} />
              )}
              <Text>{integrationStatus.totalConfigured}/{sections.length} configurees</Text>
            </Inline>
          </Badge>
        </Flex>

        {/* Status grid */}
        <Grid columns={4} gap={3} className="mt-6">
          {sections.map(section => (
            <Card
              key={section.id}
              className={`p-3 rounded-xl ${section.configured ? 'bg-emerald-500/10' : 'bg-gray-100'}`}
            >
              <Inline gap={2}>
                {section.configured ? (
                  <Check size={16} strokeWidth={1.75} className="text-emerald-600" />
                ) : (
                  <X size={16} strokeWidth={1.75} className="text-gray-400" />
                )}
                <Muted className={`text-xs font-medium ${
                  section.configured ? 'text-emerald-600' : 'text-gray-500'
                }`}>
                  {section.label}
                </Muted>
              </Inline>
            </Card>
          ))}
        </Grid>
      </Card>

      {/* Saved Message */}
      {savedMessage && (
        <Alert variant="success" title={savedMessage} />
      )}

      {/* Navigation Tabs */}
      <Card className="p-2">
        <Tabs value={activeSection} onChange={setActiveSection}>
          {sections.map(section => (
            <Tab key={section.id} value={section.id} icon={section.icon}>
              <Inline gap={1}>
                <Text>{section.label}</Text>
                {section.configured && activeSection !== section.id && (
                  <Check size={14} strokeWidth={1.75} className="text-emerald-600" />
                )}
              </Inline>
            </Tab>
          ))}
        </Tabs>
      </Card>

      {/* Section Content */}
      <Card>
        {/* AIRTABLE */}
        <TabPanel value="airtable" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Database className="text-orange-600" size={24} strokeWidth={1.75} />
                  <Text>Airtable</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez votre base Airtable pour synchroniser les candidatures.
              </CardDescription>
            </CardHeader>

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

        {/* DOCUSEAL */}
        <TabPanel value="docuseal" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <FileSignature className="text-green-600" size={24} strokeWidth={1.75} />
                  <Text>DocuSeal</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez DocuSeal pour envoyer et signer les contrats electroniquement.
              </CardDescription>
            </CardHeader>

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
                  />
                </FormField>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>

        {/* MAILCHIMP */}
        <TabPanel value="mailchimp" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Mail className="text-yellow-600" size={24} strokeWidth={1.75} />
                  <Text>Mailchimp</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez Mailchimp pour envoyer des emails en masse aux candidats et etudiants.
              </CardDescription>
            </CardHeader>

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

        {/* RESEND */}
        <TabPanel value="resend" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Mail className="text-purple-600" size={24} strokeWidth={1.75} />
                  <Text>Resend</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez Resend pour envoyer des emails transactionnels (invitations de signature, notifications, etc.).
              </CardDescription>
            </CardHeader>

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
                  />
                  <Muted className="mt-1 block">
                    Creez une API Key dans votre dashboard Resend
                  </Muted>
                </FormField>

                {/* Test Connection Button */}
                <Inline gap={3} className="pt-2">
                  <Button
                    variant="primary"
                    onClick={async () => {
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
                    }}
                    disabled={!resend.apiKey || isTesting}
                    loading={isTesting}
                    icon={TestTube}
                  >
                    {isTesting ? 'Test en cours...' : 'Tester la connexion'}
                  </Button>

                  {testResult && (
                    <Inline gap={2} className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
                      {testResult.success ? <CheckCircle size={18} strokeWidth={1.75} /> : <AlertCircle size={18} strokeWidth={1.75} />}
                      <Description className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
                        {testResult.message}
                      </Description>
                    </Inline>
                  )}
                </Inline>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>

        {/* WHATSAPP */}
        <TabPanel value="whatsapp" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <MessageCircle className="text-green-600" size={24} strokeWidth={1.75} />
                  <Text>WhatsApp Cloud API</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez l'API WhatsApp Business pour envoyer des messages aux candidats et etudiants.
              </CardDescription>
            </CardHeader>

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
                  />
                  <Muted className="mt-1 block">
                    Token utilise par Meta pour verifier votre endpoint webhook
                  </Muted>
                </FormField>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>

        {/* SARBACANE */}
        <TabPanel value="sarbacane" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Send className="text-sky-600" size={24} strokeWidth={1.75} />
                  <Text>Sarbacane</Text>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez Sarbacane pour envoyer des campagnes email et suivre les statistiques.
              </CardDescription>
            </CardHeader>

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
                  />
                  <Muted className="mt-1 block">
                    Optionnel - pour securiser les webhooks de suivi des campagnes
                  </Muted>
                </FormField>

                {/* Test Connection Button */}
                <Inline gap={3} className="pt-2">
                  <Button
                    variant="primary"
                    onClick={async () => {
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
                    }}
                    disabled={!sarbacane.apiKey || isTesting}
                    loading={isTesting}
                    icon={TestTube}
                  >
                    {isTesting ? 'Test en cours...' : 'Tester la connexion'}
                  </Button>

                  {testResult && (
                    <Inline gap={2} className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
                      {testResult.success ? <CheckCircle size={18} strokeWidth={1.75} /> : <AlertCircle size={18} strokeWidth={1.75} />}
                      <Description className={testResult.success ? 'text-emerald-600' : 'text-red-600'}>
                        {testResult.message}
                      </Description>
                    </Inline>
                  )}
                </Inline>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>
      </Card>

      <Toast {...toastProps} />
    </Stack>
  );
}
