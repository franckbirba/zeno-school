import React, { useState, useEffect } from 'react';
import { useIntegrationsStore } from '../store/integrationsStore';
import { getApiUrl } from '../config/api';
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
  Badge,
  Alert,
  FormField,
  Input,
} from './ui';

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
      const { fetchCandidatesFromAirtable } = await import('../services/integrations');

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

  return (
    <div className="space-y-6">
      {/* Header with status */}
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Database className="text-primary-600" size={28} strokeWidth={1.75} />
              Configuration des Integrations
            </h2>
            <p className="text-gray-500 mt-1">
              Connectez vos outils externes pour automatiser votre workflow
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={debugStore}
              className="btn-secondary flex items-center gap-2 text-sm"
              title="Debug Store (check console)"
            >
              <Bug size={16} strokeWidth={1.75} />
              Debug
            </button>
            <Badge
              variant={integrationStatus.totalConfigured > 0 ? 'success' : 'warning'}
              size="lg"
            >
              <span className="flex items-center gap-2">
                {integrationStatus.totalConfigured > 0 ? (
                  <CheckCircle size={16} strokeWidth={1.75} />
                ) : (
                  <AlertCircle size={16} strokeWidth={1.75} />
                )}
                {integrationStatus.totalConfigured}/6 configurees
              </span>
            </Badge>
          </div>
        </div>

        {/* Status grid */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-3">
          {sections.map(section => (
            <div
              key={section.id}
              className={`p-3 rounded-xl ${section.configured ? 'bg-emerald-500/10' : 'bg-gray-100'}`}
            >
              <div className="flex items-center gap-2">
                {section.configured ? (
                  <Check size={16} strokeWidth={1.75} className="text-emerald-600" />
                ) : (
                  <X size={16} strokeWidth={1.75} className="text-gray-400" />
                )}
                <span className={`text-xs font-medium ${
                  section.configured ? 'text-emerald-600' : 'text-gray-500'
                }`}>
                  {section.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Saved Message */}
      {savedMessage && (
        <Alert variant="success" title={savedMessage} />
      )}

      {/* Navigation Sections */}
      <Card className="p-2">
        <div className="flex gap-1 flex-wrap">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === section.id
                  ? 'btn-primary'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <section.icon size={18} strokeWidth={1.75} />
              {section.label}
              {section.configured && activeSection !== section.id && (
                <Check size={14} strokeWidth={1.75} className="text-emerald-600" />
              )}
            </button>
          ))}
        </div>
      </Card>

      {/* Section Content */}
      <Card>
        {/* AIRTABLE */}
        {activeSection === 'airtable' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <Database className="text-orange-600" size={24} strokeWidth={1.75} />
                Airtable
              </CardTitle>
              <CardDescription>
                Connectez votre base Airtable pour synchroniser les candidatures.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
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
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez le dans l'URL de votre base (commence par "app")
                </p>
              </FormField>

              <FormField label="Personal Access Token">
                <div className="relative">
                  <Input
                    type={showTokens.airtable ? 'text' : 'password'}
                    value={airtable.apiKey}
                    onChange={(e) => {
                      updateAirtableConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="patXXXXXXXXXXXXXX"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('airtable')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.airtable ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Creez un token sur <a href="https://airtable.com/create/tokens" target="_blank" className="text-primary-600 hover:underline">airtable.com/create/tokens</a>
                </p>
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
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez le dans l'URL de votre table (commence par "tbl")
                </p>
              </FormField>

              {/* Test Connection Button */}
              <div className="flex gap-3">
                <Button
                  onClick={testAirtableConnection}
                  disabled={!airtable.baseId || !airtable.apiKey || isTesting}
                  loading={isTesting}
                  icon={isTesting ? RefreshCw : TestTube}
                >
                  {isTesting ? 'Test en cours...' : 'Tester la connexion'}
                </Button>
              </div>

              {/* Test Result */}
              {testResult && (
                <Alert
                  variant={testResult.success ? 'success' : 'error'}
                  title={testResult.success ? 'Connexion reussie !' : 'Echec de connexion'}
                >
                  <p className="text-sm">{testResult.message}</p>
                  {!testResult.success && testResult.details && (
                    <pre className="mt-2 text-xs bg-red-500/10 p-2 rounded-xl overflow-auto whitespace-pre-wrap">
                      {testResult.details}
                    </pre>
                  )}
                  {testResult.success && testResult.data && testResult.data.length > 0 && (
                    <div className="mt-3 text-sm">
                      <p className="font-medium mb-2">Apercu des donnees :</p>
                      <ul className="list-disc list-inside space-y-1">
                        {testResult.data.map((record, idx) => (
                          <li key={idx}>
                            {record.firstName} {record.lastName} ({record.email})
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </Alert>
              )}
            </CardContent>
          </div>
        )}

        {/* MOODLE */}
        {activeSection === 'moodle' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="text-orange-500" size={24} strokeWidth={1.75} />
                Moodle LMS
              </CardTitle>
              <CardDescription>
                Connectez votre instance Moodle pour envoyer les tests en ligne.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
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
                <p className="text-xs text-gray-500 mt-1">
                  Genere automatiquement depuis l'URL de base
                </p>
              </FormField>

              <FormField label="Token API">
                <div className="relative">
                  <Input
                    type={showTokens.moodle ? 'text' : 'password'}
                    value={moodle.token}
                    onChange={(e) => {
                      updateMoodleConfig({ token: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="Collez votre token Moodle"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('moodle')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.moodle ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Admin - Serveur - Services web - Gerer les jetons
                </p>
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
            </CardContent>
          </div>
        )}

        {/* CODERBYTE */}
        {activeSection === 'coderbyte' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <Code className="text-blue-600" size={24} strokeWidth={1.75} />
                Coderbyte
              </CardTitle>
              <CardDescription>
                Connectez Coderbyte pour envoyer des challenges techniques.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <FormField label="API Key">
                <div className="relative">
                  <Input
                    type={showTokens.coderbyte ? 'text' : 'password'}
                    value={coderbyte.apiKey}
                    onChange={(e) => {
                      updateCoderbyteConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="Votre cle API Coderbyte"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('coderbyte')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.coderbyte ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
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
            </CardContent>
          </div>
        )}

        {/* FORMBRICKS */}
        {activeSection === 'formbricks' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <FileText className="text-purple-600" size={24} strokeWidth={1.75} />
                Formbricks
              </CardTitle>
              <CardDescription>
                Plateforme de formulaires et sondages integree. Creez vos formulaires dans Formbricks et affichez-les directement dans l'application.
              </CardDescription>
            </CardHeader>

            <Alert variant="info" className="mt-4">
              <div className="text-xs">
                <strong>Comment obtenir vos credentials:</strong><br />
                1. Accedez a Formbricks: <a href="http://localhost:3002" target="_blank" className="underline">http://localhost:3002</a><br />
                2. Allez dans Settings - API Keys<br />
                3. Copiez l'Environment ID et creez une API Key<br />
                4. Creez vos surveys et copiez leurs IDs
              </div>
            </Alert>

            <CardContent className="space-y-4">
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
                <p className="text-xs text-gray-500 mt-1">
                  URL de votre instance Formbricks self-hosted
                </p>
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
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans Settings - API Keys de Formbricks
                </p>
              </FormField>

              <FormField label="API Key" required>
                <div className="relative">
                  <Input
                    type={showTokens.formbricks ? 'text' : 'password'}
                    value={formbricks.apiKey}
                    onChange={(e) => {
                      updateFormbricksConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="Generez une API Key dans Formbricks"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('formbricks')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.formbricks ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Utilisee pour recuperer les reponses via l'API
                </p>
              </FormField>

              <div className="pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Survey IDs (optionnel)</h4>
                <p className="text-xs text-gray-500 mb-3">
                  Mappez vos surveys Formbricks aux differents cas d'usage dans l'application.
                </p>

                <div className="space-y-3">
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
                </div>
              </div>
            </CardContent>
          </div>
        )}

        {/* DOCUSEAL */}
        {activeSection === 'docuseal' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <FileSignature className="text-green-600" size={24} strokeWidth={1.75} />
                DocuSeal
              </CardTitle>
              <CardDescription>
                Connectez DocuSeal pour envoyer et signer les contrats electroniquement.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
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
                <p className="text-xs text-gray-500 mt-1">
                  URL de votre instance DocuSeal self-hosted
                </p>
              </FormField>

              <FormField label="API Key">
                <div className="relative">
                  <Input
                    type={showTokens.docuseal ? 'text' : 'password'}
                    value={docuseal.apiKey}
                    onChange={(e) => {
                      updateDocuSealConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="Votre cle API DocuSeal"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('docuseal')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.docuseal ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
              </FormField>
            </CardContent>
          </div>
        )}

        {/* MAILCHIMP */}
        {activeSection === 'mailchimp' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <Mail className="text-yellow-600" size={24} strokeWidth={1.75} />
                Mailchimp
              </CardTitle>
              <CardDescription>
                Connectez Mailchimp pour envoyer des emails en masse aux candidats et etudiants.
              </CardDescription>
            </CardHeader>

            <Alert variant="warning" className="mt-4">
              <div className="text-xs">
                <strong>Comment obtenir vos credentials:</strong><br />
                1. Connectez-vous a <a href="https://mailchimp.com" target="_blank" rel="noopener noreferrer" className="underline">mailchimp.com</a><br />
                2. Allez dans Profile - Extras - API Keys<br />
                3. Creez une nouvelle API Key<br />
                4. Le Server Prefix se trouve dans l'URL (ex: us1, us2, etc.)<br />
                5. L'Audience ID se trouve dans Audience - Settings - Audience name and defaults
              </div>
            </Alert>

            <CardContent className="space-y-4">
              <FormField label="API Key" required>
                <div className="relative">
                  <Input
                    type={showTokens.mailchimp ? 'text' : 'password'}
                    value={mailchimp.apiKey}
                    onChange={(e) => {
                      updateMailchimpConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="Votre cle API Mailchimp"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('mailchimp')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.mailchimp ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Creez une API Key dans Profile - Extras - API Keys
                </p>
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
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans l'URL de votre compte Mailchimp (ex: us1, us2, us19, etc.)
                </p>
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
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans Audience - Settings - Audience name and defaults
                </p>
              </FormField>
            </CardContent>
          </div>
        )}

        {/* Resend Configuration */}
        {activeSection === 'resend' && (
          <div className="space-y-6">
            <CardHeader className="mb-0">
              <CardTitle className="flex items-center gap-2">
                <Mail className="text-purple-600" size={24} strokeWidth={1.75} />
                Resend
              </CardTitle>
              <CardDescription>
                Connectez Resend pour envoyer des emails transactionnels (invitations de signature, notifications, etc.).
              </CardDescription>
            </CardHeader>

            <Alert variant="info" className="mt-4">
              <div className="text-xs">
                <strong>Comment obtenir votre API Key:</strong><br />
                1. Connectez-vous a <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="underline">resend.com</a><br />
                2. Allez dans API Keys dans le menu de gauche<br />
                3. Creez une nouvelle API Key<br />
                4. Copiez la cle (elle ne sera affichee qu'une seule fois)<br />
                <br />
                <strong>Note:</strong> Les domaines d'envoi sont configures directement dans Resend et seront recuperes automatiquement lors de l'envoi d'emails.
              </div>
            </Alert>

            <CardContent className="space-y-4">
              <FormField label="API Key" required>
                <div className="relative">
                  <Input
                    type={showTokens.resend ? 'text' : 'password'}
                    value={resend.apiKey}
                    onChange={(e) => {
                      updateResendConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="pr-10"
                    placeholder="re_xxxxxxxxxxxxxxxxxxxx"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('resend')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.resend ? <EyeOff size={18} strokeWidth={1.75} /> : <Eye size={18} strokeWidth={1.75} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Creez une API Key dans votre dashboard Resend
                </p>
              </FormField>

              {/* Test Connection Button */}
              <div className="flex items-center gap-3 pt-2">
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
                  <div className={`flex items-center gap-2 ${testResult.success ? 'text-emerald-600' : 'text-red-600'}`}>
                    {testResult.success ? <CheckCircle size={18} strokeWidth={1.75} /> : <AlertCircle size={18} strokeWidth={1.75} />}
                    <span className="text-sm">{testResult.message}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </div>
        )}
      </Card>
    </div>
  );
}
