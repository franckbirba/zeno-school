import { useState, useEffect } from 'react';
import { useAdmissionsStore } from '../store/admissionsStore';
import {
  Users,
  FileText,
  Calendar,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  FileCheck,
  Code,
  GraduationCap,
  FileSignature,
} from 'lucide-react';

const TABS = [
  { id: 'pipeline', label: 'Pipeline', icon: Users },
  { id: 'tests', label: 'Tests en ligne', icon: Code },
  { id: 'interviews', label: 'Entretiens', icon: Calendar },
  { id: 'contracts', label: 'Contrats', icon: FileSignature },
  { id: 'integrations', label: 'Intégrations', icon: Settings },
];

export default function AdmissionsV2() {
  const [activeTab, setActiveTab] = useState('pipeline');
  const [syncLoading, setSyncLoading] = useState(false);

  const {
    candidates,
    onlineTests,
    interviews,
    contracts,
    contractTemplates,
    getAdmissionStats,
    syncFromAirtable,
    syncFromFillout,
    sendMoodleTest,
    sendCoderbyteChallenge,
    syncTestResults,
    scheduleInterview,
    sendDocuSealContract,
    syncContractStatus,
    loadDocuSealTemplates,
  } = useAdmissionsStore();

  const stats = getAdmissionStats();

  const handleSyncAirtable = async () => {
    setSyncLoading(true);
    try {
      const count = await syncFromAirtable();
      console.log(`${count} candidats synchronisés depuis Airtable`);
    } catch (error) {
      console.log(`Erreur de synchronisation: ${error.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  const handleSyncFillout = async () => {
    setSyncLoading(true);
    try {
      const formId = prompt('Entrez l\'ID du formulaire Fillout:');
      if (!formId) return;

      const count = await syncFromFillout(formId);
      console.log(`${count} nouvelles soumissions importées depuis Fillout`);
    } catch (error) {
      console.log(`Erreur de synchronisation: ${error.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Admissions</h1>
            <p className="text-sm text-gray-600 mt-1">
              Pipeline complet avec tests en ligne, entretiens et signature de contrats
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSyncAirtable}
              disabled={syncLoading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncLoading ? 'animate-spin' : ''}`} />
              Sync Airtable
            </button>
            <button
              onClick={handleSyncFillout}
              disabled={syncLoading}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Import Fillout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-blue-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Total</p>
                <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-green-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">Acceptés</p>
                <p className="text-2xl font-bold text-green-900">{stats.byStatus.accepted}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Tests en cours</p>
                <p className="text-2xl font-bold text-purple-900">{stats.byStatus.test_scheduled}</p>
              </div>
              <Code className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-orange-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Entretiens</p>
                <p className="text-2xl font-bold text-orange-900">{stats.upcomingInterviews}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="bg-indigo-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-600 font-medium">Contrats en attente</p>
                <p className="text-2xl font-bold text-indigo-900">{stats.pendingContracts}</p>
              </div>
              <FileCheck className="w-8 h-8 text-indigo-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex items-center gap-1">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        {activeTab === 'pipeline' && <PipelineView candidates={candidates} />}
        {activeTab === 'tests' && (
          <TestsView
            tests={onlineTests}
            candidates={candidates}
            onSendMoodleTest={sendMoodleTest}
            onSendCoderbyte={sendCoderbyteChallenge}
            onSyncResults={syncTestResults}
          />
        )}
        {activeTab === 'interviews' && (
          <InterviewsView
            interviews={interviews}
            candidates={candidates}
            onSchedule={scheduleInterview}
          />
        )}
        {activeTab === 'contracts' && (
          <ContractsView
            contracts={contracts}
            candidates={candidates}
            templates={contractTemplates}
            onSendContract={sendDocuSealContract}
            onSyncStatus={syncContractStatus}
            onLoadTemplates={loadDocuSealTemplates}
          />
        )}
        {activeTab === 'integrations' && <IntegrationsView />}
      </div>
    </div>
  );
}

// ===== SUB-COMPONENTS =====

function PipelineView({ candidates }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-4">Pipeline de candidatures</h2>
      <p className="text-gray-600">Vue Kanban avec statuts Lead → Test → Entretien → Contrat → Accepté</p>
      <div className="mt-4 bg-white rounded-xl p-8 text-center text-gray-500">
        <p>Utilisez l'ancien module Admissions pour la vue Kanban</p>
        <p className="text-sm mt-2">{candidates.length} candidats au total</p>
      </div>
    </div>
  );
}

function TestsView({ tests, candidates, onSendMoodleTest, onSendCoderbyte, onSyncResults }) {
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [platform, setPlatform] = useState('moodle');

  const handleSendTest = async () => {
    if (!selectedCandidate) return;

    try {
      if (platform === 'moodle') {
        const courseId = prompt('ID du cours Moodle:');
        const quizId = prompt('ID du quiz Moodle:');
        if (courseId && quizId) {
          await onSendMoodleTest(selectedCandidate, courseId, quizId);
          console.log('Test Moodle envoyé !');
        }
      } else if (platform === 'coderbyte') {
        const assessmentId = prompt('ID de l\'assessment Coderbyte:');
        if (assessmentId) {
          await onSendCoderbyte(selectedCandidate, assessmentId);
          console.log('Challenge Coderbyte envoyé !');
        }
      }
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    }
  };

  return (
    <div>
      <div className="bg-white rounded-xl p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Envoyer un test en ligne</h2>
        <div className="grid grid-cols-3 gap-4">
          <select
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Sélectionner un candidat</option>
            {candidates.map(c => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="moodle">Moodle</option>
            <option value="coderbyte">Coderbyte</option>
          </select>

          <button
            onClick={handleSendTest}
            disabled={!selectedCandidate}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Envoyer le test
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Candidat</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Plateforme</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Score</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {tests.map(test => {
              const candidate = candidates.find(c => c.id === test.candidateId);
              return (
                <tr key={test.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {candidate?.firstName} {candidate?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{candidate?.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-semibold">
                      {test.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      test.status === 'completed' ? 'bg-green-100 text-green-700' :
                      test.status === 'in_progress' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {test.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {test.score ? (
                      <span className="font-semibold text-gray-900">{test.score}%</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onSyncResults(test.id)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      Sync résultat
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {tests.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <Code className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>Aucun test envoyé</p>
          </div>
        )}
      </div>
    </div>
  );
}

function InterviewsView({ interviews, candidates, onSchedule }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-gray-900 mb-4">Entretiens physiques</h2>
      <div className="bg-white rounded-xl p-8 text-center text-gray-500">
        <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p>Planification et suivi des entretiens</p>
        <p className="text-sm mt-2">{interviews.length} entretiens planifiés</p>
      </div>
    </div>
  );
}

function ContractsView({ contracts, candidates, templates, onSendContract, onSyncStatus, onLoadTemplates }) {
  const [selectedCandidate, setSelectedCandidate] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');

  useEffect(() => {
    if (templates.length === 0) {
      onLoadTemplates().catch(err => console.error('Failed to load templates:', err));
    }
  }, []);

  const handleSendContract = async () => {
    if (!selectedCandidate || !selectedTemplate) return;

    try {
      await onSendContract(selectedCandidate, selectedTemplate);
      console.log('Contrat envoyé via DocuSeal !');
      setSelectedCandidate('');
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    }
  };

  return (
    <div>
      <div className="bg-white rounded-xl p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Envoyer un contrat (DocuSeal)</h2>
        <div className="grid grid-cols-3 gap-4">
          <select
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Sélectionner un candidat</option>
            {candidates.filter(c => c.status === 'interview_completed').map(c => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>

          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Sélectionner un template</option>
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <button
            onClick={handleSendContract}
            disabled={!selectedCandidate || !selectedTemplate}
            className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
          >
            <FileSignature className="w-4 h-4" />
            Envoyer pour signature
          </button>
        </div>

        <button
          onClick={onLoadTemplates}
          className="mt-4 text-sm text-indigo-600 hover:text-indigo-800"
        >
          <RefreshCw className="w-3 h-3 inline mr-1" />
          Recharger les templates
        </button>
      </div>

      <div className="bg-white rounded-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Candidat</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Template</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Envoyé le</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {contracts.map(contract => {
              const candidate = candidates.find(c => c.id === contract.candidateId);
              const template = templates.find(t => t.id === contract.templateId);

              return (
                <tr key={contract.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {candidate?.firstName} {candidate?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{candidate?.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{template?.name || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      contract.status === 'signed' || contract.status === 'completed' ? 'bg-green-100 text-green-700' :
                      contract.status === 'viewed' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {new Date(contract.sentAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onSyncStatus(contract.id)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                    >
                      Sync statut
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>

        {contracts.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <FileSignature className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>Aucun contrat envoyé</p>
          </div>
        )}
      </div>
    </div>
  );
}

function IntegrationsView() {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-lg font-bold text-gray-900 mb-6">Configuration des intégrations</h2>

      <div className="space-y-6">
        {/* Airtable */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Airtable</h3>
              <p className="text-sm text-gray-600">Synchronisation des données de candidatures</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="Base ID" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            <input type="text" placeholder="API Key" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>

        {/* Fillout */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <FileCheck className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Fillout</h3>
              <p className="text-sm text-gray-600">Formulaires de candidature</p>
            </div>
          </div>
          <input type="text" placeholder="API Key" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
        </div>

        {/* Moodle */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Moodle</h3>
              <p className="text-sm text-gray-600">Tests pédagogiques en ligne</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="URL Moodle (ex: https://moodle.epitech.ci)" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            <input type="text" placeholder="Web Service Token" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>

        {/* Coderbyte */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Code className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Coderbyte</h3>
              <p className="text-sm text-gray-600">Tests de programmation</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="API Key" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            <input type="text" placeholder="Organization ID" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>

        {/* DocuSeal */}
        <div className="bg-white rounded-xl p-6 border border-gray-200">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
              <FileSignature className="w-6 h-6 text-indigo-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">DocuSeal (Self-hosted)</h3>
              <p className="text-sm text-gray-600">Signature électronique de contrats</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="URL DocuSeal (ex: https://docuseal.epitech.ci)" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
            <input type="text" placeholder="API Key" className="w-full px-4 py-2 border border-gray-300 rounded-lg" />
          </div>
        </div>

        <button className="w-full py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 font-semibold">
          Enregistrer la configuration
        </button>
      </div>
    </div>
  );
}
