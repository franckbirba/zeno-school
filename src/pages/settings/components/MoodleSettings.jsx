import React, { useState } from 'react';
import { useMoodleStore } from '../../../store/moodleStore';
import { moodleService } from '../../../services/moodleService';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Alert,
  Badge,
  Button,
  FormField,
  Input,
  Textarea,
  Checkbox,
  Tabs,
  Tab,
} from '../../../components/ui';
import {
  Settings,
  Key,
  TestTube,
  Clock,
  Mail,
  Check,
  X,
  RefreshCw,
  Globe,
  FileText,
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
    setSavedMessage('Configuration sauvegardee !');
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
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Settings size={28} strokeWidth={1.75} className="text-primary-600" />
              Configuration Moodle
            </h2>
            <p className="text-gray-500 mt-1">
              Parametres d'integration avec Moodle LMS pour les tests d'admission
            </p>
          </div>
          <Badge variant={configStatus.configured ? 'success' : 'warning'} size="lg">
            {configStatus.configured ? 'Configure' : 'Configuration incomplete'}
          </Badge>
        </div>

        {/* Status detaille */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          <div className={`p-4 rounded-xl ${
            configStatus.hasToken ? 'bg-emerald-500/10' : 'bg-gray-100'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasToken ? (
                <Check size={18} strokeWidth={1.75} className="text-emerald-600" />
              ) : (
                <X size={18} strokeWidth={1.75} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasToken ? 'text-emerald-600' : 'text-gray-500'
              }`}>
                Token API
              </span>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${
            configStatus.hasEnglishTest ? 'bg-emerald-500/10' : 'bg-gray-100'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasEnglishTest ? (
                <Check size={18} strokeWidth={1.75} className="text-emerald-600" />
              ) : (
                <X size={18} strokeWidth={1.75} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasEnglishTest ? 'text-emerald-600' : 'text-gray-500'
              }`}>
                Test Anglais
              </span>
            </div>
          </div>
          <div className={`p-4 rounded-xl ${
            configStatus.hasTechnicalTest ? 'bg-emerald-500/10' : 'bg-gray-100'
          }`}>
            <div className="flex items-center gap-2">
              {configStatus.hasTechnicalTest ? (
                <Check size={18} strokeWidth={1.75} className="text-emerald-600" />
              ) : (
                <X size={18} strokeWidth={1.75} className="text-gray-400" />
              )}
              <span className={`text-sm font-medium ${
                configStatus.hasTechnicalTest ? 'text-emerald-600' : 'text-gray-500'
              }`}>
                Test Technique
              </span>
            </div>
          </div>
        </div>
      </Card>

      {/* Saved Message */}
      {savedMessage && (
        <Alert variant="success" title={savedMessage} />
      )}

      {/* Navigation Sections */}
      <Card className="p-2">
        <div className="flex gap-1">
          {sections.map(section => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeSection === section.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <section.icon size={18} strokeWidth={1.75} />
              {section.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Section Content */}
      <Card>
        {/* API Configuration */}
        {activeSection === 'api' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Connexion API Moodle</h3>
              <p className="text-sm text-gray-500">
                Configurez les parametres de connexion a votre instance Moodle.
              </p>
            </div>

            <div className="space-y-4">
              <FormField label="URL de base Moodle">
                <Input
                  type="url"
                  value={config.baseUrl}
                  onChange={(e) => handleSave(() => updateApiConfig({ baseUrl: e.target.value }))}
                  placeholder="http://localhost:8080"
                />
              </FormField>

              <FormField label="URL de l'API Moodle">
                <Input
                  type="url"
                  value={config.apiUrl}
                  onChange={(e) => handleSave(() => updateApiConfig({ apiUrl: e.target.value }))}
                  placeholder="http://localhost:8080/webservice/rest/server.php"
                />
              </FormField>

              <FormField label="Token API">
                <Input
                  type="password"
                  value={config.token}
                  onChange={(e) => handleSave(() => updateApiConfig({ token: e.target.value }))}
                  placeholder="Entrez le token API Moodle"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Generez un token depuis Admin &gt; Plugins &gt; Web services &gt; Gerer les jetons
                </p>
              </FormField>

              <div className="flex gap-3">
                <Button
                  onClick={testConnection}
                  disabled={!config.token || isTesting}
                  icon={isTesting ? RefreshCw : TestTube}
                  loading={isTesting}
                >
                  {isTesting ? 'Test en cours...' : 'Tester la connexion'}
                </Button>
              </div>

              {testResult && (
                <Alert
                  variant={testResult.success ? 'success' : 'error'}
                  title={testResult.success ? 'Connexion reussie !' : 'Echec de connexion'}
                >
                  {testResult.success && testResult.data && (
                    <span>Connecte a : {testResult.data.sitename || 'Moodle'}</span>
                  )}
                  {testResult.error && <span>{testResult.error}</span>}
                </Alert>
              )}
            </div>
          </div>
        )}

        {/* Tests Configuration */}
        {activeSection === 'tests' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Configuration des Tests</h3>
              <p className="text-sm text-gray-500">
                Parametrez les tests d'anglais et technique pour les candidats.
              </p>
            </div>

            {/* Test Anglais */}
            <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <Globe size={18} strokeWidth={1.75} className="text-primary-600" />
                Test d'Anglais
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="ID du Quiz Moodle">
                  <Input
                    type="text"
                    value={testConfig.english.testId}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { testId: e.target.value }))}
                    placeholder="Ex: 42"
                  />
                </FormField>

                <FormField label="Score de reussite (%)">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={testConfig.english.passingScore}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { passingScore: parseInt(e.target.value) }))}
                  />
                </FormField>

                <FormField label="Duree (minutes)">
                  <Input
                    type="number"
                    value={testConfig.english.duration}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { duration: parseInt(e.target.value) }))}
                  />
                </FormField>

                <FormField label="Nombre de questions">
                  <Input
                    type="number"
                    value={testConfig.english.questions}
                    onChange={(e) => handleSave(() => updateTestConfig('english', { questions: parseInt(e.target.value) }))}
                  />
                </FormField>
              </div>
            </div>

            {/* Test Technique */}
            <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
              <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                Test Technique
              </h4>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="ID du Quiz Moodle">
                  <Input
                    type="text"
                    value={testConfig.technical.testId}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { testId: e.target.value }))}
                    placeholder="Ex: 43"
                  />
                </FormField>

                <FormField label="Score de reussite (%)">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={testConfig.technical.passingScore}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { passingScore: parseInt(e.target.value) }))}
                  />
                </FormField>

                <FormField label="Duree (minutes)">
                  <Input
                    type="number"
                    value={testConfig.technical.duration}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { duration: parseInt(e.target.value) }))}
                  />
                </FormField>

                <FormField label="Nombre de questions">
                  <Input
                    type="number"
                    value={testConfig.technical.questions}
                    onChange={(e) => handleSave(() => updateTestConfig('technical', { questions: parseInt(e.target.value) }))}
                  />
                </FormField>
              </div>
            </div>
          </div>
        )}

        {/* Reminders Configuration */}
        {activeSection === 'reminders' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Relances Automatiques</h3>
              <p className="text-sm text-gray-500">
                Configurez les delais de relance pour les candidats qui n'ont pas complete leurs tests.
              </p>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <Checkbox
                id="autoSend"
                checked={reminderConfig.autoSend}
                onChange={(e) => handleSave(() => updateReminderConfig({ autoSend: e.target.checked }))}
                label="Activer les relances automatiques"
              />
            </div>

            <div className="space-y-3">
              {reminderConfig.delays.map((delay, index) => (
                <div key={index} className="bg-gray-50 rounded-2xl p-6">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2">
                      <FormField label="Libelle">
                        <Input
                          type="text"
                          value={delay.label}
                          onChange={(e) => {
                            const newDelays = [...reminderConfig.delays];
                            newDelays[index].label = e.target.value;
                            handleSave(() => updateReminderConfig({ delays: newDelays }));
                          }}
                        />
                      </FormField>
                    </div>
                    <FormField label="Delai (heures)">
                      <Input
                        type="number"
                        value={delay.hours}
                        onChange={(e) => {
                          const newDelays = [...reminderConfig.delays];
                          newDelays[index].hours = parseInt(e.target.value);
                          handleSave(() => updateReminderConfig({ delays: newDelays }));
                        }}
                      />
                    </FormField>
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
              <h3 className="text-lg font-semibold text-gray-900 mb-1">Templates d'Emails</h3>
              <p className="text-sm text-gray-500">
                Personnalisez les emails envoyes aux candidats. Variables disponibles: {'{{firstName}}'}, {'{{lastName}}'}, etc.
              </p>
            </div>

            {Object.entries(emailTemplates).map(([key, template]) => (
              <div key={key} className="bg-gray-50 rounded-2xl p-6 space-y-4">
                <h4 className="font-semibold text-gray-900 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </h4>

                <FormField label="Objet">
                  <Input
                    type="text"
                    value={template.subject}
                    onChange={(e) => handleSave(() => updateEmailTemplate(key, { subject: e.target.value }))}
                  />
                </FormField>

                <FormField label="Corps du message">
                  <Textarea
                    value={template.body}
                    onChange={(e) => handleSave(() => updateEmailTemplate(key, { body: e.target.value }))}
                    rows={8}
                    className="font-mono text-sm"
                  />
                </FormField>
              </div>
            ))}
          </div>
        )}

        {/* Reset Button */}
        <div className="pt-6 mt-6 border-t border-gray-100 flex justify-between items-center">
          <Button
            variant="danger-ghost"
            icon={RefreshCw}
            onClick={() => {
              if (confirm('Etes-vous sur de vouloir reinitialiser toute la configuration ?')) {
                resetConfig();
                setSavedMessage('Configuration reinitialisee');
                setTimeout(() => setSavedMessage(''), 3000);
              }
            }}
          >
            Reinitialiser la configuration
          </Button>
        </div>
      </Card>
    </div>
  );
}
