import { useState, useMemo } from 'react';
import { X, Send, Check, AlertCircle, Loader, Mail, Clock, FileText, GraduationCap } from 'lucide-react';
import { MoodleService } from '../services/moodleService';
import { useMoodleStore } from '../store/moodleStore';
import { useAppStore } from '../store/appStore';

const SendTestModal = ({ candidate, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [testLinks, setTestLinks] = useState(null);

  const { getConfig, isConfigured } = useMoodleStore();
  const config = getConfig(); // Récupère la config depuis integrationsStore
  const moodleService = new MoodleService();

  // Récupérer les modules depuis le store
  const { modules } = useAppStore();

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

  const handleSendTests = async () => {
    if (!isConfigured()) {
      setError('Moodle n\'est pas configuré. Allez dans Paramètres > Intégrations > Moodle.');
      return;
    }

    if (selectedModuleIds.length === 0) {
      setError('Veuillez sélectionner au moins un test à envoyer.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Créer un utilisateur Moodle pour le candidat (si pas déjà fait)
      const moodleUser = await moodleService.createUser(candidate);

      // 2. Générer les liens de test pour chaque module sélectionné
      const links = {};
      const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));

      for (const module of selectedModules) {
        links[module.id] = await moodleService.generateTestLink(
          candidate.id,
          module.moodleQuizId,
          moodleUser.id,
          module
        );
      }

      setTestLinks(links);

      // 3. Envoyer l'email si demandé
      if (sendEmail) {
        await moodleService.sendTestInvitation(candidate, links, selectedModules);
      }

      setSuccess(true);

      // Notifier le parent
      if (onSuccess) {
        onSuccess({
          candidateId: candidate.id,
          moodleUserId: moodleUser.id,
          testLinks: links,
          emailSent: sendEmail,
          modules: selectedModules,
        });
      }

      // Auto-fermer après 2 secondes
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (err) {
      console.error('Erreur envoi tests:', err);
      setError(err.message || 'Erreur lors de l\'envoi des tests');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Lien copié dans le presse-papier !');
  };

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
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <GraduationCap size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Envoyer les Tests Moodle</h2>
                <p className="text-indigo-100 text-sm mt-1">
                  {candidate.firstName} {candidate.lastName}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {/* Info Candidat */}
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 mb-1">Email</p>
                <p className="font-medium text-gray-900">{candidate.email}</p>
              </div>
              <div>
                <p className="text-gray-600 mb-1">Programme</p>
                <p className="font-medium text-gray-900">{candidate.program || 'Non spécifié'}</p>
              </div>
            </div>
          </div>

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
                  Le candidat recevra un email avec les liens d'accès aux tests
                </p>
              </div>
            </label>
          </div>

          {/* Liens générés (après envoi) */}
          {testLinks && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold mb-2">
                <Check className="text-emerald-600" size={20} />
                Liens de test générés
              </div>
              {Object.entries(testLinks).map(([moduleId, link]) => {
                const module = modules.find(m => m.id === parseInt(moduleId));
                if (!module) return null;

                return (
                  <div key={moduleId} className="bg-white rounded-lg p-3 border border-emerald-200">
                    <p className="text-sm font-medium text-gray-900 mb-2">
                      {testTypeConfig[module.testType]?.icon || '📝'} {module.name}
                    </p>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={link.url}
                        readOnly
                        className="flex-1 text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                      />
                      <button
                        onClick={() => copyToClipboard(link.url)}
                        className="px-3 py-2 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Copier
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <Clock size={12} />
                      Expire le: {new Date(link.expiresAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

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

          {/* Message de succès */}
          {success && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <Check className="text-emerald-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="font-medium text-emerald-900">Tests envoyés avec succès !</p>
                <p className="text-sm text-emerald-700 mt-1">
                  {sendEmail
                    ? `Un email a été envoyé à ${candidate.email} avec les liens d'accès.`
                    : 'Les liens ont été générés. Vous pouvez les copier ci-dessus.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 hover:bg-gray-200 rounded-xl transition-colors font-medium"
          >
            {success ? 'Fermer' : 'Annuler'}
          </button>
          {!success && (
            <button
              onClick={handleSendTests}
              disabled={loading || !isConfigured() || selectedModuleIds.length === 0}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={18} />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Envoyer les tests
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendTestModal;
