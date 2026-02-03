/**
 * AudienceSelector Component
 *
 * Composant réutilisable pour la sélection d'audience (ciblage de contacts).
 * Utilisé par les événements, campagnes email, communications, etc.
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
import audienceService, { CONTACT_TYPES } from '../../services/audienceService';

function AudienceSelector({
  audience,
  onChange,
  promotions = [],
  showPreviewButton = true,
  previewEndpoint = null, // Custom endpoint pour preview (optionnel)
  compact = false, // Mode compact pour les petits espaces
}) {
  // États de sélection
  const [selectedTypes, setSelectedTypes] = useState(audience?.contactTypes || []);
  const [selectedPromotions, setSelectedPromotions] = useState(audience?.promotionIds || []);
  const [audienceType, setAudienceType] = useState(audience?.type || 'everyone');

  // État pour les programmes candidats
  const [candidatePrograms, setCandidatePrograms] = useState([]);
  const [selectedCandidatePrograms, setSelectedCandidatePrograms] = useState(audience?.candidatePrograms || []);
  const [programsLoading, setProgramsLoading] = useState(false);

  // État pour la prévisualisation et validation
  const [previewContacts, setPreviewContacts] = useState(audience?.selectedContacts || []);
  const [showPreview, setShowPreview] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [validated, setValidated] = useState(audience?.validated || false);

  // État pour la recherche manuelle
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Stats par type
  const [statsByType, setStatsByType] = useState({});

  // Charger les programmes candidats quand "candidate" est sélectionné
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

  // Charger la prévisualisation des contacts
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

      // Marquer tous comme sélectionnés par défaut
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

  // Basculer la sélection d'un contact
  const toggleContactSelection = (email) => {
    setPreviewContacts(prev =>
      prev.map(c =>
        c.email === email ? { ...c, selected: !c.selected } : c
      )
    );
    setValidated(true);
  };

  // Sélectionner/désélectionner tous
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
      // Filtrer ceux déjà dans la liste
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

  // Retirer un contact ajouté manuellement
  const removeManualContact = (email) => {
    setPreviewContacts(prev => prev.filter(c => c.email !== email));
    setValidated(true);
  };

  // Valider la liste
  const validateSelection = () => {
    setValidated(true);
    setShowPreview(false);
  };

  // Stats de sélection
  const selectedCount = previewContacts.filter(c => c.selected).length;
  const totalCount = previewContacts.length;
  const manualCount = previewContacts.filter(c => c.addedManually).length;

  // Style pour type de contact
  const getTypeStyle = (type) => audienceService.getTypeStyle(type);

  return (
    <div className="space-y-4">
      {/* Audience type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Cible</label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetAll}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              audienceType === 'everyone'
                ? 'bg-primary-100 text-primary-700 border-2 border-primary-300'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Tous
          </button>
          <button
            type="button"
            onClick={() => {
              setAudienceType('custom');
              resetValidation();
            }}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              audienceType === 'custom'
                ? 'bg-primary-100 text-primary-700 border-2 border-primary-300'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Personnalisé
          </button>
        </div>
      </div>

      {/* Contact types + Promotions en mode personnalisé */}
      {audienceType === 'custom' && (
        <>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Types de contacts
              {!compact && (
                <span className="text-xs text-gray-500 ml-2">
                  (si promotions sélectionnées: parents = parents des étudiants de ces promotions)
                </span>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              {CONTACT_TYPES.map(type => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => toggleType(type.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    selectedTypes.includes(type.id)
                      ? `bg-${type.color}-100 text-${type.color}-700 border-2 border-${type.color}-300`
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {selectedTypes.includes(type.id) && <Check size={14} />}
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {promotions.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Promotions</label>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {promotions.map(promo => (
                  <button
                    key={promo._id || promo.id}
                    type="button"
                    onClick={() => togglePromotion(promo._id || promo.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                      selectedPromotions.includes(promo._id || promo.id)
                        ? 'bg-indigo-100 text-indigo-700 border-2 border-indigo-300'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {selectedPromotions.includes(promo._id || promo.id) && <Check size={14} />}
                    {promo.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sélecteur de programmes candidats */}
          {selectedTypes.includes('candidate') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Programmes candidats
                <span className="text-xs text-gray-500 ml-2">(filtre optionnel)</span>
              </label>
              {programsLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 size={16} className="animate-spin" />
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
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                        selectedCandidatePrograms.includes(prog.id)
                          ? 'bg-amber-100 text-amber-700 border-2 border-amber-300'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {selectedCandidatePrograms.includes(prog.id) && <Check size={14} />}
                      {prog.label}
                    </button>
                  ))}
                </div>
              )}
              {selectedCandidatePrograms.length === 0 && candidatePrograms.length > 0 && (
                <p className="text-xs text-gray-400 mt-1">
                  Aucun programme sélectionné = tous les candidats
                </p>
              )}
            </div>
          )}

          {/* Bouton prévisualisation */}
          {showPreviewButton && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={loadPreview}
                disabled={previewLoading}
                className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {previewLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Eye size={16} />
                )}
                Prévisualiser les contacts
              </button>
              {validated && (
                <span className="text-sm text-emerald-600 flex items-center gap-1">
                  <CheckCircle size={14} />
                  Liste validée ({selectedCount} contacts)
                </span>
              )}
            </div>
          )}
        </>
      )}

      {/* Preview des contacts */}
      {showPreview && audienceType === 'custom' && (
        <div className="border border-gray-200 rounded-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h4 className="font-medium text-gray-900">
                Contacts correspondants ({totalCount})
              </h4>
              <div className="flex gap-2">
                {Object.entries(statsByType).map(([type, count]) => (
                  <span key={type} className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeStyle(type)}`}>
                    {audienceService.getTypeLabel(type)}: {count}
                  </span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X size={18} />
            </button>
          </div>

          {/* Barre d'actions */}
          <div className="bg-white px-4 py-2 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={previewContacts.length > 0 && previewContacts.every(c => c.selected)}
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-gray-600">Tout sélectionner</span>
              </label>
              <span className="text-sm text-gray-500">
                {selectedCount} / {totalCount} sélectionnés
              </span>
            </div>
            <button
              type="button"
              onClick={validateSelection}
              className="px-3 py-1.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1.5"
            >
              <CheckCircle size={14} />
              Valider la sélection
            </button>
          </div>

          {/* Recherche manuelle */}
          <div className="bg-white px-4 py-2 border-b border-gray-100 relative">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchContacts(e.target.value);
                }}
                placeholder="Rechercher et ajouter un contact manuellement..."
                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              {searchLoading && (
                <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-gray-400" />
              )}
            </div>

            {/* Résultats de recherche */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute left-4 right-4 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                {searchResults.map(contact => (
                  <button
                    key={contact.email}
                    type="button"
                    onClick={() => addManualContact(contact)}
                    className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center justify-between border-b border-gray-100 last:border-0"
                  >
                    <div>
                      <div className="font-medium text-sm text-gray-900">
                        {contact.firstName} {contact.lastName}
                      </div>
                      <div className="text-xs text-gray-500">{contact.email}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeStyle(contact.type)}`}>
                      {audienceService.getTypeLabel(contact.type)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {showSearchResults && searchQuery.length >= 2 && searchResults.length === 0 && !searchLoading && (
              <div className="absolute left-4 right-4 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-3 text-sm text-gray-500 text-center">
                Aucun contact trouvé
              </div>
            )}
          </div>

          {/* Liste des contacts */}
          <div className="max-h-64 overflow-y-auto">
            {previewContacts.map(contact => (
              <div
                key={contact.email}
                className={`px-4 py-2 flex items-center justify-between border-b border-gray-100 last:border-0 ${
                  contact.selected === false ? 'bg-gray-50 opacity-60' : 'bg-white'
                }`}
              >
                <label className="flex items-center gap-3 flex-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contact.selected !== false}
                    onChange={() => toggleContactSelection(contact.email)}
                    className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm text-gray-900">
                        {contact.firstName} {contact.lastName}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${getTypeStyle(contact.type)}`}>
                        {audienceService.getTypeLabel(contact.type)}
                      </span>
                      {contact.addedManually && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-xs font-medium">
                          Ajouté manuellement
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-2">
                      <span>{contact.email}</span>
                      {contact.studentName && (
                        <span className="text-purple-600">• Parent de {contact.studentName}</span>
                      )}
                    </div>
                  </div>
                </label>
                {contact.addedManually && (
                  <button
                    type="button"
                    onClick={() => removeManualContact(contact.email)}
                    className="text-gray-400 hover:text-red-500 p-1"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className={`p-3 rounded-lg text-sm ${validated ? 'bg-emerald-50 border border-emerald-200' : 'bg-gray-50'}`}>
        <span className="font-medium">Audience : </span>
        {audienceType === 'everyone' && 'Tous les contacts'}
        {audienceType === 'custom' && (
          validated ? (
            <span className="text-emerald-700">
              {selectedCount} contact(s) validé(s)
              {manualCount > 0 && ` (dont ${manualCount} ajouté(s) manuellement)`}
            </span>
          ) : (
            <span className="text-amber-600">
              {selectedTypes.length} type(s), {selectedPromotions.length} promotion(s) -
              <span className="font-medium"> Cliquez sur "Prévisualiser" pour voir et valider les contacts</span>
            </span>
          )
        )}
      </div>
    </div>
  );
}

export default AudienceSelector;
