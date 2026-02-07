import { useState, useEffect } from 'react';
import {
  X, Send, User, Users, Mail, Phone, AlertCircle, CheckCircle,
  Loader2, Search, Info, ChevronRight
} from 'lucide-react';
import { apiService } from '../../../../services/apiService';
import { prepareContactData } from '../../../../utils/templateUtils';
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
} from '../../../../components/ui';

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
  const [loading, setLoading] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // Template roles from DocuSeal
  const [roles, setRoles] = useState([]);

  // Signer mapping - one entry per role
  const [signerMapping, setSignerMapping] = useState([]);

  // Notification settings
  const [notifications, setNotifications] = useState({
    notifyOnEachSignature: true,
    notifyOnCompletion: true,
    reminderEnabled: true,
    reminderDays: 3,
    notifyEmails: [],
  });

  // Additional notification email input
  const [additionalEmail, setAdditionalEmail] = useState('');

  // Contact search for auto-complete
  const [searchResults, setSearchResults] = useState([]);
  const [searchingFor, setSearchingFor] = useState(null);

  // Contact picker modal state
  const [showContactPicker, setShowContactPicker] = useState(false);
  const [contactPickerRoleIndex, setContactPickerRoleIndex] = useState(null);
  const [contactPickerSearch, setContactPickerSearch] = useState('');
  const [contactPickerResults, setContactPickerResults] = useState([]);
  const [contactPickerLoading, setContactPickerLoading] = useState(false);

  // Load template roles on mount
  useEffect(() => {
    if (isOpen && template?.id) {
      loadTemplateRoles();
    }
  }, [isOpen, template?.id]);

  // Initialize signer mapping when roles are loaded
  useEffect(() => {
    if (roles.length > 0) {
      initializeSignerMapping();
    }
  }, [roles, prefillData]);

  const loadTemplateRoles = async () => {
    setLoadingRoles(true);
    try {
      const result = await apiService.get(`/contracts/templates/${template.id}/roles`);
      if (result.success && result.roles) {
        setRoles(result.roles);
      } else {
        // Fallback: use template.submitters if available
        if (template.submitters?.length > 0) {
          setRoles(template.submitters.map(s => ({ name: s.name, uuid: s.uuid })));
        }
      }
    } catch (err) {
      console.error('Error loading template roles:', err);
      // Fallback
      if (template.submitters?.length > 0) {
        setRoles(template.submitters.map(s => ({ name: s.name, uuid: s.uuid })));
      }
    } finally {
      setLoadingRoles(false);
    }
  };

  /**
   * Flatten nested object into dot-notation keys
   * { legalGuardian: { name: 'John' } } -> { 'legalGuardian.name': 'John' }
   */
  const flattenObject = (obj, prefix = '') => {
    const result = {};
    for (const [key, value] of Object.entries(obj)) {
      const newKey = prefix ? `${prefix}.${key}` : key;
      if (value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Date)) {
        Object.assign(result, flattenObject(value, newKey));
      } else {
        result[newKey] = value;
      }
    }
    return result;
  };

  /**
   * Build values object for DocuSeal pre-fill based on role and source data
   */
  const buildValuesForRole = (roleName, sourceData) => {
    if (!sourceData) return {};

    const roleLower = roleName.toLowerCase();
    let dataSource = null;

    // Determine which data source to use based on role
    if (roleLower.includes('étudiant') || roleLower.includes('student') || roleLower.includes('candidat')) {
      // Use the main person data (student/candidate)
      dataSource = sourceData;
    } else if (roleLower.includes('légal') || roleLower.includes('legal') || roleLower.includes('parent')) {
      // Use legal guardian data, but also include some main person info
      dataSource = sourceData?.legalGuardian ? {
        ...sourceData.legalGuardian,
        // Include student info for context
        studentName: `${sourceData.firstName || ''} ${sourceData.lastName || ''}`.trim(),
        studentEmail: sourceData.email,
      } : null;
    } else if (roleLower.includes('financier') || roleLower.includes('financial')) {
      // Use financial guardian data
      dataSource = sourceData?.financialGuardian ? {
        ...sourceData.financialGuardian,
        studentName: `${sourceData.firstName || ''} ${sourceData.lastName || ''}`.trim(),
        studentEmail: sourceData.email,
      } : null;
    }

    if (!dataSource) return {};

    // Use prepareContactData to normalize the data
    const preparedData = prepareContactData(dataSource);

    // Flatten to support both direct keys and dot-notation
    const flatData = flattenObject(preparedData);

    // Return both flat and nested versions for maximum compatibility
    return { ...preparedData, ...flatData };
  };

  const initializeSignerMapping = () => {
    // Debug: Log what prefillData is available
    console.log('[SendContract] initializeSignerMapping with prefillData:', {
      hasPrefillData: !!prefillData,
      hasStudent: !!prefillData?.student,
      hasCandidate: !!prefillData?.candidate,
      hasContact: !!prefillData?.contact,
      studentName: prefillData?.student ? `${prefillData.student.firstName} ${prefillData.student.lastName}` : null,
      candidateName: prefillData?.candidate ? `${prefillData.candidate.firstName} ${prefillData.candidate.lastName}` : null,
    });

    const mapping = roles.map(role => {
      // Try to auto-fill based on role name and prefillData
      let prefilled = { email: '', name: '', phone: '', sourceData: null };

      if (prefillData) {
        const roleLower = role.name.toLowerCase();
        const person = prefillData.student || prefillData.candidate;

        // Student/Candidate
        if (roleLower.includes('étudiant') || roleLower.includes('student') || roleLower.includes('candidat')) {
          if (person) {
            prefilled = {
              email: person.email || '',
              name: `${person.firstName || ''} ${person.lastName || ''}`.trim(),
              phone: person.phone || '',
              associationType: prefillData.student ? 'student' : 'candidate',
              associationId: person._id,
              sourceData: person, // Store source for values building
            };
          }
        }

        // Legal guardian
        if (roleLower.includes('légal') || roleLower.includes('legal') || roleLower.includes('parent')) {
          const guardian = person?.legalGuardian;
          if (guardian) {
            prefilled = {
              email: guardian.email || '',
              name: `${guardian.firstName || ''} ${guardian.lastName || ''}`.trim(),
              phone: guardian.phone || '',
              associationType: 'external',
              sourceData: person, // Store main person for context
            };
          }
        }

        // Financial guardian
        if (roleLower.includes('financier') || roleLower.includes('financial')) {
          const guardian = person?.financialGuardian;
          if (guardian) {
            prefilled = {
              email: guardian.email || '',
              name: `${guardian.firstName || ''} ${guardian.lastName || ''}`.trim(),
              phone: guardian.phone || '',
              associationType: 'external',
              sourceData: person, // Store main person for context
            };
          }
        }

        // Director
        if (roleLower.includes('directeur') || roleLower.includes('director') || roleLower.includes('école')) {
          prefilled = {
            email: '',
            name: 'Directeur',
            phone: '',
            associationType: 'staff',
            sourceData: null,
          };
        }

        // Partner/Enterprise
        if (roleLower.includes('partenaire') || roleLower.includes('partner') || roleLower.includes('entreprise')) {
          if (prefillData.contact) {
            prefilled = {
              email: prefillData.contact.email || '',
              name: `${prefillData.contact.firstName || ''} ${prefillData.contact.lastName || ''}`.trim(),
              phone: prefillData.contact.phone || '',
              associationType: 'contact',
              associationId: prefillData.contact._id,
              sourceData: prefillData.contact,
            };
          }
        }
      }

      return {
        role: role.name,
        uuid: role.uuid,
        fields: role.fields || [], // Store fields for this role
        ...prefilled,
      };
    });

    setSignerMapping(mapping);
  };

  const updateSignerField = (index, field, value) => {
    const updated = [...signerMapping];
    updated[index] = { ...updated[index], [field]: value };
    setSignerMapping(updated);

    // Auto-fetch contact data when email is entered (for CRM pre-fill)
    if (field === 'email' && value && value.includes('@') && !updated[index].sourceData) {
      fetchContactByEmail(value, index);
    }
  };

  /**
   * Try to fetch contact/student/candidate data by email for pre-filling
   * This enables CRM pre-fill even when modal is opened without prefillData
   */
  const fetchContactByEmail = async (email, roleIndex) => {
    // Convert plural source names to singular type names
    const sourceToType = {
      'students': 'student',
      'candidates': 'candidate',
      'contacts': 'contact',
    };

    try {
      // Try to find a contact in unified contacts (contacts, students, candidates)
      const result = await apiService.get(`/contacts/unified?search=${encodeURIComponent(email)}`);
      if (result.data && result.data.length > 0) {
        // Find exact email match
        const contact = result.data.find(c => c.email?.toLowerCase() === email.toLowerCase()) || result.data[0];
        console.log(`[SendContract] Auto-fetched contact for ${email}:`, contact.firstName, contact.lastName);

        // Update the signer with full contact data (without changing email/name that user typed)
        const updated = [...signerMapping];
        if (updated[roleIndex].email === email) { // Only update if email still matches
          const rawType = contact.source || contact.type || 'contact';
          updated[roleIndex] = {
            ...updated[roleIndex],
            sourceData: contact,
            associationType: sourceToType[rawType] || rawType,
            associationId: contact.sourceId || contact._id,
          };
          setSignerMapping(updated);
        }
      }
    } catch (err) {
      // Silently fail - this is just an enhancement
      console.log('[SendContract] Could not auto-fetch contact for email:', email);
    }
  };

  const searchContacts = async (query, roleIndex) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    // Convert plural source names to singular type names
    const sourceToType = {
      'students': 'student',
      'candidates': 'candidate',
      'contacts': 'contact',
    };

    try {
      // Search in unified contacts (contacts, students, candidates)
      const result = await apiService.get(`/contacts/unified?search=${encodeURIComponent(query)}`);
      if (result.data) {
        setSearchResults(result.data.slice(0, 5).map(c => {
          const rawType = c.source || c.type || 'contact';
          return {
            type: sourceToType[rawType] || rawType,
            id: c.sourceId || c._id,
            name: `${c.firstName} ${c.lastName}`,
            email: c.email,
            phone: c.phone,
            company: c.company,
            // Store full contact data for pre-fill
            fullData: c,
          };
        }));
        setSearchingFor(roleIndex);
      }
    } catch (err) {
      console.error('Error searching contacts:', err);
    }
  };

  const selectSearchResult = (result, roleIndex) => {
    const updated = [...signerMapping];
    updated[roleIndex] = {
      ...updated[roleIndex],
      email: result.email,
      name: result.name,
      phone: result.phone || '',
      associationType: result.type,
      associationId: result.id,
      // Store full contact data for CRM pre-fill
      sourceData: result.fullData || result,
    };
    setSignerMapping(updated);
    setSearchResults([]);
    setSearchingFor(null);
  };

  // Contact picker modal functions
  const openContactPicker = (roleIndex) => {
    setContactPickerRoleIndex(roleIndex);
    setContactPickerSearch('');
    setContactPickerResults([]);
    setShowContactPicker(true);
  };

  const closeContactPicker = () => {
    setShowContactPicker(false);
    setContactPickerRoleIndex(null);
    setContactPickerSearch('');
    setContactPickerResults([]);
  };

  const searchContactsForPicker = async (query) => {
    setContactPickerSearch(query);
    if (query.length < 2) {
      setContactPickerResults([]);
      return;
    }

    setContactPickerLoading(true);
    try {
      // Use unified endpoint to search across contacts, students, and candidates
      const result = await apiService.get(`/contacts/unified?search=${encodeURIComponent(query)}`);
      if (result.data) {
        // Limit results to 20
        setContactPickerResults(result.data.slice(0, 20));
      }
    } catch (err) {
      console.error('Error searching contacts:', err);
    } finally {
      setContactPickerLoading(false);
    }
  };

  const selectContactFromPicker = (contact) => {
    if (contactPickerRoleIndex === null) return;

    // Handle unified contact format
    // Convert plural source names to singular type names expected by backend
    const sourceToType = {
      'students': 'student',
      'candidates': 'candidate',
      'contacts': 'contact',
    };
    const rawType = contact.source || contact.type || 'contact';
    const associationType = sourceToType[rawType] || rawType;

    // Use sourceId (actual MongoDB ObjectId), not _id which may be prefixed like "student_xxx"
    const associationId = contact.sourceId || contact._id;

    const updated = [...signerMapping];
    updated[contactPickerRoleIndex] = {
      ...updated[contactPickerRoleIndex],
      email: contact.email || '',
      name: `${contact.firstName || ''} ${contact.lastName || ''}`.trim(),
      phone: contact.phone || '',
      associationType,
      associationId,
      sourceData: contact,
    };
    setSignerMapping(updated);
    closeContactPicker();
  };

  const addNotificationEmail = () => {
    if (additionalEmail && !notifications.notifyEmails.includes(additionalEmail)) {
      setNotifications({
        ...notifications,
        notifyEmails: [...notifications.notifyEmails, additionalEmail],
      });
      setAdditionalEmail('');
    }
  };

  const removeNotificationEmail = (email) => {
    setNotifications({
      ...notifications,
      notifyEmails: notifications.notifyEmails.filter(e => e !== email),
    });
  };

  const validateForm = () => {
    for (const signer of signerMapping) {
      if (!signer.email) {
        setError(`Email requis pour le role "${signer.role}"`);
        return false;
      }
      if (!signer.email.includes('@')) {
        setError(`Email invalide pour le role "${signer.role}"`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    setError(null);

    if (!validateForm()) return;

    setLoading(true);

    try {
      // Build signers array with pre-fill values for DocuSeal
      const signersWithValues = signerMapping.map((s, idx) => {
        // Debug: Log source data availability
        console.log(`[SendContract] Signer ${s.role}:`, {
          hasSourceData: !!s.sourceData,
          sourceDataKeys: s.sourceData ? Object.keys(s.sourceData) : [],
          email: s.email,
        });

        // Build values object for DocuSeal field pre-fill
        const values = buildValuesForRole(s.role, s.sourceData);

        console.log(`[SendContract] Signer ${s.role} built values:`, {
          isEmpty: Object.keys(values).length === 0,
          keys: Object.keys(values).slice(0, 10), // First 10 keys
          sampleValues: Object.fromEntries(
            Object.entries(values).slice(0, 5).map(([k, v]) => [k, v || '(empty)'])
          ),
        });

        return {
          role: s.role,
          email: s.email,
          name: s.name,
          phone: s.phone,
          associationType: s.associationType,
          associationId: s.associationId,
          order: idx,
          values, // Pre-fill values for DocuSeal fields
        };
      });

      const result = await apiService.post('/contracts/send', {
        templateId: template.id,
        name: `${template.name} - ${new Date().toLocaleDateString('fr-FR')}`,
        signers: signersWithValues,
        primaryAssociation: prefillData?.student
          ? { type: 'student', id: prefillData.student._id }
          : prefillData?.candidate
            ? { type: 'candidate', id: prefillData.candidate._id }
            : null,
        source,
        notifications,
        sendEmail: true,
      });

      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          onSuccess?.(result.contract);
          onClose();
        }, 1500);
      } else {
        setError(result.error || 'Erreur lors de l\'envoi');
      }
    } catch (err) {
      console.error('Error sending contract:', err);
      setError(err.message || 'Erreur lors de l\'envoi du contrat');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const roleColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Envoyer un contrat</h2>
            <p className="text-sm text-gray-500 mt-1">{template?.name}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {/* Loading roles */}
          {loadingRoles && (
            <div className="flex items-center justify-center py-8">
              <LoadingSpinner size="lg" />
              <span className="ml-3 text-gray-500">Chargement des roles...</span>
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
                <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Users size={18} strokeWidth={1.75} className="text-primary-500" />
                  Signataires ({signerMapping.length})
                </h3>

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
                        <span className="font-medium text-gray-900">{signer.role}</span>
                        <Badge variant="default" size="sm">#{index + 1}</Badge>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Email */}
                        <div className="relative">
                          <FormField label="Email" required>
                            <div className="flex gap-2">
                              <div className="relative flex-1">
                                <Mail size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                  type="email"
                                  value={signer.email}
                                  onChange={(e) => {
                                    updateSignerField(index, 'email', e.target.value);
                                    searchContacts(e.target.value, index);
                                  }}
                                  placeholder="email@exemple.com"
                                  className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-primary-500 text-sm"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => openContactPicker(index)}
                                className="btn-secondary px-3 py-2 flex items-center gap-1"
                                title="Rechercher un contact"
                              >
                                <Search size={16} strokeWidth={1.75} />
                              </button>
                            </div>
                          </FormField>

                          {/* Search results dropdown */}
                          {searchingFor === index && searchResults.length > 0 && (
                            <div className="absolute z-10 mt-1 w-full bg-white rounded-xl shadow-lg max-h-48 overflow-y-auto">
                              {searchResults.map((result) => (
                                <button
                                  key={result.id}
                                  onClick={() => selectSearchResult(result, index)}
                                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3 transition-colors"
                                >
                                  <User size={16} strokeWidth={1.75} className="text-gray-400" />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{result.name}</p>
                                    <p className="text-xs text-gray-500">{result.email}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Name */}
                        <FormField label="Nom complet">
                          <div className="relative">
                            <User size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                              type="text"
                              value={signer.name}
                              onChange={(e) => updateSignerField(index, 'name', e.target.value)}
                              placeholder="Prenom Nom"
                              className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-primary-500 text-sm"
                            />
                          </div>
                        </FormField>

                        {/* Phone (optional) */}
                        <div className="md:col-span-2">
                          <FormField label="Telephone (optionnel)">
                            <div className="relative">
                              <Phone size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                              <input
                                type="tel"
                                value={signer.phone}
                                onChange={(e) => updateSignerField(index, 'phone', e.target.value)}
                                placeholder="+225 XX XX XX XX"
                                className="w-full pl-10 pr-4 py-2 bg-white rounded-xl border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-primary-500 text-sm"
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
                <h3 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <Mail size={18} strokeWidth={1.75} className="text-primary-500" />
                  Notifications
                </h3>

                <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
                  <Checkbox
                    label="Me notifier a chaque signature"
                    checked={notifications.notifyOnEachSignature}
                    onChange={(e) => setNotifications({ ...notifications, notifyOnEachSignature: e.target.checked })}
                  />

                  <Checkbox
                    label="Me notifier quand tous ont signe"
                    checked={notifications.notifyOnCompletion}
                    onChange={(e) => setNotifications({ ...notifications, notifyOnCompletion: e.target.checked })}
                  />

                  <div className="flex items-center gap-3">
                    <Checkbox
                      label=""
                      checked={notifications.reminderEnabled}
                      onChange={(e) => setNotifications({ ...notifications, reminderEnabled: e.target.checked })}
                    />
                    <span className="text-sm text-gray-600">
                      Envoyer des rappels automatiques apres{' '}
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={notifications.reminderDays}
                        onChange={(e) => setNotifications({ ...notifications, reminderDays: parseInt(e.target.value) })}
                        className="w-12 px-2 py-1 bg-white rounded-lg border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-primary-500 text-center mx-1 text-sm"
                      />
                      jours
                    </span>
                  </div>

                  {/* Additional notification emails */}
                  <div className="pt-4">
                    <FormField label="Emails supplementaires a notifier">
                      <div className="flex gap-2">
                        <input
                          type="email"
                          value={additionalEmail}
                          onChange={(e) => setAdditionalEmail(e.target.value)}
                          placeholder="email@exemple.com"
                          className="flex-1 px-4 py-2 bg-white rounded-xl border-0 ring-1 ring-gray-200 focus:ring-2 focus:ring-primary-500 text-sm"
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
                            <button onClick={() => removeNotificationEmail(email)} className="hover:opacity-70">
                              <X size={14} strokeWidth={1.75} />
                            </button>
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
                    <h2 className="text-lg font-semibold text-gray-900">Selectionner un contact</h2>
                    <p className="text-sm text-gray-500">
                      Pour le role: {contactPickerRoleIndex !== null && signerMapping[contactPickerRoleIndex]?.role}
                    </p>
                  </div>
                </div>
                <button onClick={closeContactPicker} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                  <X size={20} strokeWidth={1.75} className="text-gray-500" />
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="px-6 pb-4">
              <div className="relative">
                <Search size={18} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Rechercher par nom ou email..."
                  value={contactPickerSearch}
                  onChange={(e) => searchContactsForPicker(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 rounded-xl border-0 focus:ring-2 focus:ring-primary-500 text-sm"
                  autoFocus
                />
              </div>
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
                      <button
                        key={contact._id}
                        onClick={() => selectContactFromPicker(contact)}
                        className="w-full p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-colors text-left group flex items-center gap-3"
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
                      </button>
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
