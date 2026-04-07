import {
  X, Send, User, Users, Mail, Phone, AlertCircle, CheckCircle,
  Loader2, Search, Info, ChevronRight
} from 'lucide-react';
import {
  Modal,
  Button,
  IconButton,
  Input,
  FormField,
  Checkbox,
  Alert,
  Badge,
  Avatar,
  LoadingSpinner,
  NumberInput,
  SearchInput,
  Title,
  Muted,
  Strong,
  Text,
} from '../../../../components/ui';
import useContractSending from './useContractSending';

/**
 * SendContractModal - Modal for sending multi-signer contracts
 *
 * Props:
 * - isOpen: boolean
 * - onClose: function
 * - template: { id, name, submitters: [{name, uuid}] }
 * - prefillData: optional { student, candidate, contact } for auto-filling
 * - source: { type: 'admissions_pipeline' | 'crm' | 'manual', pipelineStage?: string }
 * - onSuccess: function(contract)
 */
export default function SendContractModal({
  isOpen,
  onClose,
  template,
  prefillData,
  source = { type: 'manual' },
  onSuccess,
}) {
  const {
    // State values
    loading,
    loadingRoles,
    error,
    success,
    signerMapping,
    notifications,
    additionalEmail,
    searchResults,
    searchingFor,
    showContactPicker,
    contactPickerRoleIndex,
    contactPickerSearch,
    contactPickerResults,
    contactPickerLoading,

    // Setters
    setNotifications,
    setAdditionalEmail,

    // Handlers
    updateSignerField,
    searchContacts,
    selectSearchResult,
    openContactPicker,
    closeContactPicker,
    searchContactsForPicker,
    selectContactFromPicker,
    addNotificationEmail,
    removeNotificationEmail,
    handleSubmit,
  } = useContractSending({ isOpen, onClose, template, prefillData, source, onSuccess });

  if (!isOpen) return null;

  const roleColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <div>
            <Title>Envoyer un contrat</Title>
            <Muted className="mt-1">{template?.name}</Muted>
          </div>
          <IconButton icon={X} onClick={onClose} variant="ghost" />
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {/* Loading roles */}
          {loadingRoles && (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
              <Muted className="ml-3">Chargement des roles...</Muted>
            </div>
          )}

          {/* Error */}
          {error && (
            <Alert variant="error" title="Erreur">
              {error}
            </Alert>
          )}

          {/* Success */}
          {success && (
            <Alert variant="success" title="Succes">
              Contrat envoye avec succes !
            </Alert>
          )}

          {/* Signers mapping */}
          {!loadingRoles && !success && (
            <>
              <div>
                <Title className="flex items-center gap-2 mb-4">
                  <Users size={18} strokeWidth={1.75} className="text-primary-500" />
                  Signataires ({signerMapping.length})
                </Title>

                <div className="space-y-4">
                  {signerMapping.map((signer, index) => (
                    <div
                      key={index}
                      className="bg-gray-50 rounded-2xl p-6"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: roleColors[index % 5] }}
                        />
                        <Strong>{signer.role}</Strong>
                        <Badge variant="default" size="sm">#{index + 1}</Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Email */}
                        <div className="relative">
                          <FormField label="Email" required>
                            <div className="flex gap-2">
                              <div className="relative flex-1">
                                <Mail size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                                <Input
                                  type="email"
                                  value={signer.email}
                                  onChange={(e) => {
                                    updateSignerField(index, 'email', e.target.value);
                                    searchContacts(e.target.value, index);
                                  }}
                                  placeholder="email@exemple.com"
                                  className="pl-10"
                                />
                              </div>
                              <Button
                                variant="secondary"
                                onClick={() => openContactPicker(index)}
                                title="Rechercher un contact"
                              >
                                <Search size={16} strokeWidth={1.75} />
                              </Button>
                            </div>
                          </FormField>

                          {/* Search results dropdown */}
                          {searchingFor === index && searchResults.length > 0 && (
                            <div className="absolute z-10 mt-1 w-full bg-white rounded-xl shadow-lg max-h-48 overflow-y-auto">
                              {searchResults.map((result) => (
                                <Button
                                  key={result.id}
                                  variant="ghost"
                                  onClick={() => selectSearchResult(result, index)}
                                  className="w-full text-left"
                                >
                                  <User size={16} strokeWidth={1.75} className="text-gray-400" />
                                  <div>
                                    <Strong className="text-sm">{result.name}</Strong>
                                    <Muted className="text-xs">{result.email}</Muted>
                                  </div>
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Name */}
                        <FormField label="Nom complet">
                          <div className="relative">
                            <User size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                            <Input
                              type="text"
                              value={signer.name}
                              onChange={(e) => updateSignerField(index, 'name', e.target.value)}
                              placeholder="Prenom Nom"
                              className="pl-10"
                            />
                          </div>
                        </FormField>

                        {/* Phone (optional) */}
                        <div className="md:col-span-2">
                          <FormField label="Telephone (optionnel)">
                            <div className="relative">
                              <Phone size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10" />
                              <Input
                                type="tel"
                                value={signer.phone}
                                onChange={(e) => updateSignerField(index, 'phone', e.target.value)}
                                placeholder="+225 XX XX XX XX"
                                className="pl-10"
                              />
                            </div>
                          </FormField>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notification settings */}
              <div>
                <Title className="flex items-center gap-2 mb-4">
                  <Mail size={18} strokeWidth={1.75} className="text-primary-500" />
                  Notifications
                </Title>

                <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                  <Checkbox
                    label="Me notifier a chaque signature"
                    checked={notifications.notifyOnEachSignature}
                    onChange={(checked) => setNotifications({ ...notifications, notifyOnEachSignature: checked })}
                  />

                  <Checkbox
                    label="Me notifier quand tous ont signe"
                    checked={notifications.notifyOnCompletion}
                    onChange={(checked) => setNotifications({ ...notifications, notifyOnCompletion: checked })}
                  />

                  <div className="flex items-center gap-3">
                    <Checkbox
                      checked={notifications.reminderEnabled}
                      onChange={(checked) => setNotifications({ ...notifications, reminderEnabled: checked })}
                    />
                    <Text className="text-sm text-gray-600">
                      Envoyer des rappels automatiques apres{' '}
                      <Input
                        type="number"
                        min="1"
                        max="30"
                        value={notifications.reminderDays}
                        onChange={(e) => setNotifications({ ...notifications, reminderDays: parseInt(e.target.value) })}
                        className="w-16 text-center mx-1"
                      />
                      jours
                    </Text>
                  </div>

                  {/* Additional notification emails */}
                  <div className="pt-4">
                    <FormField label="Emails supplementaires a notifier">
                      <div className="flex gap-2">
                        <Input
                          type="email"
                          value={additionalEmail}
                          onChange={(e) => setAdditionalEmail(e.target.value)}
                          placeholder="email@exemple.com"
                          className="flex-1"
                          onKeyPress={(e) => e.key === 'Enter' && addNotificationEmail()}
                        />
                        <Button variant="secondary" onClick={addNotificationEmail}>
                          Ajouter
                        </Button>
                      </div>
                    </FormField>
                    {notifications.notifyEmails.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {notifications.notifyEmails.map((email) => (
                          <span
                            key={email}
                            className="bg-primary-500/10 text-primary-600 rounded-full px-3 py-1 text-xs font-medium inline-flex items-center gap-1.5"
                          >
                            {email}
                            <IconButton icon={X} size="sm" onClick={() => removeNotificationEmail(email)} variant="ghost" />
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Info */}
              <Alert variant="info" title="Ordre de signature">
                Les signataires recevront le document dans l'ordre affiche ci-dessus.
                Chacun ne pourra signer qu'apres que le precedent ait complete sa signature.
              </Alert>
            </>
          )}
        </div>

        {/* Footer */}
        {!success && (
          <div className="flex items-center justify-end gap-3 p-6 pt-0">
            <Button variant="secondary" onClick={onClose} disabled={loading}>
              Annuler
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmit}
              disabled={loading || loadingRoles}
              icon={loading ? Loader2 : Send}
              loading={loading}
            >
              {loading ? 'Envoi en cours...' : 'Envoyer le contrat'}
            </Button>
          </div>
        )}
      </div>

      {/* Contact Picker Modal */}
      {showContactPicker && (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-500/10 rounded-xl flex items-center justify-center">
                    <Users size={20} strokeWidth={1.75} className="text-primary-500" />
                  </div>
                  <div>
                    <Title>Selectionner un contact</Title>
                    <Muted>
                      Pour le role: {contactPickerRoleIndex !== null && signerMapping[contactPickerRoleIndex]?.role}
                    </Muted>
                  </div>
                </div>
                <IconButton icon={X} onClick={closeContactPicker} variant="ghost" />
              </div>
            </div>

            {/* Search */}
            <div className="px-6 pb-4">
              <SearchInput
                placeholder="Rechercher par nom ou email..."
                value={contactPickerSearch}
                onChange={(e) => searchContactsForPicker(e.target.value)}
                autoFocus
              />
            </div>

            {/* Contacts List */}
            <div className="px-6 pb-6 overflow-y-auto max-h-[40vh]">
              {contactPickerLoading ? (
                <div className="flex items-center justify-center py-8">
                  <LoadingSpinner />
                </div>
              ) : contactPickerResults.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  {contactPickerSearch.length < 2
                    ? 'Tapez au moins 2 caracteres pour rechercher'
                    : 'Aucun contact trouve'}
                </div>
              ) : (
                <div className="space-y-2">
                  {contactPickerResults.map((contact) => {
                    // Determine source label and variant
                    const sourceLabel = contact.source === 'students' ? 'Etudiant' :
                                       contact.source === 'candidates' ? 'Candidat' :
                                       contact.type === 'student' ? 'Etudiant' :
                                       contact.type === 'candidate' ? 'Candidat' :
                                       'Contact';
                    const sourceVariant = contact.source === 'students' || contact.type === 'student'
                                       ? 'success' :
                                       contact.source === 'candidates' || contact.type === 'candidate'
                                       ? 'info' :
                                       'default';

                    return (
                      <Button
                        key={contact._id}
                        variant="ghost"
                        onClick={() => selectContactFromPicker(contact)}
                        className="w-full text-left group"
                      >
                        <Avatar
                          firstName={contact.firstName}
                          lastName={contact.lastName}
                          size="md"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900">
                            {contact.firstName} {contact.lastName}
                          </div>
                          <div className="text-sm text-gray-500 truncate">{contact.email}</div>
                          {contact.phone && (
                            <div className="text-xs text-gray-400">{contact.phone}</div>
                          )}
                        </div>
                        <Badge variant={sourceVariant} size="sm">
                          {sourceLabel}
                        </Badge>
                        {contact.status && contact.status !== sourceLabel && (
                          <Badge variant="default" size="sm">
                            {contact.status}
                          </Badge>
                        )}
                        <ChevronRight size={16} strokeWidth={1.75} className="text-gray-400 group-hover:text-primary-500" />
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-6 pt-0 flex justify-end">
              <Button variant="secondary" onClick={closeContactPicker}>
                Annuler
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
