import { useState, useEffect } from 'react';
import { apiService } from '../../../../services/apiService';
import { prepareContactData } from '../../../../utils/templateUtils';

/**
 * useContractSending - Custom hook that manages all state and logic
 * for the SendContractModal component.
 *
 * Extracted to reduce component complexity (16 useState + effects + handlers).
 *
 * @param {Object} params
 * @param {boolean} params.isOpen - Whether the modal is open
 * @param {function} params.onClose - Close callback
 * @param {Object} params.template - Template object { id, name, submitters }
 * @param {Object} params.prefillData - Optional { student, candidate, contact }
 * @param {Object} params.source - Source info { type, pipelineStage? }
 * @param {function} params.onSuccess - Success callback(contract)
 */
export default function useContractSending({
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
        // Build values object for DocuSeal field pre-fill
        const values = buildValuesForRole(s.role, s.sourceData);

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

  return {
    // State values
    loading,
    loadingRoles,
    error,
    success,
    roles,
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

    // Setters (exposed for direct use in JSX onChange handlers)
    setNotifications,
    setAdditionalEmail,

    // Handler functions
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
  };
}
