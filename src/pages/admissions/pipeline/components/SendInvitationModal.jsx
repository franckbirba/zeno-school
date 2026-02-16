import {
  Send, Mail, Loader2, Globe, FileText, Users, ChevronDown, Info
} from 'lucide-react';
import { Modal, Alert, Button, Badge, FormField, Input, Select, Textarea, Checkbox, Title, Text, Strong, Muted } from '../../../../components/ui';
import useInvitationSending from './useInvitationSending';

/**
 * SendInvitationModal - Modal for sending contract signing invitations via Resend
 *
 * Props:
 * - isOpen: boolean
 * - onClose: function
 * - contract: { _id, name, signers: [...], status }
 * - onSuccess: function()
 */
export default function SendInvitationModal({
  isOpen,
  onClose,
  contract,
  onSuccess,
}) {
  const {
    loading,
    loadingDomains,
    loadingTemplates,
    error,
    success,
    domains,
    selectedDomain,
    handleDomainChange,
    fromEmail,
    setFromEmail,
    fromName,
    setFromName,
    templates,
    selectedTemplate,
    setSelectedTemplate,
    useTemplate,
    setUseTemplate,
    customMessage,
    setCustomMessage,
    customSubject,
    setCustomSubject,
    selectedSigners,
    toggleSigner,
    selectAllSigners,
    deselectAllSigners,
    pendingSigners,
    sentSigners,
    handleSubmit,
  } = useInvitationSending({ isOpen, contract, onClose, onSuccess });

  if (!isOpen) return null;

  const modalFooter = !success && (
    <div className="flex items-center justify-between w-full">
      <Muted className="text-sm">
        {selectedSigners.length} signataire(s) selectionne(s)
      </Muted>
      <div className="flex gap-3">
        <Button
          variant="secondary"
          onClick={onClose}
          disabled={loading}
        >
          Annuler
        </Button>
        <Button
          variant="primary"
          icon={Send}
          onClick={handleSubmit}
          loading={loading}
          disabled={selectedSigners.length === 0}
        >
          {loading ? 'Envoi en cours...' : 'Envoyer les invitations'}
        </Button>
      </div>
    </div>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Envoyer les invitations"
      subtitle={contract?.name}
      size="lg"
      footer={modalFooter}
    >
      <div className="space-y-6">
        {/* Error */}
        {error && (
          <Alert variant="error">
            {error}
          </Alert>
        )}

        {/* Success */}
        {success && (
          <Alert variant="success" title="Invitations envoyees avec succes !">
            Les signataires vont recevoir leur email sous peu.
          </Alert>
        )}

        {!success && (
          <>
            {/* Signers selection */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <Title className="flex items-center gap-2">
                  <Users size={18} strokeWidth={1.75} className="text-primary-600" />
                  Signataires a notifier
                </Title>
                <div className="flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={selectAllSigners}
                  >
                    Tout selectionner
                  </Button>
                  <Text className="text-gray-300">|</Text>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={deselectAllSigners}
                  >
                    Tout deselectionner
                  </Button>
                </div>
              </div>

              {pendingSigners.length === 0 ? (
                <Alert variant="warning">
                  Tous les signataires ont deja recu leur invitation.
                </Alert>
              ) : (
                <div className="space-y-2">
                  {pendingSigners.map((signer) => (
                    <div
                      key={signer.submitterId}
                      className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-colors ${
                        selectedSigners.includes(signer.submitterId)
                          ? 'bg-primary-500/10 ring-2 ring-primary-500/30'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                      onClick={() => toggleSigner(signer.submitterId)}
                    >
                      <Checkbox
                        checked={selectedSigners.includes(signer.submitterId)}
                        onChange={() => toggleSigner(signer.submitterId)}
                      />
                      <div className="flex-1">
                        <Strong>{signer.role}</Strong>
                        <Muted className="text-sm">
                          {signer.name || signer.email}
                        </Muted>
                      </div>
                      <Badge variant="warning" size="lg">
                        En attente
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {/* Already sent signers info */}
              {sentSigners.length > 0 && (
                <Muted className="mt-3 text-xs">
                  {sentSigners.length} signataire(s) deja notifie(s)
                </Muted>
              )}
            </div>

            {/* Email Configuration */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <Title className="mb-4 flex items-center gap-2">
                <Mail size={18} strokeWidth={1.75} className="text-primary-600" />
                Configuration email
              </Title>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Domain selection */}
                <FormField label="Domaine d'envoi">
                  {loadingDomains ? (
                    <div className="flex items-center gap-2 text-gray-500 text-sm py-2">
                      <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                      Chargement...
                    </div>
                  ) : (
                    <Select
                      value={selectedDomain}
                      onChange={(e) => handleDomainChange(e.target.value)}
                      options={domains.map((domain) => ({
                        value: domain.name,
                        label: domain.name
                      }))}
                    />
                  )}
                </FormField>

                {/* From email */}
                <FormField label="Email d'expedition">
                  <div className="relative">
                    <Mail size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      type="email"
                      value={fromEmail}
                      onChange={(e) => setFromEmail(e.target.value)}
                      placeholder="noreply@domain.com"
                      className="pl-10"
                    />
                  </div>
                </FormField>

                {/* From name */}
                <FormField label="Nom de l'expediteur" className="md:col-span-2">
                  <Input
                    type="text"
                    value={fromName}
                    onChange={(e) => setFromName(e.target.value)}
                    placeholder="Epitech Africa"
                  />
                </FormField>
              </div>
            </div>

            {/* Template or Custom */}
            <div className="bg-gray-50 rounded-2xl p-6">
              <Title className="mb-4 flex items-center gap-2">
                <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                Contenu de l'email
              </Title>

              {/* Toggle template vs custom */}
              <div className="flex gap-3 mb-4">
                <Button
                  variant="ghost"
                  onClick={() => setUseTemplate(false)}
                  className={`flex-1 p-3 rounded-xl ${
                    !useTemplate
                      ? 'bg-primary-500/10 text-primary-700 ring-2 ring-primary-500/30'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Email par defaut
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setUseTemplate(true)}
                  className={`flex-1 p-3 rounded-xl ${
                    useTemplate
                      ? 'bg-primary-500/10 text-primary-700 ring-2 ring-primary-500/30'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Utiliser un template
                </Button>
              </div>

              {useTemplate ? (
                <div>
                  <FormField label="Template email">
                    {loadingTemplates ? (
                      <div className="flex items-center gap-2 text-gray-500 text-sm py-2">
                        <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                        Chargement...
                      </div>
                    ) : templates.length === 0 ? (
                      <Alert variant="warning">
                        Aucun template de categorie "contract" trouve.
                        Creez-en un dans les parametres.
                      </Alert>
                    ) : (
                      <Select
                        value={selectedTemplate}
                        onChange={(e) => setSelectedTemplate(e.target.value)}
                        placeholder="Selectionner un template..."
                        options={templates.map((template) => ({
                          value: template._id,
                          label: template.name
                        }))}
                      />
                    )}
                  </FormField>

                  {/* Template variables info */}
                  <Muted className="mt-3 text-xs">
                    Variables disponibles: {'{'}signerName{'}'}, {'{'}contractName{'}'}, {'{'}signingUrl{'}'}, {'{'}signerRole{'}'}
                  </Muted>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Custom subject */}
                  <FormField label="Sujet personnalise (optionnel)">
                    <Input
                      type="text"
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      placeholder={`Contrat a signer: ${contract?.name}`}
                    />
                  </FormField>

                  {/* Custom message */}
                  <FormField label="Message personnalise (optionnel)">
                    <Textarea
                      value={customMessage}
                      onChange={(e) => setCustomMessage(e.target.value)}
                      placeholder="Ajoutez un message personnalise qui sera inclus dans l'email..."
                      rows={3}
                    />
                  </FormField>

                  {/* Preview */}
                  <div className="bg-white rounded-xl p-4">
                    <Muted className="text-xs mb-2">Apercu de l'email:</Muted>
                    <div className="text-sm text-gray-700">
                      <Strong>Bonjour [Nom du signataire],</Strong>
                      <Text className="mt-2">Vous etes invite(e) a signer le document suivant :</Text>
                      <Strong className="mt-1">{contract?.name}</Strong>
                      {customMessage && (
                        <Muted className="mt-2 italic">{customMessage}</Muted>
                      )}
                      <Text className="mt-3">
                        <span className="inline-block bg-primary-600 text-white px-4 py-2 rounded-xl text-xs font-medium">
                          Signer le document
                        </span>
                      </Text>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Info */}
            <Alert variant="info" title="Comment ca marche ?">
              Chaque signataire recevra un email avec un lien unique pour signer le document.
              Les signatures se font dans l'ordre affiche sur le contrat.
            </Alert>
          </>
        )}
      </div>
    </Modal>
  );
}
