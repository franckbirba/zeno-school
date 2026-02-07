import { useState, useEffect } from 'react';
import { useAdmissionsStore } from '../store/admissionsStore';
import { LoadingSpinner } from '../components/ui';
import {
  Users,
  FileText,
  Calendar,
  Settings,
  Download,
  RefreshCw,
  Send,
  CheckCircle,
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
  { id: 'integrations', label: 'Integrations', icon: Settings },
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
    syncFromFormio,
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
      console.log(`${count} candidats synchronises depuis Airtable`);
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

      const count = await syncFromFormio(formId);
      console.log(`${count} nouvelles soumissions importees depuis Fillout`);
    } catch (error) {
      console.log(`Erreur de synchronisation: ${error.message}`);
    } finally {
      setSyncLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white px-6 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestion des Admissions</h1>
            <p className="text-sm text-gray-500 mt-1">
              Pipeline complet avec tests en ligne, entretiens et signature de contrats
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSyncAirtable}
              disabled={syncLoading}
              className="btn-secondary flex items-center gap-2 disabled:opacity-50"
            >
              {syncLoading ? <LoadingSpinner size="sm" /> : <RefreshCw className="w-4 h-4" />}
              Sync Airtable
            </button>
            <button
              onClick={handleSyncFillout}
              disabled={syncLoading}
              className="btn-secondary flex items-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Import Fillout
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-5 gap-4">
          <div className="bg-primary-500/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-primary-600 font-medium">Total</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
              <Users className="w-8 h-8 text-primary-600" />
            </div>
          </div>

          <div className="bg-emerald-500/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-600 font-medium">Acceptes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.byStatus.accepted}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
          </div>

          <div className="bg-violet-500/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-violet-600 font-medium">Tests en cours</p>
                <p className="text-2xl font-bold text-gray-900">{stats.byStatus.test_scheduled}</p>
              </div>
              <Code className="w-8 h-8 text-violet-600" />
            </div>
          </div>

          <div className="bg-amber-500/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 font-medium">Entretiens</p>
                <p className="text-2xl font-bold text-gray-900">{stats.upcomingInterviews}</p>
              </div>
              <Calendar className="w-8 h-8 text-amber-600" />
            </div>
          </div>

          <div className="bg-primary-500/10 rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-primary-600 font-medium">Contrats en attente</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pendingContracts}</p>
              </div>
              <FileCheck className="w-8 h-8 text-primary-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white px-6">
        <div className="flex items-center gap-1">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-900'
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
      <p className="text-gray-500">Vue Kanban avec statuts Lead - Test - Entretien - Contrat - Accepte</p>
      <div className="mt-4 bg-gray-50 rounded-2xl p-8 text-center text-gray-500">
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
          console.log('Test Moodle envoye !');
        }
      } else if (platform === 'coderbyte') {
        const assessmentId = prompt('ID de l\'assessment Coderbyte:');
        if (assessmentId) {
          await onSendCoderbyte(selectedCandidate, assessmentId);
          console.log('Challenge Coderbyte envoye !');
        }
      }
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    }
  };

  return (
    <div>
      <div className="bg-gray-50 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Envoyer un test en ligne</h2>
        <div className="grid grid-cols-3 gap-4">
          <select
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            className="input"
          >
            <option value="">Selectionner un candidat</option>
            {candidates.map(c => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>

          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="input"
          >
            <option value="moodle">Moodle</option>
            <option value="coderbyte">Coderbyte</option>
          </select>

          <button
            onClick={handleSendTest}
            disabled={!selectedCandidate}
            className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Envoyer le test
          </button>
        </div>
      </div>

      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Candidat</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Plateforme</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Score</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tests.map(test => {
              const candidate = candidates.find(c => c.id === test.candidateId);
              return (
                <tr key={test.id} className="hover:bg-gray-100/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {candidate?.firstName} {candidate?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{candidate?.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-violet-500/10 text-violet-600 rounded-xl text-xs font-semibold">
                      {test.platform}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${
                      test.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600' :
                      test.status === 'in_progress' ? 'bg-amber-500/10 text-amber-600' :
                      'bg-gray-500/10 text-gray-600'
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
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium transition-colors"
                    >
                      Sync resultat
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
            <p>Aucun test envoye</p>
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
      <div className="bg-gray-50 rounded-2xl p-8 text-center text-gray-500">
        <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-400" />
        <p>Planification et suivi des entretiens</p>
        <p className="text-sm mt-2">{interviews.length} entretiens planifies</p>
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
      console.log('Contrat envoye via DocuSeal !');
      setSelectedCandidate('');
    } catch (error) {
      console.log(`Erreur: ${error.message}`);
    }
  };

  return (
    <div>
      <div className="bg-gray-50 rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Envoyer un contrat (DocuSeal)</h2>
        <div className="grid grid-cols-3 gap-4">
          <select
            value={selectedCandidate}
            onChange={(e) => setSelectedCandidate(e.target.value)}
            className="input"
          >
            <option value="">Selectionner un candidat</option>
            {candidates.filter(c => c.status === 'interview_completed').map(c => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName}
              </option>
            ))}
          </select>

          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="input"
          >
            <option value="">Selectionner un template</option>
            {templates.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <button
            onClick={handleSendContract}
            disabled={!selectedCandidate || !selectedTemplate}
            className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <FileSignature className="w-4 h-4" />
            Envoyer pour signature
          </button>
        </div>

        <button
          onClick={onLoadTemplates}
          className="mt-4 text-sm text-primary-600 hover:text-primary-700 transition-colors"
        >
          <RefreshCw className="w-3 h-3 inline mr-1" />
          Recharger les templates
        </button>
      </div>

      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Candidat</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Template</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Envoye le</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {contracts.map(contract => {
              const candidate = candidates.find(c => c.id === contract.candidateId);
              const template = templates.find(t => t.id === contract.templateId);

              return (
                <tr key={contract.id} className="hover:bg-gray-100/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">
                      {candidate?.firstName} {candidate?.lastName}
                    </div>
                    <div className="text-sm text-gray-500">{candidate?.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{template?.name || 'N/A'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${
                      contract.status === 'signed' || contract.status === 'completed' ? 'bg-emerald-500/10 text-emerald-600' :
                      contract.status === 'viewed' ? 'bg-amber-500/10 text-amber-600' :
                      'bg-gray-500/10 text-gray-600'
                    }`}>
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(contract.sentAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => onSyncStatus(contract.id)}
                      className="text-primary-600 hover:text-primary-700 text-sm font-medium transition-colors"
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
            <p>Aucun contrat envoye</p>
          </div>
        )}
      </div>
    </div>
  );
}

function IntegrationsView() {
  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-lg font-bold text-gray-900 mb-6">Configuration des integrations</h2>

      <div className="space-y-6">
        {/* Airtable */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Airtable</h3>
              <p className="text-sm text-gray-500">Synchronisation des donnees de candidatures</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="Base ID" className="input w-full" />
            <input type="text" placeholder="API Key" className="input w-full" />
          </div>
        </div>

        {/* Fillout */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <FileCheck className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Fillout</h3>
              <p className="text-sm text-gray-500">Formulaires de candidature</p>
            </div>
          </div>
          <input type="text" placeholder="API Key" className="input w-full" />
        </div>

        {/* Moodle */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Moodle</h3>
              <p className="text-sm text-gray-500">Tests pedagogiques en ligne</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="URL Moodle (ex: https://moodle.epitech.ci)" className="input w-full" />
            <input type="text" placeholder="Web Service Token" className="input w-full" />
          </div>
        </div>

        {/* Coderbyte */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-violet-500/10 rounded-xl flex items-center justify-center">
              <Code className="w-6 h-6 text-violet-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Coderbyte</h3>
              <p className="text-sm text-gray-500">Tests de programmation</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="API Key" className="input w-full" />
            <input type="text" placeholder="Organization ID" className="input w-full" />
          </div>
        </div>

        {/* DocuSeal */}
        <div className="bg-gray-50 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <FileSignature className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">DocuSeal (Self-hosted)</h3>
              <p className="text-sm text-gray-500">Signature electronique de contrats</p>
            </div>
          </div>
          <div className="space-y-3">
            <input type="text" placeholder="URL DocuSeal (ex: https://docuseal.epitech.ci)" className="input w-full" />
            <input type="text" placeholder="API Key" className="input w-full" />
          </div>
        </div>

        <button className="btn-primary w-full py-3 font-semibold">
          Enregistrer la configuration
        </button>
      </div>
    </div>
  );
}
