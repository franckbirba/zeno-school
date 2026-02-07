import { useState, useEffect } from 'react';
import { X, Send, Check, AlertCircle, FileSignature, FileText, Calendar, Copy, Loader2 } from 'lucide-react';
import { useAdmissionsStore } from '../store/admissionsStore';
import { Button, IconButton } from './ui/Button';
import { Alert } from './ui/Alert';
import { FormField, Input, Textarea } from './ui/Form';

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
        setError('Impossible de charger les templates. Verifiez la configuration DocuSeal.');
      });
    }
  }, []);

  const handleSendContract = async () => {
    if (!selectedTemplate) {
      setError('Veuillez selectionner un template de contrat.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await sendDocuSealContract(candidate.id, selectedTemplate.id, customFields);

      setContractUrl(result.viewUrl);
      setSuccess(true);

      if (onSuccess) {
        onSuccess({
          candidateId: candidate.id,
          templateId: selectedTemplate.id,
          contractUrl: result.viewUrl,
          submissionId: result.docusealSubmissionId,
        });
      }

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
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
              <FileSignature size={24} strokeWidth={1.75} className="text-primary-600" />
            </div>
            <div>
              <h2 className="heading-2 text-gray-900">Envoyer un Contrat</h2>
              <p className="text-sm text-gray-500 mt-0.5">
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

          {/* Template Selection */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
              Template de contrat
            </h3>

            {contractTemplates.length === 0 ? (
              <Alert variant="warning" title="Aucun template disponible">
                Veuillez configurer DocuSeal et creer des templates dans Parametres &gt; Integrations.
              </Alert>
            ) : (
              <div className="space-y-3">
                {contractTemplates.map((template) => (
                  <label
                    key={template.id}
                    className={`flex items-center gap-3 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors cursor-pointer ${
                      selectedTemplate?.id === template.id ? 'ring-2 ring-primary-500 bg-primary-500/5' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="template"
                      checked={selectedTemplate?.id === template.id}
                      onChange={() => setSelectedTemplate(template)}
                      className="w-5 h-5 text-primary-600 focus:ring-2 focus:ring-primary-500 border-gray-300"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <FileText size={18} strokeWidth={1.75} className="text-gray-400" />
                        <span className="font-medium text-gray-900">{template.name}</span>
                      </div>
                      {template.description && (
                        <p className="text-sm text-gray-500 mt-1">{template.description}</p>
                      )}
                      {template.created_at && (
                        <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                          <Calendar size={12} strokeWidth={1.75} />
                          Cree le {new Date(template.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Custom Fields */}
          {selectedTemplate && (
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Informations complementaires (optionnel)</h3>
              <div className="space-y-4">
                <FormField label="Date de debut">
                  <Input
                    type="date"
                    value={customFields.startDate || ''}
                    onChange={(e) => setCustomFields({ ...customFields, startDate: e.target.value })}
                  />
                </FormField>
                <FormField label="Notes additionnelles">
                  <Textarea
                    value={customFields.notes || ''}
                    onChange={(e) => setCustomFields({ ...customFields, notes: e.target.value })}
                    rows={3}
                    placeholder="Notes ou instructions speciales..."
                  />
                </FormField>
              </div>
            </div>
          )}

          {/* Contract URL (after success) */}
          {contractUrl && (
            <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                  <Check size={18} strokeWidth={1.75} className="text-emerald-600" />
                </div>
                <span className="font-semibold text-gray-900">Contrat envoye avec succes</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900 mb-2">Lien de signature</p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={contractUrl}
                    readOnly
                    className="flex-1 text-xs px-4 py-2.5 bg-white rounded-xl border-0 text-gray-600"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={Copy}
                    onClick={() => copyToClipboard(contractUrl)}
                  >
                    Copier
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <Alert variant="error" title="Erreur">
              {error}
            </Alert>
          )}

          {/* Success Message */}
          {success && !contractUrl && (
            <Alert variant="success" title="Contrat envoye">
              Un email a ete envoye a {candidate.email} avec le lien de signature.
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
              onClick={handleSendContract}
              disabled={loading || !selectedTemplate}
              icon={loading ? Loader2 : Send}
              loading={loading}
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le contrat'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SendContractModal;
