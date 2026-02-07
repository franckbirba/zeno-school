import React, { useState, useEffect } from 'react';
import { useIntegrationsStore } from '../../../store/integrationsStore';
import { getApiUrl } from '../../../config/api';
import {
  Database,
  GraduationCap,
  Code,
  FileText,
  FileSignature,
  Mail,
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
} from '../../../components/ui';

export default function IntegrationsSettings() {
  const {
    airtable,
    moodle,
    coderbyte,
    formbricks,
    docuseal,
    mailchimp,
    resend,
    updateAirtableConfig,
    updateMoodleConfig,
    updateCoderbyteConfig,
    updateFormbricksConfig,
    updateDocuSealConfig,
    updateMailchimpConfig,
    updateResendConfig,
    getIntegrationsStatus,
  } = useIntegrationsStore();

  const [activeSection, setActiveSection] = useState('airtable');
  const [showTokens, setShowTokens] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const integrationStatus = getIntegrationsStatus();

  // Log initial state on mount
  useEffect(() => {
    console.log('[IntegrationsSettings] Component mounted');
    console.log('[IntegrationsSettings] Current airtable config:', airtable);

    // Check localStorage directly
    const stored = localStorage.getItem('integrations-storage');
    console.log('[IntegrationsSettings] localStorage "integrations-storage":', stored);
  }, []);

  // Log whenever airtable changes
  useEffect(() => {
    console.log('[IntegrationsSettings] Airtable config changed:', airtable);
  }, [airtable]);

  const debugStore = () => {
    const store = useIntegrationsStore.getState();
    console.log('=== DEBUG STORE ===');
    console.log('Store state:', store);
    console.log('Airtable:', store.airtable);
    const stored = localStorage.getItem('integrations-storage');
    console.log('localStorage:', stored);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        console.log('localStorage parsed:', parsed);
      } catch (e) {
        console.error('Failed to parse localStorage:', e);
      }
    }
    alert('Check console for debug info');
  };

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

      // Tester avec le table ID configure ou 'Candidates' par defaut
      const tableId = airtable.tableId || 'Candidates';

      console.log('[Test Airtable] Configuration:', {
        baseId: airtable.baseId,
        tableId: tableId,
        hasToken: !!airtable.apiKey,
        tokenStart: airtable.apiKey?.substring(0, 10) + '...',
      });

      const data = await fetchCandidatesFromAirtable(tableId);

      setTestResult({
        success: true,
        message: `Connexion reussie ! ${data.length} enregistrement(s) trouve(s) dans la table "${tableId}".`,
        data: data.slice(0, 3), // Montrer les 3 premiers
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
      id: 'moodle',
      label: 'Moodle',
      icon: GraduationCap,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10',
      configured: moodle.configured,
    },
    {
      id: 'coderbyte',
      label: 'Coderbyte',
      icon: Code,
      color: 'text-blue-600',
      bgColor: 'bg-blue-500/10',
      configured: coderbyte.configured,
    },
    {
      id: 'formbricks',
      label: 'Formbricks',
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-500/10',
      configured: formbricks.configured,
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
          <Inline gap={3}>
            <Button
              onClick={debugStore}
              variant="secondary"
              size="sm"
              icon={Bug}
            >
              Debug
            </Button>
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
                <span>{integrationStatus.totalConfigured}/6 configurees</span>
              </Inline>
            </Badge>
          </Inline>
        </Flex>

        {/* Status grid */}
        <Grid columns={6} gap={3} className="mt-6">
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
                <span>{section.label}</span>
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
                  <span>Airtable</span>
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
                    Creez un token sur <a href="https://airtable.com/create/tokens" target="_blank" className="text-primary-600 hover:underline">airtable.com/create/tokens</a>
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

        {/* MOODLE */}
        <TabPanel value="moodle" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <GraduationCap className="text-orange-500" size={24} strokeWidth={1.75} />
                  <span>Moodle LMS</span>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez votre instance Moodle pour envoyer les tests en ligne.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Stack gap={4}>
                <FormField label="URL de base Moodle">
                  <Input
                    type="url"
                    value={moodle.baseUrl}
                    onChange={(e) => {
                      const baseUrl = e.target.value;
                      const apiUrl = baseUrl ? `${baseUrl}/webservice/rest/server.php` : '';
                      updateMoodleConfig({ baseUrl, apiUrl });
                      handleSave();
                    }}
                    placeholder="https://moodle.epitech.ci"
                  />
                </FormField>

                <FormField label="URL de l'API">
                  <Input
                    type="url"
                    value={moodle.apiUrl}
                    onChange={(e) => {
                      updateMoodleConfig({ apiUrl: e.target.value });
                      handleSave();
                    }}
                    placeholder="https://moodle.epitech.ci/webservice/rest/server.php"
                    readOnly
                    className="bg-gray-100"
                  />
                  <Muted className="mt-1 block">
                    Genere automatiquement depuis l'URL de base
                  </Muted>
                </FormField>

                <FormField label="Token API">
                  <TokenInput
                    tokenKey="moodle"
                    value={moodle.token}
                    onChange={(e) => {
                      updateMoodleConfig({ token: e.target.value });
                      handleSave();
                    }}
                    placeholder="Collez votre token Moodle"
                  />
                  <Muted className="mt-1 block">
                    Admin - Serveur - Services web - Gerer les jetons
                  </Muted>
                </FormField>

                <FormField label="Course ID (optionnel)">
                  <Input
                    type="text"
                    value={moodle.courseId}
                    onChange={(e) => {
                      updateMoodleConfig({ courseId: e.target.value });
                      handleSave();
                    }}
                    placeholder="2"
                  />
                </FormField>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>

        {/* CODERBYTE */}
        <TabPanel value="coderbyte" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Code className="text-blue-600" size={24} strokeWidth={1.75} />
                  <span>Coderbyte</span>
                </Inline>
              </CardTitle>
              <CardDescription>
                Connectez Coderbyte pour envoyer des challenges techniques.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Stack gap={4}>
                <FormField label="API Key">
                  <TokenInput
                    tokenKey="coderbyte"
                    value={coderbyte.apiKey}
                    onChange={(e) => {
                      updateCoderbyteConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    placeholder="Votre cle API Coderbyte"
                  />
                </FormField>

                <FormField label="Organization ID">
                  <Input
                    type="text"
                    value={coderbyte.organizationId}
                    onChange={(e) => {
                      updateCoderbyteConfig({ organizationId: e.target.value });
                      handleSave();
                    }}
                    placeholder="Votre Organization ID"
                  />
                </FormField>
              </Stack>
            </CardContent>
          </Stack>
        </TabPanel>

        {/* FORMBRICKS */}
        <TabPanel value="formbricks" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <FileText className="text-purple-600" size={24} strokeWidth={1.75} />
                  <span>Formbricks</span>
                </Inline>
              </CardTitle>
              <CardDescription>
                Plateforme de formulaires et sondages integree. Creez vos formulaires dans Formbricks et affichez-les directement dans l'application.
              </CardDescription>
            </CardHeader>

            <Alert variant="info" className="mt-4">
              <Stack gap={1}>
                <Title>Comment obtenir vos credentials:</Title>
                <Description>
                  1. Accedez a Formbricks: <a href="http://localhost:3002" target="_blank" className="underline">http://localhost:3002</a>
                </Description>
                <Description>2. Allez dans Settings - API Keys</Description>
                <Description>3. Copiez l'Environment ID et creez une API Key</Description>
                <Description>4. Creez vos surveys et copiez leurs IDs</Description>
              </Stack>
            </Alert>

            <CardContent>
              <Stack gap={4}>
                <FormField label="URL de base Formbricks">
                  <Input
                    type="url"
                    value={formbricks.baseUrl}
                    onChange={(e) => {
                      updateFormbricksConfig({ baseUrl: e.target.value });
                      handleSave();
                    }}
                    placeholder="http://localhost:3002"
                  />
                  <Muted className="mt-1 block">
                    URL de votre instance Formbricks self-hosted
                  </Muted>
                </FormField>

                <FormField label="Environment ID" required>
                  <Input
                    type="text"
                    value={formbricks.environmentId}
                    onChange={(e) => {
                      updateFormbricksConfig({ environmentId: e.target.value });
                      handleSave();
                    }}
                    placeholder="cmk7hnesz0009mr017rm5utdk"
                  />
                  <Muted className="mt-1 block">
                    Trouvez-le dans Settings - API Keys de Formbricks
                  </Muted>
                </FormField>

                <FormField label="API Key" required>
                  <TokenInput
                    tokenKey="formbricks"
                    value={formbricks.apiKey}
                    onChange={(e) => {
                      updateFormbricksConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    placeholder="Generez une API Key dans Formbricks"
                  />
                  <Muted className="mt-1 block">
                    Utilisee pour recuperer les reponses via l'API
                  </Muted>
                </FormField>

                <Stack gap={3} className="pt-4">
                  <Title>Survey IDs (optionnel)</Title>
                  <Description>
                    Mappez vos surveys Formbricks aux differents cas d'usage dans l'application.
                  </Description>

                  <Stack gap={3}>
                    <FormField label="Formulaire d'admission">
                      <Input
                        type="text"
                        value={formbricks.surveyIds?.admission || ''}
                        onChange={(e) => {
                          updateFormbricksConfig({
                            surveyIds: { ...formbricks.surveyIds, admission: e.target.value }
                          });
                          handleSave();
                        }}
                        placeholder="ID du survey pour les candidatures"
                      />
                    </FormField>

                    <FormField label="Satisfaction etudiants">
                      <Input
                        type="text"
                        value={formbricks.surveyIds?.satisfaction || ''}
                        onChange={(e) => {
                          updateFormbricksConfig({
                            surveyIds: { ...formbricks.surveyIds, satisfaction: e.target.value }
                          });
                          handleSave();
                        }}
                        placeholder="ID du survey de satisfaction"
                      />
                    </FormField>

                    <FormField label="Feedback general">
                      <Input
                        type="text"
                        value={formbricks.surveyIds?.feedback || ''}
                        onChange={(e) => {
                          updateFormbricksConfig({
                            surveyIds: { ...formbricks.surveyIds, feedback: e.target.value }
                          });
                          handleSave();
                        }}
                        placeholder="ID du survey de feedback"
                      />
                    </FormField>
                  </Stack>
                </Stack>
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
                  <span>DocuSeal</span>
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
                  <span>Mailchimp</span>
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
                  1. Connectez-vous a <a href="https://mailchimp.com" target="_blank" rel="noopener noreferrer" className="underline">mailchimp.com</a>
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

        {/* Resend Configuration */}
        <TabPanel value="resend" activeValue={activeSection}>
          <Stack gap={6}>
            <CardHeader className="mb-0">
              <CardTitle>
                <Inline gap={2}>
                  <Mail className="text-purple-600" size={24} strokeWidth={1.75} />
                  <span>Resend</span>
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
                  1. Connectez-vous a <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="underline">resend.com</a>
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
                        alert('Veuillez entrer une API Key');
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
      </Card>
    </Stack>
  );
}
