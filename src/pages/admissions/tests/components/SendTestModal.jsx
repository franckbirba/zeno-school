import { useState, useMemo } from 'react';
import { X, Send, Clock, FileText, GraduationCap, Copy, Code, Target, Users, Globe, Package } from 'lucide-react';
import { MoodleService } from '../../../../services/moodleService';
import { useMoodleStore } from '../../../../store/moodleStore';
import { useAppStore } from '../../../../store/appStore';
import { Button, Alert } from '../../../../components/ui';

const SendTestModal = ({ candidate, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);
  const [testLinks, setTestLinks] = useState(null);

  const { getConfig, isConfigured } = useMoodleStore();
  const config = getConfig();
  const moodleService = new MoodleService();

  const { modules } = useAppStore();

  const availableTestModules = useMemo(() => {
    return modules.filter(module =>
      module.isAdmissionTest &&
      module.moodleQuizId &&
      module.moodleQuizId.trim() !== ''
    );
  }, [modules]);

  const [selectedModuleIds, setSelectedModuleIds] = useState(() =>
    availableTestModules.map(m => m.id)
  );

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
      setError('Moodle n\'est pas configure. Allez dans Parametres > Integrations > Moodle.');
      return;
    }

    if (selectedModuleIds.length === 0) {
      setError('Veuillez selectionner au moins un test a envoyer.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const moodleUser = await moodleService.createUser(candidate);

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

      if (sendEmail) {
        await moodleService.sendTestInvitation(candidate, links, selectedModules);
      }

      setSuccess(true);

      if (onSuccess) {
        onSuccess({
          candidateId: candidate.id,
          moodleUserId: moodleUser.id,
          testLinks: links,
          emailSent: sendEmail,
          modules: selectedModules,
        });
      }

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
  };

  // Icons and labels for test types (no emojis)
  const testTypeConfig = {
    'technical': { icon: Code, label: 'Techniques' },
    'diagnostic': { icon: Target, label: 'Diagnostics' },
    'soft-skills': { icon: Users, label: 'Soft Skills' },
    'language': { icon: Globe, label: 'Langues' },
    'project': { icon: Package, label: 'Projets' },
  };

  const getTypeIcon = (type) => {
    const config = testTypeConfig[type];
    if (config) {
      const IconComponent = config.icon;
      return <IconComponent size={16} strokeWidth={1.75} className="text-gray-500" />;
    }
    return <FileText size={16} strokeWidth={1.75} className="text-gray-500" />;
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <GraduationCap size={20} strokeWidth={1.75} className="text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Envoyer les Tests Moodle</h2>
              <p className="text-sm text-gray-500">
                {candidate.firstName} {candidate.lastName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {/* Candidate Info Card */}
          <div className="bg-gray-50 rounded-2xl p-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500 mb-1">Email</p>
                <p className="font-medium text-gray-900">{candidate.email}</p>
              </div>
              <div>
                <p className="text-gray-500 mb-1">Programme</p>
                <p className="font-medium text-gray-900">{candidate.program || 'Non specifie'}</p>
              </div>
            </div>
          </div>

          {/* Moodle Configuration Warning */}
          {!isConfigured() && (
            <Alert variant="warning" title="Configuration Moodle requise">
              Veuillez configurer l'integration Moodle dans Parametres &gt; Integrations avant d'envoyer des tests.
            </Alert>
          )}

          {/* No Test Modules Warning */}
          {availableTestModules.length === 0 && (
            <Alert variant="warning" title="Aucun test d'admission configure">
              Aucun module n'est configure comme test d'admission. Allez dans Modules &gt; Modifier un module &gt; Integration Moodle pour configurer des tests.
            </Alert>
          )}

          {/* Test Selection - Grouped by type */}
          {availableTestModules.length > 0 && (
            <div>
              <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                Tests a envoyer
              </h3>
              <div className="space-y-4">
                {Object.entries(modulesByType).map(([type, typeModules]) => (
                  <div key={type}>
                    <h4 className="text-sm font-medium text-gray-500 mb-2 flex items-center gap-2">
                      {getTypeIcon(type)}
                      <span>{testTypeConfig[type]?.label || type}</span>
                    </h4>
                    <div className="space-y-2">
                      {typeModules.map(module => (
                        <label
                          key={module.id}
                          className={`flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer transition-colors ${
                            selectedModuleIds.includes(module.id) ? 'ring-2 ring-primary-500' : ''
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedModuleIds.includes(module.id)}
                            onChange={() => toggleModule(module.id)}
                            className="w-4 h-4 rounded text-primary-500 focus:ring-2 focus:ring-primary-500 border-0 bg-white"
                          />
                          <div className="flex-1">
                            <div className="font-medium text-gray-900">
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
                ))}
              </div>
            </div>
          )}

          {/* Send Options */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
              <Send size={18} strokeWidth={1.75} className="text-primary-600" />
              Options d'envoi
            </h3>
            <label className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={sendEmail}
                onChange={(e) => setSendEmail(e.target.checked)}
                className="w-4 h-4 rounded text-primary-500 focus:ring-2 focus:ring-primary-500 border-0 bg-white"
              />
              <div className="flex-1">
                <p className="font-medium text-gray-900">Envoyer l'email d'invitation</p>
                <p className="text-sm text-gray-500 mt-1">
                  Le candidat recevra un email avec les liens d'acces aux tests
                </p>
              </div>
            </label>
          </div>

          {/* Generated Links (after sending) */}
          {testLinks && (
            <Alert variant="success" title="Liens de test generes">
              <div className="space-y-3 mt-3">
                {Object.entries(testLinks).map(([moduleId, link]) => {
                  const module = modules.find(m => m.id === parseInt(moduleId));
                  if (!module) return null;

                  const TypeIcon = testTypeConfig[module.testType]?.icon || FileText;

                  return (
                    <div key={moduleId} className="bg-white rounded-xl p-4">
                      <p className="text-sm font-medium text-gray-900 mb-2 flex items-center gap-2">
                        <TypeIcon size={16} strokeWidth={1.75} className="text-gray-500" />
                        {module.name}
                      </p>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={link.url}
                          readOnly
                          className="flex-1 text-xs px-3 py-2 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-500"
                        />
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={Copy}
                          onClick={() => copyToClipboard(link.url)}
                        >
                          Copier
                        </Button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                        <Clock size={12} strokeWidth={1.75} />
                        Expire le: {new Date(link.expiresAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  );
                })}
              </div>
            </Alert>
          )}

          {/* Error Message */}
          {error && (
            <Alert variant="error" title="Erreur">
              {error}
            </Alert>
          )}

          {/* Success Message */}
          {success && !testLinks && (
            <Alert variant="success" title="Tests envoyes avec succes !">
              {sendEmail
                ? `Un email a ete envoye a ${candidate.email} avec les liens d'acces.`
                : 'Les liens ont ete generes. Vous pouvez les copier ci-dessus.'}
            </Alert>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex items-center justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            {success ? 'Fermer' : 'Annuler'}
          </Button>
          {!success && (
            <Button
              variant="primary"
              icon={Send}
              loading={loading}
              disabled={!isConfigured() || selectedModuleIds.length === 0}
              onClick={handleSendTests}
            >
              Envoyer les tests
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendTestModal;
