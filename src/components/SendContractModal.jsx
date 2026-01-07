import { useState, useEffect } from 'react';
import { X, Send, Check, AlertCircle, Loader, FileSignature, FileText, Calendar } from 'lucide-react';
import { useAdmissionsStore } from '../store/admissionsStore';

const SendContractModal = ({ candidate, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [customFields, setCustomFields] = useState({});
  const [contractUrl, setContractUrl] = useState(null);

  const { contractTemplates, loadDocuSealTemplates, sendDocuSealContract } = useAdmissionsStore();

  useEffect(() => {
    if (contractTemplates.length === 0) {
      loadDocuSealTemplates().catch((err) => {
        console.error('Error loading templates:', err);
        setError('Impossible de charger les templates. Vérifiez la configuration DocuSeal.');
      });
    }
  }, []);

  const handleSendContract = async () => {
    if (!selectedTemplate) {
      setError('Veuillez sélectionner un template de contrat.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await sendDocuSealContract(candidate.id, selectedTemplate.id, customFields);

      setContractUrl(result.viewUrl);
      setSuccess(true);

      // Notifier le parent
      if (onSuccess) {
        onSuccess({
          candidateId: candidate.id,
          templateId: selectedTemplate.id,
          contractUrl: result.viewUrl,
          submissionId: result.docusealSubmissionId,
        });
      }

      // Auto-fermer après 3 secondes
      setTimeout(() => {
        onClose();
      }, 3000);

    } catch (err) {
      console.error('Erreur envoi contrat:', err);
      setError(err.message || 'Erreur lors de l\'envoi du contrat');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Lien copié dans le presse-papier !');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white p-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <FileSignature size={24} />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Envoyer un Contrat</h2>
                <p className="text-teal-100 text-sm mt-1">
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
        <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(90vh-220px)]">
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

          {/* Sélection du template */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText size={18} className="text-teal-600" />
              Template de contrat
            </h3>

            {contractTemplates.length === 0 ? (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <p className="font-medium text-amber-900">Aucun template disponible</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Veuillez configurer DocuSeal et créer des templates dans Paramètres &gt; Intégrations.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {contractTemplates.map((template) => (
                  <label
                    key={template.id}
                    className={`flex items-center gap-3 p-4 bg-white border-2 rounded-xl hover:border-teal-300 transition-colors cursor-pointer ${
                      selectedTemplate?.id === template.id ? 'border-teal-500 bg-teal-50' : 'border-gray-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      checked={selectedTemplate?.id === template.id}
                      onChange={() => setSelectedTemplate(template)}
                      className="w-5 h-5 text-teal-600 focus:ring-2 focus:ring-teal-500"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">📄</span>
                        <span className="font-medium text-gray-900">{template.name}</span>
                      </div>
                      {template.description && (
                        <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        {template.created_at && (
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            Créé le {new Date(template.created_at).toLocaleDateString('fr-FR')}
                          </span>
                        )}
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Champs personnalisés (optionnel) */}
          {selectedTemplate && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Informations complémentaires (optionnel)</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date de début
                  </label>
                  <input
                    type="date"
                    value={customFields.startDate || ''}
                    onChange={(e) => setCustomFields({ ...customFields, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes additionnelles
                  </label>
                  <textarea
                    value={customFields.notes || ''}
                    onChange={(e) => setCustomFields({ ...customFields, notes: e.target.value })}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Notes ou instructions spéciales..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Lien généré (après envoi) */}
          {contractUrl && (
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-semibold mb-2">
                <Check className="text-emerald-600" size={20} />
                Contrat envoyé avec succès
              </div>
              <div className="bg-white rounded-lg p-3 border border-emerald-200">
                <p className="text-sm font-medium text-gray-900 mb-2">Lien de signature</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={contractUrl}
                    readOnly
                    className="flex-1 text-xs px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg"
                  />
                  <button
                    onClick={() => copyToClipboard(contractUrl)}
                    className="px-3 py-2 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 transition-colors"
                  >
                    Copier
                  </button>
                </div>
              </div>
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
                <p className="font-medium text-emerald-900">Contrat envoyé !</p>
                <p className="text-sm text-emerald-700 mt-1">
                  Un email a été envoyé à {candidate.email} avec le lien de signature.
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
              onClick={handleSendContract}
              disabled={loading || !selectedTemplate}
              className="px-6 py-2.5 bg-gradient-to-r from-teal-600 to-cyan-600 text-white rounded-xl hover:from-teal-700 hover:to-cyan-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader className="animate-spin" size={18} />
                  Envoi en cours...
                </>
              ) : (
                <>
                  <Send size={18} />
                  Envoyer le contrat
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendContractModal;
