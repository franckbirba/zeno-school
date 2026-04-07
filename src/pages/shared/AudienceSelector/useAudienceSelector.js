import { useState, useEffect } from 'react';
import audienceService from '../../../services/audienceService';

export default function useAudienceSelector({ audience, onChange, promotions = [] }) {
  // Selection state
  const [selectedTypes, setSelectedTypes] = useState(audience?.contactTypes || []);
  const [selectedPromotions, setSelectedPromotions] = useState(audience?.promotionIds || []);
  const [audienceType, setAudienceType] = useState(audience?.type || 'everyone');

  // Candidate programs state
  const [candidatePrograms, setCandidatePrograms] = useState([]);
  const [selectedCandidatePrograms, setSelectedCandidatePrograms] = useState(audience?.candidatePrograms || []);
  const [programsLoading, setProgramsLoading] = useState(false);

  // Preview and validation state
  const [previewContacts, setPreviewContacts] = useState(audience?.selectedContacts || []);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [validated, setValidated] = useState(audience?.validated || false);

  // Manual search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Stats by type
  const [statsByType, setStatsByType] = useState({});

  // Load candidate programs when "candidate" is selected
  useEffect(() => {
    if (selectedTypes.includes('candidate') && candidatePrograms.length === 0) {
      loadCandidatePrograms();
    }
  }, [selectedTypes]);

  const loadCandidatePrograms = async () => {
    setProgramsLoading(true);
    try {
      const programs = await audienceService.getCandidatePrograms();
      setCandidatePrograms(programs);
    } catch (error) {
      console.error('Error loading candidate programs:', error);
    } finally {
      setProgramsLoading(false);
    }
  };

  // "everyone" is always considered validated
  const isValidated = audienceType === 'everyone' ? true : validated;

  // Notify parent of changes
  useEffect(() => {
    const selectedContacts = previewContacts.filter(c => c.selected !== false);
    onChange({
      type: audienceType,
      contactTypes: selectedTypes,
      promotionIds: selectedPromotions,
      promotionNames: (Array.isArray(promotions) ? promotions : [])
        .filter(p => selectedPromotions.includes(p._id || p.id))
        .map(p => p.name),
      candidatePrograms: selectedCandidatePrograms,
      selectedContacts: isValidated ? selectedContacts : [],
      validated: isValidated,
    });
  }, [audienceType, selectedTypes, selectedPromotions, selectedCandidatePrograms, previewContacts, validated]);

  const resetValidation = () => {
    setValidated(false);
    setPreviewContacts([]);
  };

  const toggleCandidateProgram = (programId) => {
    setSelectedCandidatePrograms(prev =>
      prev.includes(programId)
        ? prev.filter(p => p !== programId)
        : [...prev, programId]
    );
    resetValidation();
  };

  const toggleType = (typeId) => {
    const wasIncluded = selectedTypes.includes(typeId);
    setSelectedTypes(prev =>
      wasIncluded
        ? prev.filter(t => t !== typeId)
        : [...prev, typeId]
    );
    if (typeId === 'candidate' && wasIncluded) {
      setSelectedCandidatePrograms([]);
    }
    if (audienceType === 'everyone') {
      setAudienceType('custom');
    }
    resetValidation();
  };

  const togglePromotion = (promoId) => {
    setSelectedPromotions(prev =>
      prev.includes(promoId)
        ? prev.filter(p => p !== promoId)
        : [...prev, promoId]
    );
    if (audienceType === 'everyone') {
      setAudienceType('custom');
    }
    resetValidation();
  };

  const resetAll = () => {
    setAudienceType('everyone');
    setSelectedTypes([]);
    setSelectedPromotions([]);
    setSelectedCandidatePrograms([]);
    resetValidation();
  };

  // Load contact preview
  const loadPreview = async () => {
    setPreviewLoading(true);
    try {
      const criteria = {
        type: audienceType,
        contactTypes: selectedTypes,
        promotionIds: selectedPromotions,
        candidatePrograms: selectedCandidatePrograms,
      };

      const { recipients, byType } = await audienceService.previewByCriteria(criteria);

      const contactsWithSelection = recipients.map(c => ({
        ...c,
        selected: true,
        addedManually: false,
      }));

      setPreviewContacts(contactsWithSelection);
      setStatsByType(byType);
      setShowPreview(true);
    } catch (error) {
      console.error('Error loading preview:', error);
    } finally {
      setPreviewLoading(false);
    }
  };

  // Toggle individual contact selection
  const toggleContactSelection = (email) => {
    setPreviewContacts(prev =>
      prev.map(c =>
        c.email === email ? { ...c, selected: !c.selected } : c
      )
    );
    setValidated(true);
  };

  // Select/deselect all
  const toggleSelectAll = () => {
    const allSelected = previewContacts.every(c => c.selected);
    setPreviewContacts(prev =>
      prev.map(c => ({ ...c, selected: !allSelected }))
    );
    setValidated(true);
  };

  // Search contacts
  const searchContacts = async (query) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    try {
      const results = await audienceService.searchContacts(query);
      const existingEmails = new Set(previewContacts.map(c => c.email?.toLowerCase()));
      const filtered = results.filter(r => !existingEmails.has(r.email?.toLowerCase()));
      setSearchResults(filtered);
      setShowSearchResults(true);
    } catch (error) {
      console.error('Error searching contacts:', error);
    } finally {
      setSearchLoading(false);
    }
  };

  // Add a contact manually
  const addManualContact = (contact) => {
    setPreviewContacts(prev => [
      ...prev,
      { ...contact, selected: true, addedManually: true },
    ]);
    setSearchQuery('');
    setSearchResults([]);
    setShowSearchResults(false);
    setValidated(true);
  };

  // Remove a manually added contact
  const removeManualContact = (email) => {
    setPreviewContacts(prev => prev.filter(c => c.email !== email));
    setValidated(true);
  };

  // Validate the selection
  const validateSelection = () => {
    setValidated(true);
    setShowPreview(false);
  };

  // Selection stats
  const selectedCount = previewContacts.filter(c => c.selected).length;
  const totalCount = previewContacts.length;
  const manualCount = previewContacts.filter(c => c.addedManually).length;

  return {
    // State
    selectedTypes,
    selectedPromotions,
    audienceType,
    candidatePrograms,
    selectedCandidatePrograms,
    programsLoading,
    previewContacts,
    showPreview,
    previewLoading,
    validated,
    isValidated,
    searchQuery,
    setSearchQuery,
    searchResults,
    searchLoading,
    showSearchResults,
    statsByType,
    // Computed
    selectedCount,
    totalCount,
    manualCount,
    // Actions
    toggleCandidateProgram,
    toggleType,
    togglePromotion,
    resetAll,
    setAudienceType,
    loadPreview,
    toggleContactSelection,
    toggleSelectAll,
    searchContacts,
    addManualContact,
    removeManualContact,
    validateSelection,
    setShowPreview,
  };
}
