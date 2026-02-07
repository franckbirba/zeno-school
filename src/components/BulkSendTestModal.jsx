import { useState, useEffect, useMemo } from 'react';
import { X, Send, Check, AlertCircle, Users, Mail, CheckSquare, Square, FileText, Code, Target, Users2, Globe, FolderOpen } from 'lucide-react';
import { MoodleService } from '../services/moodleService';
import { useMoodleStore } from '../store/moodleStore';
import { useAdmissionsStore } from '../store/admissionsStore';
import { useAppStore } from '../store/appStore';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';
import { ProgressBar } from './ui/ProgressBar';
import { LoadingSpinner } from './ui/LoadingState';
import { FormField, Select, Checkbox } from './ui/Form';

const BulkSendTestModal = ({ candidates, currentCampaignId = null, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [completed, setCompleted] = useState(false);
  const [selectedCampaignId, setSelectedCampaignId] = useState(currentCampaignId || '');
  const [selectedPromotionId, setSelectedPromotionId] = useState('');
  const [sendEmail, setSendEmail] = useState(true);
  const [results, setResults] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [filteredCandidates, setFilteredCandidates] = useState([]);

  const { getConfig, isConfigured } = useMoodleStore();
  const config = getConfig();
  const { campaigns } = useAdmissionsStore();
  const { promotions, modules } = useAppStore();
  const moodleService = new MoodleService();

  // Filtrer les modules disponibles comme tests d'admission
  const availableTestModules = useMemo(() => {
    return modules.filter(module =>
      module.isAdmissionTest &&
      module.moodleQuizId &&
      module.moodleQuizId.trim() !== ''
    );
  }, [modules]);

  // Initialiser selectedModuleIds avec tous les modules disponibles selectionnes par defaut
  const [selectedModuleIds, setSelectedModuleIds] = useState(() =>
    availableTestModules.map(m => m.id)
  );

  // Regrouper les modules par type de test
  const modulesByType = useMemo(() => {
    const grouped = {};
    availableTestModules.forEach(module => {
      const type = module.testType || 'technical';
      if (!grouped[type]) {
        grouped[type] = [];
      }
      grouped[type].push(module);
    });
    return grouped;
  }, [availableTestModules]);

  const toggleModule = (moduleId) => {
    setSelectedModuleIds(prev =>
      prev.includes(moduleId)
        ? prev.filter(id => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  // Filtrer les candidats selon campagne et promotion
  useEffect(() => {
    let filtered = candidates;

    if (selectedCampaignId) {
      filtered = filtered.filter(c => c.campaignId === selectedCampaignId);
    }

    if (selectedPromotionId) {
      filtered = filtered.filter(c => c.program === selectedPromotionId);
    }

    setFilteredCandidates(filtered.map(c => ({ ...c, selected: true })));
  }, [selectedCampaignId, selectedPromotionId, candidates]);

  const selectedCount = filteredCandidates.filter(c => c.selected).length;

  const toggleCandidate = (candidateId) => {
    setFilteredCandidates(prev =>
      prev.map(c => c.id === candidateId ? { ...c, selected: !c.selected } : c)
    );
  };

  const toggleAll = () => {
    const allSelected = filteredCandidates.every(c => c.selected);
    setFilteredCandidates(prev =>
      prev.map(c => ({ ...c, selected: !allSelected }))
    );
  };

  const handleBulkSend = async () => {
    if (!isConfigured()) {
      setError('Moodle n\'est pas configure. Allez dans Parametres > Integrations > Moodle.');
      return;
    }

    if (!selectedCampaignId) {
      setError('Veuillez selectionner une campagne.');
      return;
    }

    if (!selectedPromotionId) {
      setError('Veuillez selectionner une promotion.');
      return;
    }

    if (selectedModuleIds.length === 0) {
      setError('Veuillez selectionner au moins un test a envoyer.');
      return;
    }

    if (selectedCount === 0) {
      setError('Veuillez selectionner au moins un candidat.');
      return;
    }

    setProcessing(true);
    setError(null);
    const resultsArray = [];

    const candidatesToProcess = filteredCandidates.filter(c => c.selected);
    const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));

    for (let i = 0; i < candidatesToProcess.length; i++) {
      const candidate = candidatesToProcess[i];
      setCurrentIndex(i + 1);

      try {
        // 1. Creer utilisateur Moodle
        const moodleUser = await moodleService.createUser(candidate);

        // 2. Generer les liens pour chaque module selectionne
        const links = {};
        for (const module of selectedModules) {
          links[module.id] = await moodleService.generateTestLink(
            candidate.id,
            module.moodleQuizId,
            moodleUser.id,
            module
          );
        }

        // 3. Envoyer email si demande
        if (sendEmail) {
          await moodleService.sendTestInvitation(candidate, links, selectedModules);
        }

        resultsArray.push({
          candidate,
          success: true,
          moodleUserId: moodleUser.id,
          testLinks: links,
          modules: selectedModules,
        });

        // Petite pause pour ne pas surcharger l'API
        await new Promise(resolve => setTimeout(resolve, 500));

      } catch (err) {
        console.error(`Erreur pour ${candidate.firstName} ${candidate.lastName}:`, err);
        resultsArray.push({
          candidate,
          success: false,
          error: err.message,
        });
      }
    }

    setResults(resultsArray);
    setProcessing(false);
    setCompleted(true);

    // Notifier le parent des succes
    if (onSuccess) {
      const successResults = resultsArray.filter(r => r.success);
      onSuccess(successResults);
    }
  };

  const successCount = results.filter(r => r.success).length;
  const errorCount = results.filter(r => !r.success).length;

  // Icones pour les types de tests
  const testTypeConfig = {
    'technical': { icon: Code, label: 'Techniques' },
    'diagnostic': { icon: Target, label: 'Diagnostics' },
    'soft-skills': { icon: Users2, label: 'Soft Skills' },
    'language': { icon: Globe, label: 'Langues' },
    'project': { icon: FolderOpen, label: 'Projets' },
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <Users size={20} strokeWidth={1.75} className="text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Envoi de tests en masse</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {selectedCount} candidat{selectedCount > 1 ? 's' : ''} selectionne{selectedCount > 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={processing}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors disabled:opacity-50"
          >
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {!processing && !completed && (
            <>
              {/* Configuration Moodle */}
              {!isConfigured() && (
                <Alert variant="warning" title="Configuration Moodle requise">
                  Veuillez configurer l'integration Moodle dans Parametres &gt; Integrations avant d'envoyer des tests.
                </Alert>
              )}

              {/* Filtres */}
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Campagne">
                  <Select
                    value={selectedCampaignId}
                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                  >
                    <option value="">Toutes les campagnes</option>
                    {campaigns.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Promotion / Programme">
                  <Select
                    value={selectedPromotionId}
                    onChange={(e) => setSelectedPromotionId(e.target.value)}
                  >
                    <option value="">Tous les programmes</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </Select>
                </FormField>
              </div>

              {/* Avertissement si aucun module disponible */}
              {availableTestModules.length === 0 && (
                <Alert variant="warning" title="Aucun test d'admission configure">
                  Aucun module n'est configure comme test d'admission. Allez dans Modules &gt; Modifier un module &gt; Integration Moodle pour configurer des tests.
                </Alert>
              )}

              {/* Selection des tests - Groupes par type */}
              {availableTestModules.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                    Tests a envoyer
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(modulesByType).map(([type, typeModules]) => {
                      const TypeIcon = testTypeConfig[type]?.icon || FileText;
                      return (
                        <div key={type}>
                          <h4 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
                            <TypeIcon size={16} strokeWidth={1.75} />
                            <span>{testTypeConfig[type]?.label || type}</span>
                          </h4>
                          <div className="space-y-2">
                            {typeModules.map(module => (
                              <label
                                key={module.id}
                                className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedModuleIds.includes(module.id)}
                                  onChange={() => toggleModule(module.id)}
                                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                                />
                                <div className="flex-1">
                                  <div className="font-medium text-gray-900 text-sm">
                                    {module.name}
                                  </div>
                                  <p className="text-xs text-gray-500 mt-0.5">
                                    {module.code} - Quiz ID: {module.moodleQuizId}
                                  </p>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Options d'envoi */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Mail size={18} strokeWidth={1.75} className="text-primary-600" />
                  Options d'envoi
                </h3>
                <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 text-sm">Envoyer l'email d'invitation</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Chaque candidat recevra un email avec les liens d'acces aux tests
                    </p>
                  </div>
                </label>
              </div>

              {/* Liste des candidats */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900 flex items-center gap-2">
                    <Users size={18} strokeWidth={1.75} className="text-primary-600" />
                    Candidats ({filteredCandidates.length})
                  </h3>
                  <button
                    onClick={toggleAll}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                  >
                    {filteredCandidates.every(c => c.selected) ? (
                      <>
                        <Square size={16} strokeWidth={1.75} />
                        Tout deselectionner
                      </>
                    ) : (
                      <>
                        <CheckSquare size={16} strokeWidth={1.75} />
                        Tout selectionner
                      </>
                    )}
                  </button>
                </div>

                {filteredCandidates.length === 0 ? (
                  <div className="bg-gray-50 rounded-2xl p-8 text-center">
                    <p className="text-gray-500">
                      Aucun candidat ne correspond aux filtres selectionnes.
                    </p>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-2xl p-4 max-h-64 overflow-y-auto space-y-2">
                    {filteredCandidates.map(candidate => (
                      <label
                        key={candidate.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={candidate.selected}
                          onChange={() => toggleCandidate(candidate.id)}
                          className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 text-sm">
                            {candidate.firstName} {candidate.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{candidate.email}</p>
                        </div>
                        <span className="text-xs text-gray-500 bg-gray-200/50 px-2 py-0.5 rounded-full">
                          {candidate.program || 'N/A'}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Message d'erreur */}
              {error && (
                <Alert variant="error" title="Erreur">
                  {error}
                </Alert>
              )}
            </>
          )}

          {/* Progression */}
          {processing && (
            <div className="space-y-6 py-8">
              <div className="text-center">
                <LoadingSpinner size="lg" className="mx-auto mb-4" />
                <p className="font-semibold text-gray-900 text-lg">
                  Envoi en cours...
                </p>
                <p className="text-gray-500 mt-2">
                  Candidat {currentIndex} sur {filteredCandidates.filter(c => c.selected).length}
                </p>
              </div>

              <ProgressBar
                value={currentIndex}
                max={filteredCandidates.filter(c => c.selected).length}
                size="lg"
                color="primary"
              />
            </div>
          )}

          {/* Resultats */}
          {completed && (
            <div className="space-y-4">
              <Alert
                variant={errorCount === 0 ? 'success' : 'warning'}
                title="Operation terminee"
              >
                {successCount} envoi{successCount > 1 ? 's' : ''} reussi{successCount > 1 ? 's' : ''}
                {errorCount > 0 && `, ${errorCount} echec${errorCount > 1 ? 's' : ''}`}
              </Alert>

              {/* Detail des resultats */}
              <div className="bg-gray-50 rounded-2xl p-4 max-h-64 overflow-y-auto">
                <h4 className="font-medium text-gray-900 mb-3">Detail des resultats</h4>
                <div className="space-y-2">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-xl ${
                        result.success ? 'bg-emerald-500/10' : 'bg-red-500/10'
                      }`}
                    >
                      {result.success ? (
                        <Check size={18} strokeWidth={1.75} className="text-emerald-600 flex-shrink-0" />
                      ) : (
                        <AlertCircle size={18} strokeWidth={1.75} className="text-red-600 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">
                          {result.candidate.firstName} {result.candidate.lastName}
                        </p>
                        {result.success ? (
                          <p className="text-xs text-emerald-700">
                            {result.modules?.length || 0} test{result.modules?.length > 1 ? 's' : ''} envoye{result.modules?.length > 1 ? 's' : ''}
                          </p>
                        ) : (
                          <p className="text-xs text-red-700">{result.error}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex items-center justify-end gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={processing}
          >
            {completed ? 'Fermer' : 'Annuler'}
          </Button>
          {!processing && !completed && (
            <Button
              variant="primary"
              icon={Send}
              onClick={handleBulkSend}
              disabled={
                !isConfigured() ||
                !selectedCampaignId ||
                !selectedPromotionId ||
                selectedModuleIds.length === 0 ||
                selectedCount === 0
              }
            >
              Envoyer a {selectedCount} candidat{selectedCount > 1 ? 's' : ''}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkSendTestModal;
