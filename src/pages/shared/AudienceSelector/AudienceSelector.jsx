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
import { Button, IconButton, Checkbox, Input, Label, SearchInput, Strong, Muted, Text, Inline } from '../../../components/ui';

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

  // "everyone" est toujours considéré comme validé (choix explicite de l'admin)
  // Les autres types nécessitent une validation via preview/sélection
  const isValidated = audienceType === 'everyone' ? true : validated;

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
      selectedContacts: isValidated ? selectedContacts : [],
      validated: isValidated,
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
        <Label>Cible</Label>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            icon={audienceType === 'everyone' ? Check : undefined}
            onClick={resetAll}
            className={`rounded-full ${
              audienceType === 'everyone'
                ? 'bg-primary-500/10 text-primary-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Tous
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={audienceType === 'custom' ? Check : undefined}
            onClick={() => {
              setAudienceType('custom');
              resetValidation();
            }}
            className={`rounded-full ${
              audienceType === 'custom'
                ? 'bg-primary-500/10 text-primary-600'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Personnalise
          </Button>
        </div>
      </div>

      {/* Contact types + Promotions en mode personnalise */}
      {audienceType === 'custom' && (
        <>
          <div>
            <Label>
              Types de contacts
              {!compact && (
                <Muted className="text-xs ml-2">
                  (si promotions selectionnees: parents = parents des etudiants de ces promotions)
                </Muted>
              )}
            </Label>
            <div className="flex flex-wrap gap-2">
              {CONTACT_TYPES.map(type => (
                <Button
                  key={type.id}
                  variant="ghost"
                  size="sm"
                  icon={selectedTypes.includes(type.id) ? Check : undefined}
                  onClick={() => toggleType(type.id)}
                  className={`rounded-full ${
                    selectedTypes.includes(type.id)
                      ? getTypeStyle(type.id)
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </Button>
              ))}
            </div>
          </div>

          {promotions.length > 0 && (
            <div>
              <Label>Promotions</Label>
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {promotions.map(promo => (
                  <Button
                    key={promo._id || promo.id}
                    variant="ghost"
                    size="sm"
                    icon={selectedPromotions.includes(promo._id || promo.id) ? Check : undefined}
                    onClick={() => togglePromotion(promo._id || promo.id)}
                    className={`rounded-full ${
                      selectedPromotions.includes(promo._id || promo.id)
                        ? 'bg-indigo-500/10 text-indigo-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {promo.name}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Selecteur de programmes candidats */}
          {selectedTypes.includes('candidate') && (
            <div>
              <Label>
                Programmes candidats
                <Muted className="text-xs ml-2">(filtre optionnel)</Muted>
              </Label>
              {programsLoading ? (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Loader2 size={16} strokeWidth={1.75} className="animate-spin" />
                  Chargement des programmes...
                </div>
              ) : candidatePrograms.length === 0 ? (
                <Muted>Aucun programme disponible</Muted>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {candidatePrograms.map(prog => (
                    <Button
                      key={prog.id}
                      variant="ghost"
                      size="sm"
                      icon={selectedCandidatePrograms.includes(prog.id) ? Check : undefined}
                      onClick={() => toggleCandidateProgram(prog.id)}
                      className={`rounded-full ${
                        selectedCandidatePrograms.includes(prog.id)
                          ? 'bg-amber-500/10 text-amber-600'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {prog.label}
                    </Button>
                  ))}
                </div>
              )}
              {selectedCandidatePrograms.length === 0 && candidatePrograms.length > 0 && (
                <Muted className="text-xs mt-1">
                  Aucun programme selectionne = tous les candidats
                </Muted>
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
                <Inline gap={1.5} className="text-sm text-emerald-600">
                  <CheckCircle size={16} strokeWidth={1.75} />
                  Liste validee ({selectedCount} contacts)
                </Inline>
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
              <Strong>
                Contacts correspondants ({totalCount})
              </Strong>
              <div className="flex gap-2">
                {Object.entries(statsByType).map(([type, count]) => (
                  <span key={type} className={`px-3 py-1 rounded-full text-xs font-medium ${getTypeStyle(type)}`}>
                    {audienceService.getTypeLabel(type)}: {count}
                  </span>
                ))}
              </div>
            </div>
            <IconButton
              icon={X}
              variant="ghost"
              size="sm"
              onClick={() => setShowPreview(false)}
            />
          </div>

          {/* Barre d'actions */}
          <div className="bg-white px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Checkbox
                label="Tout selectionner"
                checked={previewContacts.length > 0 && previewContacts.every(c => c.selected)}
                onChange={toggleSelectAll}
              />
              <Muted>
                {selectedCount} / {totalCount} selectionnes
              </Muted>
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
              <SearchInput
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchContacts(e.target.value);
                }}
                placeholder="Rechercher et ajouter un contact manuellement..."
                loading={searchLoading}
              />
            </div>

            {/* Resultats de recherche */}
            {showSearchResults && searchResults.length > 0 && (
              <div className="absolute left-6 right-6 top-full mt-1 bg-white rounded-xl overflow-hidden z-10 max-h-48 overflow-y-auto">
                {searchResults.map(contact => (
                  <Button
                    key={contact.email}
                    variant="ghost"
                    onClick={() => addManualContact(contact)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center justify-between"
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
                  </Button>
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
                <div className="flex items-center gap-3 flex-1">
                  <Checkbox
                    checked={contact.selected !== false}
                    onChange={() => toggleContactSelection(contact.email)}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Strong className="text-sm">
                        {contact.firstName} {contact.lastName}
                      </Strong>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeStyle(contact.type)}`}>
                        {audienceService.getTypeLabel(contact.type)}
                      </span>
                      {contact.addedManually && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-xs font-medium">
                          Ajoute manuellement
                        </span>
                      )}
                    </div>
                    <Inline gap={2} className="text-xs text-gray-500">
                      <Text>{contact.email}</Text>
                      {contact.studentName && (
                        <Text className="text-violet-600">Parent de {contact.studentName}</Text>
                      )}
                    </Inline>
                  </div>
                </div>
                {contact.addedManually && (
                  <IconButton
                    icon={X}
                    variant="ghost"
                    size="sm"
                    onClick={() => removeManualContact(contact.email)}
                    className="hover:text-red-500 hover:bg-red-500/10"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Summary */}
      <div className={`p-4 rounded-xl text-sm ${validated ? 'bg-emerald-500/10' : 'bg-gray-50'}`}>
        <Strong>Audience : </Strong>
        {audienceType === 'everyone' && <Text className="text-gray-600">Tous les contacts</Text>}
        {audienceType === 'custom' && (
          validated ? (
            <Text className="text-emerald-600">
              {selectedCount} contact(s) valide(s)
              {manualCount > 0 && ` (dont ${manualCount} ajoute(s) manuellement)`}
            </Text>
          ) : (
            <Text className="text-amber-600">
              {selectedTypes.length} type(s), {selectedPromotions.length} promotion(s) -
              <Strong> Cliquez sur "Previsualiser" pour voir et valider les contacts</Strong>
            </Text>
          )
        )}
      </div>
    </div>
  );
}

export default AudienceSelector;
