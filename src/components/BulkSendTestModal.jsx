import { useState, useEffect, useMemo } from 'react';
import { X, Send, Check, AlertCircle, Loader, Users, Mail, CheckSquare, Square, Megaphone, GraduationCap, FileText } from 'lucide-react';
import { MoodleService } from '../services/moodleService';
import { useMoodleStore } from '../store/moodleStore';
import { useAdmissionsStore } from '../store/admissionsStore';
import { useAppStore } from '../store/appStore';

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
  const config = getConfig(); // Récupère la config depuis integrationsStore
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

  // Initialiser selectedModuleIds avec tous les modules disponibles sélectionnés par défaut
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
      setError('Moodle n\'est pas configuré. Allez dans Paramètres > Intégrations > Moodle.');
      return;
    }

    if (!selectedCampaignId) {
      setError('Veuillez sélectionner une campagne.');
      return;
    }

    if (!selectedPromotionId) {
      setError('Veuillez sélectionner une promotion.');
      return;
    }

    if (selectedModuleIds.length === 0) {
      setError('Veuillez sélectionner au moins un test à envoyer.');
      return;
    }

    if (selectedCount === 0) {
      setError('Veuillez sélectionner au moins un candidat.');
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
        // 1. Créer utilisateur Moodle
        const moodleUser = await moodleService.createUser(candidate);

        // 2. Générer les liens pour chaque module sélectionné
        const links = {};
        for (const module of selectedModules) {
          links[module.id] = await moodleService.generateTestLink(
            candidate.id,
            module.moodleQuizId,
            moodleUser.id,
            module
          );
        }

        // 3. Envoyer email si demandé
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

    // Notifier le parent des succès
    if (onSuccess) {
      const successResults = resultsArray.filter(r => r.success);
      onSuccess(successResults);
    }
  };

  const successCount = results.filter(r => r.success).length;
  const errorCount = results.filter(r => !r.success).length;

  // Icônes et labels pour les types de tests
  const testTypeConfig = {
    'technical': { icon: '💻', label: 'Techniques' },
    'diagnostic': { icon: '🎯', label: 'Diagnostics' },
    'soft-skills': { icon: '🤝', label: 'Soft Skills' },
    'language': { icon: '🇬🇧', label: 'Langues' },
    'project': { icon: '📦', label: 'Projets' },
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Users size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Envoi de tests en masse</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  {selectedCount} candidat{selectedCount > 1 ? 's' : ''} sélectionné{selectedCount > 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={processing}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {!processing && !completed && (
            <>
              {/* Configuration Moodle */}
              {!isConfigured() && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="font-medium text-amber-900">Configuration Moodle requise</p>
                    <p className="text-sm text-amber-700 mt-1">
                      Veuillez configurer l'intégration Moodle dans Paramètres &gt; Intégrations avant d'envoyer des tests.
                    </p>
                  </div>
                </div>
              )}

              {/* Filtres */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Campagne
                  </label>
                  <select
                    value={selectedCampaignId}
                    onChange={(e) => setSelectedCampaignId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Toutes les campagnes</option>
                    {campaigns.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Promotion / Programme
                  </label>
                  <select
                    value={selectedPromotionId}
                    onChange={(e) => setSelectedPromotionId(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Tous les programmes</option>
                    {promotions.map(p => (
                      <option key={p.id} value={p.name}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Avertissement si aucun module disponible */}
              {availableTestModules.length === 0 && (
                <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="font-medium text-amber-900">Aucun test d'admission configuré</p>
                    <p className="text-sm text-amber-700 mt-1">
                      Aucun module n'est configuré comme test d'admission. Allez dans Modules &gt; Modifier un module &gt; Intégration Moodle pour configurer des tests.
                    </p>
                  </div>
                </div>
              )}

              {/* Sélection des tests - Groupés par type */}
              {availableTestModules.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <FileText size={18} className="text-indigo-600" />
                    Tests à envoyer
                  </h3>
                  <div className="space-y-4">
                    {Object.entries(modulesByType).map(([type, typeModules]) => (
                      <div key={type}>
                        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <span>{testTypeConfig[type]?.icon || '📝'}</span>
                          <span>{testTypeConfig[type]?.label || type}</span>
                        </h4>
                        <div className="space-y-2">
                          {typeModules.map(module => (
                            <label
                              key={module.id}
                              className="flex items-center gap-3 p-3 bg-white border-2 border-gray-200 rounded-lg hover:border-indigo-300 transition-colors cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={selectedModuleIds.includes(module.id)}
                                onChange={() => toggleModule(module.id)}
                                className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                              />
                              <div className="flex-1">
                                <div className="font-medium text-gray-900">
                                  {module.name}
                                </div>
                                <p className="text-xs text-gray-600 mt-0.5">
                                  {module.code} • Quiz ID: {module.moodleQuizId}
                                </p>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Options d'envoi */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Mail size={18} className="text-indigo-600" />
                  Options d'envoi
                </h3>
                <label className="flex items-center gap-3 p-4 bg-white border-2 border-gray-200 rounded-xl hover:border-indigo-300 transition-colors cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sendEmail}
                    onChange={(e) => setSendEmail(e.target.checked)}
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Envoyer l'email d'invitation</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Chaque candidat recevra un email avec les liens d'accès aux tests
                    </p>
                  </div>
                </label>
              </div>

              {/* Liste des candidats */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    <Users size={18} className="text-indigo-600" />
                    Candidats ({filteredCandidates.length})
                  </h3>
                  <button
                    onClick={toggleAll}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1"
                  >
                    {filteredCandidates.every(c => c.selected) ? (
                      <>
                        <Square size={16} />
                        Tout désélectionner
                      </>
                    ) : (
                      <>
                        <CheckSquare size={16} />
                        Tout sélectionner
                      </>
                    )}
                  </button>
                </div>

                {filteredCandidates.length === 0 ? (
                  <div className="bg-gray-50 border-2 border-gray-200 rounded-xl p-8 text-center">
                    <p className="text-gray-600">
                      Aucun candidat ne correspond aux filtres sélectionnés.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white border-2 border-gray-200 rounded-xl p-4 max-h-64 overflow-y-auto space-y-2">
                    {filteredCandidates.map(candidate => (
                      <label
                        key={candidate.id}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={candidate.selected}
                          onChange={() => toggleCandidate(candidate.id)}
                          className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                        />
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 text-sm">
                            {candidate.firstName} {candidate.lastName}
                          </p>
                          <p className="text-xs text-gray-600">{candidate.email}</p>
                        </div>
                        <span className="text-xs text-gray-500">{candidate.program || 'N/A'}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Message d'erreur */}
              {error && (
                <div className="bg-red-50 border-2 border-red-200 rounded-xl p-4 flex items-start gap-3">
                  <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                  <div className="flex-1">
                    <p className="font-medium text-red-900">Erreur</p>
                    <p className="text-sm text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Progression */}
          {processing && (
            <div className="space-y-4">
              <div className="text-center">
                <Loader className="animate-spin mx-auto mb-4 text-indigo-600" size={48} />
                <p className="font-semibold text-gray-900 text-lg">
                  Envoi en cours...
                </p>
                <p className="text-gray-600 mt-2">
                  Candidat {currentIndex} sur {filteredCandidates.filter(c => c.selected).length}
                </p>
              </div>

              {/* Barre de progression */}
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 h-full transition-all duration-500 ease-out"
                  style={{
                    width: `${(currentIndex / filteredCandidates.filter(c => c.selected).length) * 100}%`
                  }}
                />
              </div>
            </div>
          )}

          {/* Résultats */}
          {completed && (
            <div className="space-y-4">
              <div className={`border-2 rounded-xl p-4 ${
                errorCount === 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <Check className={errorCount === 0 ? 'text-emerald-600' : 'text-amber-600'} size={20} />
                  <p className={`font-semibold ${errorCount === 0 ? 'text-emerald-900' : 'text-amber-900'}`}>
                    Opération terminée
                  </p>
                </div>
                <p className={`text-sm ${errorCount === 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {successCount} envoi{successCount > 1 ? 's' : ''} réussi{successCount > 1 ? 's' : ''}
                  {errorCount > 0 && `, ${errorCount} échec${errorCount > 1 ? 's' : ''}`}
                </p>
              </div>

              {/* Détail des résultats */}
              <div className="bg-white border-2 border-gray-200 rounded-xl p-4 max-h-64 overflow-y-auto">
                <h4 className="font-semibold text-gray-900 mb-3">Détail des résultats</h4>
                <div className="space-y-2">
                  {results.map((result, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg ${
                        result.success ? 'bg-emerald-50' : 'bg-red-50'
                      }`}
                    >
                      {result.success ? (
                        <Check className="text-emerald-600 flex-shrink-0" size={18} />
                      ) : (
                        <AlertCircle className="text-red-600 flex-shrink-0" size={18} />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">
                          {result.candidate.firstName} {result.candidate.lastName}
                        </p>
                        {result.success ? (
                          <p className="text-xs text-emerald-700">
                            {result.modules?.length || 0} test{result.modules?.length > 1 ? 's' : ''} envoyé{result.modules?.length > 1 ? 's' : ''}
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
        <div className="border-t border-gray-200 p-6 bg-gray-50 flex items-center justify-between">
          <button
            onClick={onClose}
            disabled={processing}
            className="px-6 py-2.5 text-gray-700 hover:bg-gray-200 rounded-xl transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {completed ? 'Fermer' : 'Annuler'}
          </button>
          {!processing && !completed && (
            <button
              onClick={handleBulkSend}
              disabled={
                !isConfigured() ||
                !selectedCampaignId ||
                !selectedPromotionId ||
                selectedModuleIds.length === 0 ||
                selectedCount === 0
              }
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send size={18} />
              Envoyer à {selectedCount} candidat{selectedCount > 1 ? 's' : ''}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BulkSendTestModal;
