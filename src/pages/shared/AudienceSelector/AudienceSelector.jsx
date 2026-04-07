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

import React from 'react';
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
import useAudienceSelector from './useAudienceSelector';

function AudienceSelector({
  audience,
  onChange,
  promotions: rawPromotions = [],
  showPreviewButton = true,
  previewEndpoint = null, // Custom endpoint pour preview (optionnel)
  compact = false, // Mode compact pour les petits espaces
}) {
  const promotions = Array.isArray(rawPromotions) ? rawPromotions : [];
  const {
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
    selectedCount,
    totalCount,
    manualCount,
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
  } = useAudienceSelector({ audience, onChange, promotions });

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

  const resetValidation = () => {
    // This is handled internally by the hook now, but kept for reference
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
