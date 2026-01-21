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
  Save,
  TestTube,
  RefreshCw,
  Bug,
} from 'lucide-react';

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

  const handleSave = (message = 'Configuration sauvegardée !') => {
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

      // Tester avec le table ID configuré ou 'Candidates' par défaut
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
        message: `Connexion réussie ! ${data.length} enregistrement(s) trouvé(s) dans la table "${tableId}".`,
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
      bgColor: 'bg-orange-50',
      configured: airtable.configured,
    },
    {
      id: 'moodle',
      label: 'Moodle',
      icon: GraduationCap,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
      configured: moodle.configured,
    },
    {
      id: 'coderbyte',
      label: 'Coderbyte',
      icon: Code,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      configured: coderbyte.configured,
    },
    {
      id: 'formbricks',
      label: 'Formbricks',
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      configured: formbricks.configured,
    },
    {
      id: 'docuseal',
      label: 'DocuSeal',
      icon: FileSignature,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      configured: docuseal.configured,
    },
    {
      id: 'mailchimp',
      label: 'Mailchimp',
      icon: Mail,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      configured: mailchimp.configured,
    },
    {
      id: 'resend',
      label: 'Resend',
      icon: Mail,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      configured: resend.configured,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header avec statut */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Database className="text-primary-600" size={28} />
              Configuration des Intégrations
            </h2>
            <p className="text-gray-600 mt-1">
              Connectez vos outils externes pour automatiser votre workflow
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={debugStore}
              className="px-3 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 flex items-center gap-2 text-sm transition-colors"
              title="Debug Store (check console)"
            >
              <Bug size={16} />
              Debug
            </button>
            <div className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              integrationStatus.totalConfigured > 0
                ? 'bg-green-50 text-green-700'
                : 'bg-amber-50 text-amber-700'
            }`}>
              {integrationStatus.totalConfigured > 0 ? (
                <CheckCircle size={18} />
              ) : (
                <AlertCircle size={18} />
              )}
              <span className="font-medium">
                {integrationStatus.totalConfigured}/6 configurées
              </span>
            </div>
          </div>
        </div>

        {/* Status grid */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {sections.map(section => (
            <div
              key={section.id}
              className={`p-3 rounded-xl ${section.configured ? 'bg-green-50' : 'bg-gray-50'}`}
            >
              <div className="flex items-center gap-2">
                {section.configured ? (
                  <Check size={16} className="text-green-600" />
                ) : (
                  <X size={16} className="text-gray-400" />
                )}
                <span className={`text-xs font-medium ${
                  section.configured ? 'text-green-700' : 'text-gray-500'
                }`}>
                  {section.label}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Saved Message */}
      {savedMessage && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <CheckCircle size={18} />
          <span className="font-medium">{savedMessage}</span>
        </div>
      )}

      {/* Navigation Sections */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
        <div className="flex gap-1">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === section.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <section.icon size={18} />
              {section.label}
              {section.configured && activeSection !== section.id && (
                <Check size={14} className="text-green-600" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Section Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">

        {/* AIRTABLE */}
        {activeSection === 'airtable' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Database className="text-orange-600" size={24} />
                Airtable
              </h3>
              <p className="text-sm text-gray-600">
                Connectez votre base Airtable pour synchroniser les candidatures.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base ID
                </label>
                <input
                  type="text"
                  value={airtable.baseId}
                  onChange={(e) => {
                    updateAirtableConfig({ baseId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="appXXXXXXXXXXXXXX"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez le dans l'URL de votre base (commence par "app")
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Personal Access Token
                </label>
                <div className="relative">
                  <input
                    type={showTokens.airtable ? 'text' : 'password'}
                    value={airtable.apiKey}
                    onChange={(e) => {
                      updateAirtableConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="patXXXXXXXXXXXXXX"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('airtable')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.airtable ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Créez un token sur <a href="https://airtable.com/create/tokens" target="_blank" className="text-primary-600 hover:underline">airtable.com/create/tokens</a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Table ID (optionnel)
                </label>
                <input
                  type="text"
                  value={airtable.tableId}
                  onChange={(e) => {
                    updateAirtableConfig({ tableId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="tblXXXXXXXXXXXXXX"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez le dans l'URL de votre table (commence par "tbl")
                </p>
              </div>

              {/* Test Connection Button */}
              <div className="flex gap-3">
                <button
                  onClick={testAirtableConnection}
                  disabled={!airtable.baseId || !airtable.apiKey || isTesting}
                  className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                >
                  {isTesting ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Test en cours...
                    </>
                  ) : (
                    <>
                      <TestTube size={18} />
                      Tester la connexion
                    </>
                  )}
                </button>
              </div>

              {/* Test Result */}
              {testResult && (
                <div className={`p-4 rounded-lg ${
                  testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                }`}>
                  <div className="flex items-start gap-3">
                    {testResult.success ? (
                      <CheckCircle size={20} className="text-green-600 mt-0.5" />
                    ) : (
                      <AlertCircle size={20} className="text-red-600 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className={`font-medium ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
                        {testResult.success ? 'Connexion réussie !' : 'Échec de connexion'}
                      </p>
                      <p className={`text-sm mt-1 ${testResult.success ? 'text-green-600' : 'text-red-600'}`}>
                        {testResult.message}
                      </p>
                      {!testResult.success && testResult.details && (
                        <pre className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded overflow-auto whitespace-pre-wrap">
                          {testResult.details}
                        </pre>
                      )}
                      {testResult.success && testResult.data && testResult.data.length > 0 && (
                        <div className="mt-3 text-sm text-green-700">
                          <p className="font-medium mb-2">Aperçu des données :</p>
                          <ul className="list-disc list-inside space-y-1">
                            {testResult.data.map((record, idx) => (
                              <li key={idx}>
                                {record.firstName} {record.lastName} ({record.email})
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MOODLE */}
        {activeSection === 'moodle' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <GraduationCap className="text-orange-500" size={24} />
                Moodle LMS
              </h3>
              <p className="text-sm text-gray-600">
                Connectez votre instance Moodle pour envoyer les tests en ligne.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de base Moodle
                </label>
                <input
                  type="url"
                  value={moodle.baseUrl}
                  onChange={(e) => {
                    const baseUrl = e.target.value;
                    const apiUrl = baseUrl ? `${baseUrl}/webservice/rest/server.php` : '';
                    updateMoodleConfig({ baseUrl, apiUrl });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="https://moodle.epitech.ci"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de l'API
                </label>
                <input
                  type="url"
                  value={moodle.apiUrl}
                  onChange={(e) => {
                    updateMoodleConfig({ apiUrl: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-gray-50"
                  placeholder="https://moodle.epitech.ci/webservice/rest/server.php"
                  readOnly
                />
                <p className="text-xs text-gray-500 mt-1">
                  Généré automatiquement depuis l'URL de base
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token API
                </label>
                <div className="relative">
                  <input
                    type={showTokens.moodle ? 'text' : 'password'}
                    value={moodle.token}
                    onChange={(e) => {
                      updateMoodleConfig({ token: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Collez votre token Moodle"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('moodle')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.moodle ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Admin → Serveur → Services web → Gérer les jetons
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Course ID (optionnel)
                </label>
                <input
                  type="text"
                  value={moodle.courseId}
                  onChange={(e) => {
                    updateMoodleConfig({ courseId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="2"
                />
              </div>
            </div>
          </div>
        )}

        {/* CODERBYTE */}
        {activeSection === 'coderbyte' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Code className="text-blue-600" size={24} />
                Coderbyte
              </h3>
              <p className="text-sm text-gray-600">
                Connectez Coderbyte pour envoyer des challenges techniques.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showTokens.coderbyte ? 'text' : 'password'}
                    value={coderbyte.apiKey}
                    onChange={(e) => {
                      updateCoderbyteConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Votre clé API Coderbyte"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('coderbyte')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.coderbyte ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Organization ID
                </label>
                <input
                  type="text"
                  value={coderbyte.organizationId}
                  onChange={(e) => {
                    updateCoderbyteConfig({ organizationId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Votre Organization ID"
                />
              </div>
            </div>
          </div>
        )}

        {/* FORMBRICKS */}
        {activeSection === 'formbricks' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FileText className="text-purple-600" size={24} />
                Formbricks
              </h3>
              <p className="text-sm text-gray-600">
                Plateforme de formulaires et sondages intégrée. Créez vos formulaires dans Formbricks et affichez-les directement dans l'application.
              </p>
              <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-xs text-purple-800">
                  <strong>Comment obtenir vos credentials:</strong><br />
                  1. Accédez à Formbricks: <a href="http://localhost:3002" target="_blank" className="underline">http://localhost:3002</a><br />
                  2. Allez dans Settings → API Keys<br />
                  3. Copiez l'Environment ID et créez une API Key<br />
                  4. Créez vos surveys et copiez leurs IDs
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de base Formbricks
                </label>
                <input
                  type="url"
                  value={formbricks.baseUrl}
                  onChange={(e) => {
                    updateFormbricksConfig({ baseUrl: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="http://localhost:3002"
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL de votre instance Formbricks self-hosted
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Environment ID *
                </label>
                <input
                  type="text"
                  value={formbricks.environmentId}
                  onChange={(e) => {
                    updateFormbricksConfig({ environmentId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="cmk7hnesz0009mr017rm5utdk"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans Settings → API Keys de Formbricks
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key *
                </label>
                <div className="relative">
                  <input
                    type={showTokens.formbricks ? 'text' : 'password'}
                    value={formbricks.apiKey}
                    onChange={(e) => {
                      updateFormbricksConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Générez une API Key dans Formbricks"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('formbricks')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.formbricks ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Utilisée pour récupérer les réponses via l'API
                </p>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3">Survey IDs (optionnel)</h4>
                <p className="text-xs text-gray-600 mb-3">
                  Mappez vos surveys Formbricks aux différents cas d'usage dans l'application.
                </p>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Formulaire d'admission
                    </label>
                    <input
                      type="text"
                      value={formbricks.surveyIds?.admission || ''}
                      onChange={(e) => {
                        updateFormbricksConfig({
                          surveyIds: { ...formbricks.surveyIds, admission: e.target.value }
                        });
                        handleSave();
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="ID du survey pour les candidatures"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Satisfaction étudiants
                    </label>
                    <input
                      type="text"
                      value={formbricks.surveyIds?.satisfaction || ''}
                      onChange={(e) => {
                        updateFormbricksConfig({
                          surveyIds: { ...formbricks.surveyIds, satisfaction: e.target.value }
                        });
                        handleSave();
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="ID du survey de satisfaction"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      Feedback général
                    </label>
                    <input
                      type="text"
                      value={formbricks.surveyIds?.feedback || ''}
                      onChange={(e) => {
                        updateFormbricksConfig({
                          surveyIds: { ...formbricks.surveyIds, feedback: e.target.value }
                        });
                        handleSave();
                      }}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="ID du survey de feedback"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DOCUSEAL */}
        {activeSection === 'docuseal' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FileSignature className="text-green-600" size={24} />
                DocuSeal
              </h3>
              <p className="text-sm text-gray-600">
                Connectez DocuSeal pour envoyer et signer les contrats électroniquement.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de base DocuSeal
                </label>
                <input
                  type="url"
                  value={docuseal.baseUrl}
                  onChange={(e) => {
                    updateDocuSealConfig({ baseUrl: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="https://docuseal.yourdomain.com"
                />
                <p className="text-xs text-gray-500 mt-1">
                  URL de votre instance DocuSeal self-hosted
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showTokens.docuseal ? 'text' : 'password'}
                    value={docuseal.apiKey}
                    onChange={(e) => {
                      updateDocuSealConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Votre clé API DocuSeal"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('docuseal')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.docuseal ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MAILCHIMP */}
        {activeSection === 'mailchimp' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Mail className="text-yellow-600" size={24} />
                Mailchimp
              </h3>
              <p className="text-sm text-gray-600">
                Connectez Mailchimp pour envoyer des emails en masse aux candidats et étudiants.
              </p>
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-xs text-yellow-800">
                  <strong>Comment obtenir vos credentials:</strong><br />
                  1. Connectez-vous à <a href="https://mailchimp.com" target="_blank" rel="noopener noreferrer" className="underline">mailchimp.com</a><br />
                  2. Allez dans Profile → Extras → API Keys<br />
                  3. Créez une nouvelle API Key<br />
                  4. Le Server Prefix se trouve dans l'URL (ex: us1, us2, etc.)<br />
                  5. L'Audience ID se trouve dans Audience → Settings → Audience name and defaults
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key *
                </label>
                <div className="relative">
                  <input
                    type={showTokens.mailchimp ? 'text' : 'password'}
                    value={mailchimp.apiKey}
                    onChange={(e) => {
                      updateMailchimpConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Votre clé API Mailchimp"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('mailchimp')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.mailchimp ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Créez une API Key dans Profile → Extras → API Keys
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Server Prefix *
                </label>
                <input
                  type="text"
                  value={mailchimp.serverPrefix}
                  onChange={(e) => {
                    updateMailchimpConfig({ serverPrefix: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="us1"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans l'URL de votre compte Mailchimp (ex: us1, us2, us19, etc.)
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Audience ID *
                </label>
                <input
                  type="text"
                  value={mailchimp.audienceId}
                  onChange={(e) => {
                    updateMailchimpConfig({ audienceId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="a1b2c3d4e5"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Trouvez-le dans Audience → Settings → Audience name and defaults
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Resend Configuration */}
        {activeSection === 'resend' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <Mail className="text-purple-600" size={24} />
                Resend
              </h3>
              <p className="text-sm text-gray-600">
                Connectez Resend pour envoyer des emails transactionnels (invitations de signature, notifications, etc.).
              </p>
              <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-xs text-purple-800">
                  <strong>Comment obtenir votre API Key:</strong><br />
                  1. Connectez-vous à <a href="https://resend.com" target="_blank" rel="noopener noreferrer" className="underline">resend.com</a><br />
                  2. Allez dans API Keys dans le menu de gauche<br />
                  3. Créez une nouvelle API Key<br />
                  4. Copiez la clé (elle ne sera affichée qu'une seule fois)<br />
                  <br />
                  <strong>Note:</strong> Les domaines d'envoi sont configurés directement dans Resend et seront récupérés automatiquement lors de l'envoi d'emails.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key *
                </label>
                <div className="relative">
                  <input
                    type={showTokens.resend ? 'text' : 'password'}
                    value={resend.apiKey}
                    onChange={(e) => {
                      updateResendConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="re_xxxxxxxxxxxxxxxxxxxx"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('resend')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.resend ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Créez une API Key dans votre dashboard Resend
                </p>
              </div>

              {/* Test Connection Button */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={async () => {
                    if (!resend.apiKey) {
                      alert('Veuillez entrer une API Key');
                      return;
                    }
                    setIsTesting(true);
                    setTestResult(null);
                    try {
                      const response = await fetch(`${getApiUrl()}/api/resend/domains`);
                      const data = await response.json();
                      if (data.success && data.domains.length > 0) {
                        setTestResult({
                          success: true,
                          message: `Connexion réussie! ${data.domains.length} domaine(s) vérifié(s) trouvé(s): ${data.domains.map(d => d.name).join(', ')}`,
                        });
                      } else {
                        setTestResult({
                          success: false,
                          message: 'Aucun domaine vérifié trouvé. Veuillez configurer un domaine dans Resend.',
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
                  className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <TestTube size={16} />
                  {isTesting ? 'Test en cours...' : 'Tester la connexion'}
                </button>

                {testResult && (
                  <div className={`flex items-center gap-2 ${testResult.success ? 'text-green-600' : 'text-red-600'}`}>
                    {testResult.success ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                    <span className="text-sm">{testResult.message}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
