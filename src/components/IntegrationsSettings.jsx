import React, { useState, useEffect } from 'react';
import { useIntegrationsStore } from '../store/integrationsStore';
import {
  Database,
  GraduationCap,
  Code,
  FileText,
  FileSignature,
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
    fillout,
    docuseal,
    updateAirtableConfig,
    updateMoodleConfig,
    updateCoderbyteConfig,
    updateFilloutConfig,
    updateDocuSealConfig,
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
      id: 'fillout',
      label: 'Fillout',
      icon: FileText,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      configured: fillout.configured,
    },
    {
      id: 'docuseal',
      label: 'DocuSeal',
      icon: FileSignature,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      configured: docuseal.configured,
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
                {integrationStatus.totalConfigured}/5 configurées
              </span>
            </div>
          </div>
        </div>

        {/* Status grid */}
        <div className="mt-6 grid grid-cols-5 gap-3">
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

        {/* FILLOUT */}
        {activeSection === 'fillout' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center gap-2">
                <FileText className="text-purple-600" size={24} />
                Fillout
              </h3>
              <p className="text-sm text-gray-600">
                Connectez Fillout pour récupérer automatiquement les soumissions de formulaires.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showTokens.fillout ? 'text' : 'password'}
                    value={fillout.apiKey}
                    onChange={(e) => {
                      updateFilloutConfig({ apiKey: e.target.value });
                      handleSave();
                    }}
                    className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="Votre clé API Fillout"
                  />
                  <button
                    type="button"
                    onClick={() => toggleTokenVisibility('fillout')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showTokens.fillout ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Form ID
                </label>
                <input
                  type="text"
                  value={fillout.formId}
                  onChange={(e) => {
                    updateFilloutConfig({ formId: e.target.value });
                    handleSave();
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="ID de votre formulaire d'admission"
                />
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
      </div>
    </div>
  );
}
