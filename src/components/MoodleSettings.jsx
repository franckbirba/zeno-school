import React, { useState } from 'react';
import { useMoodleStore } from '../store/moodleStore';
import { moodleService } from '../services/moodleService';
import {
  Settings,
  Key,
  TestTube,
  Clock,
  Mail,
  Check,
  X,
  AlertCircle,
  CheckCircle,
  Save,
  RefreshCw,
  Plus,
  Trash2,
} from 'lucide-react';

export default function MoodleSettings() {
  const {
    config,
    testConfig,
    reminderConfig,
    emailTemplates,
    updateApiConfig,
    updateTestConfig,
    updateReminderConfig,
    updateEmailTemplate,
    getConfigStatus,
    resetConfig,
  } = useMoodleStore();

  const [activeSection, setActiveSection] = useState('api');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [savedMessage, setSavedMessage] = useState('');

  // Test de connexion Moodle
  const testConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const service = moodleService;
      const result = await service.call('core_webservice_get_site_info');
      setTestResult({ success: true, data: result });
    } catch (error) {
      setTestResult({ success: false, error: error.message });
    } finally {
      setIsTesting(false);
    }
  };

  // Sauvegarder et afficher message
  const handleSave = (callback) => {
    callback();
    setSavedMessage('Configuration sauvegardée !');
    setTimeout(() => setSavedMessage(''), 3000);
  };

  // Sections de navigation
  const sections = [
    { id: 'api', label: 'Connexion API', icon: Key },
    { id: 'tests', label: 'Configuration Tests', icon: TestTube },
    { id: 'reminders', label: 'Relances Auto', icon: Clock },
    { id: 'emails', label: 'Templates Emails', icon: Mail },
  ];

  const configStatus = getConfigStatus();

  return (
    <div className="space-y-6">
      {/* Header avec statut */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Settings className="text-primary-600" size={28} />
              Configuration Moodle
            </h2>
            <p className="text-gray-600 mt-1">
              Paramètres d'intégration avec Moodle LMS pour les tests d'admission
            </p>
          </div>
          <div className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
            configStatus.configured
              ? 'bg-green-50 text-green-700'
              : 'bg-amber-50 text-amber-700'
          }`}>
            {configStatus.configured ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            <span className="font-medium">
              {configStatus.configured ? 'Configuré' : 'Configuration incomplète'}
            </span>
          </div>
        </div>

        {/* Status détaillé */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className={`p-4 rounded-xl ${
            configStatus.hasToken ? 'bg-green-50' : 'bg-gray-50'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasToken ? (
                <Check size={18} className="text-green-600" />
              ) : (
                <X size={18} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasToken ? 'text-green-700' : 'text-gray-500'
              }`}>
                Token API
              </span>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${
            configStatus.hasEnglishTest ? 'bg-green-50' : 'bg-gray-50'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasEnglishTest ? (
                <Check size={18} className="text-green-600" />
              ) : (
                <X size={18} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasEnglishTest ? 'text-green-700' : 'text-gray-500'
              }`}>
                Test Anglais
              </span>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${
            configStatus.hasTechnicalTest ? 'bg-green-50' : 'bg-gray-50'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasTechnicalTest ? (
                <Check size={18} className="text-green-600" />
              ) : (
                <X size={18} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasTechnicalTest ? 'text-green-700' : 'text-gray-500'
              }`}>
                Test Technique
              </span>
            </div>
          </div>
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
            </button>
          ))}
        </div>
      </div>

      {/* Section Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {/* API Configuration */}
        {activeSection === 'api' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Connexion API Moodle</h3>
              <p className="text-sm text-gray-600 mb-6">
                Configurez les paramètres de connexion à votre instance Moodle.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de base Moodle
                </label>
                <input
                  type="url"
                  value={config.baseUrl}
                  onChange={(e) => handleSave(() => updateApiConfig({ baseUrl: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="http://localhost:8080"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de l'API Moodle
                </label>
                <input
                  type="url"
                  value={config.apiUrl}
                  onChange={(e) => handleSave(() => updateApiConfig({ apiUrl: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="http://localhost:8080/webservice/rest/server.php"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Token API
                </label>
                <input
                  type="password"
                  value={config.token}
                  onChange={(e) => handleSave(() => updateApiConfig({ token: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  placeholder="Entrez le token API Moodle"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Générez un token depuis Admin &gt; Plugins &gt; Web services &gt; Gérer les jetons
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={testConnection}
                  disabled={!config.token || isTesting}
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
                      {testResult.success && testResult.data && (
                        <p className="text-sm text-green-600 mt-1">
                          Connecté à : {testResult.data.sitename || 'Moodle'}
                        </p>
                      )}
                      {testResult.error && (
                        <p className="text-sm text-red-600 mt-1">
                          {testResult.error}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tests Configuration */}
        {activeSection === 'tests' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration des Tests</h3>
              <p className="text-sm text-gray-600 mb-6">
                Paramétrez les tests d'anglais et technique pour les candidats.
              </p>
            </div>

            {/* Test Anglais */}
            <div className="p-6 border border-gray-200 rounded-xl space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                🇬🇧 Test d'Anglais
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ID du Quiz Moodle
                  </label>
                  <input
                    type="text"
                    value={testConfig.english.testId}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { testId: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Ex: 42"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Score de réussite (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={testConfig.english.passingScore}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { passingScore: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durée (minutes)
                  </label>
                  <input
                    type="number"
                    value={testConfig.english.duration}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { duration: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de questions
                  </label>
                  <input
                    type="number"
                    value={testConfig.english.questions}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { questions: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>

            {/* Test Technique */}
            <div className="p-6 border border-gray-200 rounded-xl space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                💻 Test Technique
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ID du Quiz Moodle
                  </label>
                  <input
                    type="text"
                    value={testConfig.technical.testId}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { testId: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Ex: 43"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Score de réussite (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={testConfig.technical.passingScore}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { passingScore: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Durée (minutes)
                  </label>
                  <input
                    type="number"
                    value={testConfig.technical.duration}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { duration: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre de questions
                  </label>
                  <input
                    type="number"
                    value={testConfig.technical.questions}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { questions: parseInt(e.target.value) }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reminders Configuration */}
        {activeSection === 'reminders' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Relances Automatiques</h3>
              <p className="text-sm text-gray-600 mb-6">
                Configurez les délais de relance pour les candidats qui n'ont pas complété leurs tests.
              </p>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <input
                type="checkbox"
                id="autoSend"
                checked={reminderConfig.autoSend}
                onChange={(e) => handleSave(() => updateReminderConfig({ autoSend: e.target.checked }))}
                className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
              />
              <label htmlFor="autoSend" className="text-sm font-medium text-gray-700">
                Activer les relances automatiques
              </label>
            </div>

            <div className="space-y-3">
              {reminderConfig.delays.map((delay, index) => (
                <div key={index} className="p-4 border border-gray-200 rounded-xl">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Libellé
                      </label>
                      <input
                        type="text"
                        value={delay.label}
                        onChange={(e) => {
                          const newDelays = [...reminderConfig.delays];
                          newDelays[index].label = e.target.value;
                          handleSave(() => updateReminderConfig({ delays: newDelays }));
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Délai (heures)
                      </label>
                      <input
                        type="number"
                        value={delay.hours}
                        onChange={(e) => {
                          const newDelays = [...reminderConfig.delays];
                          newDelays[index].hours = parseInt(e.target.value);
                          handleSave(() => updateReminderConfig({ delays: newDelays }));
                        }}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Email Templates */}
        {activeSection === 'emails' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Templates d'Emails</h3>
              <p className="text-sm text-gray-600 mb-6">
                Personnalisez les emails envoyés aux candidats. Variables disponibles: {'{{firstName}}'}, {'{{lastName}}'}, etc.
              </p>
            </div>

            {Object.entries(emailTemplates).map(([key, template]) => (
              <div key={key} className="p-6 border border-gray-200 rounded-xl space-y-4">
                <h4 className="font-semibold text-gray-900 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </h4>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Objet
                  </label>
                  <input
                    type="text"
                    value={template.subject}
                    onChange={(e) => handleSave(() => updateEmailTemplate(key, { subject: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Corps du message
                  </label>
                  <textarea
                    value={template.body}
                    onChange={(e) => handleSave(() => updateEmailTemplate(key, { body: e.target.value }))}
                    rows={8}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 font-mono text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Reset Button */}
        <div className="pt-6 border-t border-gray-200 flex justify-between items-center">
          <button
            onClick={() => {
              if (confirm('Êtes-vous sûr de vouloir réinitialiser toute la configuration ?')) {
                resetConfig();
                setSavedMessage('Configuration réinitialisée');
                setTimeout(() => setSavedMessage(''), 3000);
              }
            }}
            className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw size={18} />
            Réinitialiser la configuration
          </button>
        </div>
      </div>
    </div>
  );
}
