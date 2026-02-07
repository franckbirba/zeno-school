/**
 * AudienceSelector Component
 *
 * Composant reusable pour la selection d'audience (ciblage de contacts).
 * Utilise par les evenements, campagnes email, communications, etc.
 *
 * Usage:
 *   import { AudienceSelector } from '@/components/AudienceSelector';
 *
 *   <AudienceSelector
 *     audience={event.audience}
 *     onChange={(newAudience) => setAudience(newAudience)}
 *     promotions={promotions}
 *     showPreviewButton={true}
 *   />
 */

import React, { useState, useEffect } from 'react';
import {
  Check,
  CheckCircle,
  Eye,
  Loader2,
  Search,
  X,
  Users,
} from 'lucide-react';
import audienceService, { CONTACT_TYPES } from '../../../services/audienceService';
import { Button } from '../../../components/ui';

function AudienceSelector({
  audience,
  onChange,
  promotions = [],
  showPreviewButton = true,
  previewEndpoint = null, // Custom endpoint pour preview (optionnel)
  compact = false, // Mode compact pour les petits espaces
}) {
  // Etats de selection
  const [selectedTypes, setSelectedTypes] = useState(audience?.contactTypes || []);
  const [selectedPromotions, setSelectedPromotions] = useState(audience?.promotionIds || []);
  const [audienceType, setAudienceType] = useState(audience?.type || 'everyone');

  // Etat pour les programmes candidats
  const [candidatePrograms, setCandidatePrograms] = useState([]);
  const [selectedCandidatePrograms, setSelectedCandidatePrograms] = useState(audience?.candidatePrograms || []);
  const [programsLoading, setProgramsLoading] = useState(false);

  // Etat pour la previsualisation et validation
  const [previewContacts, setPreviewContacts] = useState(audience?.selectedContacts || []);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [validated, setValidated] = useState(audience?.validated || false);

  // Etat pour la recherche manuelle
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Stats par type
  const [statsByType, setStatsByType] = useState({});

  // Charger les programmes candidats quand "candidate" est selectionne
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

  // Notifier les changements au parent
  useEffect(() => {
    const selectedContacts = previewContacts.filter(c => c.selected !== false);
    onChange({
      type: audienceType,
      contactTypes: selectedTypes,
      promotionIds: selectedPromotions,
      promotionNames: promotions
        .filter(p => selectedPromotions.includes(p._id || p.id))
        .map(p => p.name),
      candidatePrograms: selectedCandidatePrograms,
      selectedContacts: validated ? selectedContacts : [],
      validated,
    });
  }, [audienceType, selectedTypes, selectedPromotions, selectedCandidatePrograms, previewContacts, validated]);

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

  const resetValidation = () => {
    setValidated(false);
    setPreviewContacts([]);
  };

  const resetAll = () => {
    setAudienceType('everyone');
    setSelectedTypes([]);
    setSelectedPromotions([]);
    setSelectedCandidatePrograms([]);
    resetValidation();
  };

  // Charger la previsualisation des contacts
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

      // Marquer tous comme selectionnes par defaut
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

  // Basculer la selection d'un contact
  const toggleContactSelection = (email) => {
    setPreviewContacts(prev =>
      prev.map(c =>
        c.email === email ? { ...c, selected: !c.selected } : c
      )
    );
    setValidated(true);
  };

  // Selectionner/deselectionner tous
  const toggleSelectAll = () => {
    const allSelected = previewContacts.every(c => c.selected);
    setPreviewContacts(prev =>
      prev.map(c => ({ ...c, selected: !allSelected }))
    );
    setValidated(true);
  };

  // Recherche de contacts
  const searchContacts = async (query) => {
    if (query.length < 2) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setSearchLoading(true);
    try {
      const results = await audienceService.searchContacts(query);
      // Filtrer ceux deja dans la liste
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

  // Ajouter un contact manuellement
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

  // Retirer un contact ajoute manuellement
  const removeManualContact = (email) => {
    setPreviewContacts(prev => prev.filter(c => c.email !== email));
    setValidated(true);
  };

  // Valider la liste
  const validateSelection = () => {
    setValidated(true);
    setShowPreview(false);
  };

  // Stats de selection
  const selectedCount = previewContacts.filter(c => c.selected).length;
  const totalCount = previewContacts.length;
  const manualCount = previewContacts.filter(c => c.addedManually).length;

  // Style pour type de contact - Updated for Zeno design system
  const getTypeStyle = (type) => {
    const styles = {
      student: 'bg-primary-500/10 text-primary-600',
      candidate: 'bg-amber-500/10 text-amber-600',
      parent: 'bg-violet-500/10 text-violet-600',
      alumni: 'bg-emerald-500/10 text-emerald-600',
      staff: 'bg-gray-500/10 text-gray-600',
      partner: 'bg-sky-500/10 text-sky-600',
    };
    return styles[type] || 'bg-gray-500/10 text-gray-600';
  };

  // Chip button style for toggle buttons
  const getChipStyle = (isSelected, colorClass = 'primary') => {
    if (isSelected) {
      const colorMap = {
        primary: 'bg-primary-500/10 text-primary-600',
        indigo: 'bg-indigo-500/10 text-indigo-600',
        amber: 'bg-amber-500/10 text-amber-600',
      };
      return colorMap[colorClass] || colorMap.primary;
    }
    return 'bg-gray-100 text-gray-600 hover:bg-gray-200';
  };

  return (
    <div className="space-y-4">
      {/* Audience type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-900 mb-2">Cible</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetAll}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
              audienceType === 'everyone'
                ? 'bg-primary-500/10 text-primary-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {audienceType === 'everyone' && <Check size={14} strokeWidth={1.75} />}
            Tous
          </button>
          <button
            type="button"
            onClick={() => {
              setAudienceType('custom');
              resetValidation();
            }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
              audienceType === 'custom'
                ? 'bg-primary-500/10 text-primary-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {audienceType === 'custom' && <Check size={14} strokeWidth={1.75} />}
            Personnalise
          </button>
        </div>
      </div>

      {/* Contact types + Promotions en mode personnalise */}
      {audienceType === 'custom' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Types de contacts
              {!compact && (
                <span className="text-xs text-gray-500 ml-2">
                  (si promotions selectionnees: parents = parents des etudiants de ces promotions)
                </span>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTACT_TYPES.map(type => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => toggleType(type.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    selectedTypes.includes(type.id)
                      ? getTypeStyle(type.id)
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {selectedTypes.includes(type.id) && <Check size={14} strokeWidth={1.75} />}
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {promotions.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">Promotions</label>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {promotions.map(promo => (
                  <button
                    key={promo._id || promo.id}
                    type="button"
                    onClick={() => togglePromotion(promo._id || promo.id)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      selectedPromotions.includes(promo._id || promo.id)
                        ? 'bg-indigo-500/10 text-indigo-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {selectedPromotions.includes(promo._id || promo.id) && <Check size={14} strokeWidth={1.75} />}
                    {promo.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Selecteur de programmes candidats */}
          {selectedTypes.includes('candidate') && (
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Programmes candidats
                <span className="text-xs text-gray-500 ml-2">(filtre optionnel)</span>
              </label>
              {programsLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                  Chargement des programmes...
                </div>
              ) : candidatePrograms.length === 0 ? (
                <p className="text-sm text-gray-500">Aucun programme disponible</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {candidatePrograms.map(prog => (
                    <button
                      key={prog.id}
                      type="button"
                      onClick={() => toggleCandidateProgram(prog.id)}
                      className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        selectedCandidatePrograms.includes(prog.id)
                          ? 'bg-amber-500/10 text-amber-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {selectedCandidatePrograms.includes(prog.id) && <Check size={14} strokeWidth={1.75} />}
                      {prog.label}
                    </button>
                  ))}
                </div>
              )}
              {selectedCandidatePrograms.length === 0 && candidatePrograms.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Aucun programme selectionne = tous les candidats
                </p>
              )}
            </div>
          )}

          {/* Bouton previsualisation */}
          {showPreviewButton && (
            <div className="flex items-center gap-3">
              <Button
                variant="primary"
                icon={previewLoading ? Loader2 : Eye}
                onClick={loadPreview}
                disabled={previewLoading}
                className={previewLoading ? '[&>svg]:animate-spin' : ''}
              >
                Previsualiser les contacts
              </Button>
              {validated && (
                <span className="text-sm text-emerald-600 flex items-center gap-1.5">
                  <CheckCircle size={16} strokeWidth={1.75} />
                  Liste validee ({selectedCount} contacts)
                </span>
              )}
            </div>
          )}
        </>
      )}

      {/* Preview des contacts */}
      {showPreview && audienceType === 'custom' && (
        <div className="bg-gray-50 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h4 className="font-semibold text-gray-900">
                Contacts correspondants ({totalCount})
              </h4>
              <div className="flex gap-2">
                {Object.entries(statsByType).map(([type, count]) => (
                  <span key={type} className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeStyle(type)}`}>
                    {audienceService.getTypeLabel(type)}: {count}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>

          {/* Barre d'actions */}
          <div className="bg-white px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={previewContacts.length > 0 && previewContacts.every(c => c.selected)}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-2 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-600">Tout selectionner</span>
              </label>
              <span className="text-sm text-gray-500">
                {selectedCount} / {totalCount} selectionnes
              </span>
            </div>
            <Button
              variant="primary"
              size="sm"
              icon={CheckCircle}
              onClick={validateSelection}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              Valider la selection
            </Button>
          </div>

          {/* Recherche manuelle */}
          <div className="bg-white px-6 py-3 relative">
            <div className="relative">
              <Search size={16} strokeWidth={1.75} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchContacts(e.target.value);
                }}
                placeholder="Rechercher et ajouter un contact manuellement..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 rounded-xl border-0 text-sm focus:ring-2 focus:ring-primary-500 placeholder:text-gray-400"
              />
              {searchLoading && (
                <Loader2 size={16} strokeWidth={1.75} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-gray-400" />
              )}
            </div>

            {/* Resultats de recherche */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute left-6 right-6 top-full mt-1 bg-white rounded-xl overflow-hidden z-10 max-h-48 overflow-y-auto">
                {searchResults.map(contact => (
                  <button
                    key={contact.email}
                    type="button"
                    onClick={() => addManualContact(contact)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between transition-colors"
                  >
                    <div>
                      <div className="font-medium text-sm text-gray-900">
                        {contact.firstName} {contact.lastName}
                      </div>
                      <div className="text-xs text-gray-500">{contact.email}</div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeStyle(contact.type)}`}>
                      {audienceService.getTypeLabel(contact.type)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {showSearchResults && searchQuery.length >= 2 && searchResults.length === 0 && !searchLoading && (
              <div className="absolute left-6 right-6 top-full mt-1 bg-white rounded-xl z-10 p-4 text-sm text-gray-500 text-center">
                Aucun contact trouve
              </div>
            )}
          </div>

          {/* Liste des contacts */}
          <div className="max-h-64 overflow-y-auto bg-white">
            {previewContacts.map(contact => (
              <div
                key={contact.email}
                className={`px-6 py-3 flex items-center justify-between transition-colors ${
                  contact.selected === false ? 'bg-gray-50 opacity-60' : ''
                }`}
              >
                <label className="flex items-center gap-3 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contact.selected !== false}
                    onChange={() => toggleContactSelection(contact.email)}
                    className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-2 focus:ring-primary-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-900">
                        {contact.firstName} {contact.lastName}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeStyle(contact.type)}`}>
                        {audienceService.getTypeLabel(contact.type)}
                      </span>
                      {contact.addedManually && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-xs font-medium">
                          Ajoute manuellement
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-2">
                      <span>{contact.email}</span>
                      {contact.studentName && (
                        <span className="text-violet-600">Parent de {contact.studentName}</span>
                      )}
                    </div>
                  </div>
                </label>
                {contact.addedManually && (
                  <button
                    type="button"
                    onClick={() => removeManualContact(contact.email)}
                    className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                  >
                    <X size={16} strokeWidth={1.75} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className={`p-4 rounded-xl text-sm ${validated ? 'bg-emerald-500/10' : 'bg-gray-50'}`}>
        <span className="font-medium text-gray-900">Audience : </span>
        {audienceType === 'everyone' && <span className="text-gray-600">Tous les contacts</span>}
        {audienceType === 'custom' && (
          validated ? (
            <span className="text-emerald-600">
              {selectedCount} contact(s) valide(s)
              {manualCount > 0 && ` (dont ${manualCount} ajoute(s) manuellement)`}
            </span>
          ) : (
            <span className="text-amber-600">
              {selectedTypes.length} type(s), {selectedPromotions.length} promotion(s) -
              <span className="font-medium"> Cliquez sur "Previsualiser" pour voir et valider les contacts</span>
            </span>
          )
        )}
      </div>
    </div>
  );
}

export default AudienceSelector;
