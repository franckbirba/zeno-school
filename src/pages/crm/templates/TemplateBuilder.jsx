import React from 'react';
import {
  Upload, Trash2, Check, Save, ZoomIn, ZoomOut,
  ChevronLeft, ChevronRight, List, Layers,
} from 'lucide-react';
import {
  Page, PageHeader, Card, CardContent, Stack, Flex, Inline, Center,
  FormField, Input, SearchInput, Select,
  Button, IconButton,
  Alert, Badge, EmptyState,
  SubHeader, Text, Heading, Caption, Small, Strong, Label, Muted,
  ConfirmDialog,
} from '../../../components/ui';
import useTemplateBuilder from './useTemplateBuilder';

export default function TemplateBuilder() {
  const {
    pdfFile, numPages, currentPage, setCurrentPage,
    placedFields, selectedCrmField, setSelectedCrmField,
    hoveredField, setHoveredField, selectedPlacedField, setSelectedPlacedField,
    signers, selectedSigner, setSelectedSigner, signerOptions,
    isDrawing, isDragging, isResizing,
    zoom, setZoom, templateName, setTemplateName, searchQuery, setSearchQuery,
    loading, error, setError, success, currentStep, editingTemplateId,
    pdfCanvasRef, overlayCanvasRef, containerRef,
    groupedFields, categoryLabels, getSignerById, getFieldDisplayLabel, getAutoSignerForField,
    dialogProps,
    handleFileUpload, handleMouseDown, handleMouseMove, handleMouseUp,
    deleteField, updateFieldSigner, handleSubmitTemplate, resetForm,
    selectCrmField, addCustomSigner, removeCustomSigner,
  } = useTemplateBuilder();

  return (
    <Page className="h-[100vh] flex flex-col bg-[var(--bg-surface)] overflow-hidden">
      {/* Header */}
      <Stack gap={2} className="flex-shrink-0 px-6 py-5 border-b border-[var(--border-subtle)]">
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <PageHeader
              title="PDF Template Builder"
              subtitle="Create DocuSeal templates by mapping CRM fields to PDF positions"
            />
          </Stack>
          <StepIndicator currentStep={currentStep} />
        </Flex>
        <ProgressLabels currentStep={currentStep} />
      </Stack>

      {/* Alert Messages */}
      {error && (
        <Card className="flex-shrink-0 mx-6 mt-4">
          <Alert variant="error" title="Error" dismissible onDismiss={() => setError(null)}>{error}</Alert>
        </Card>
      )}
      {success && (
        <Card className="flex-shrink-0 mx-6 mt-4">
          <Alert variant="success" title="Success">{success}</Alert>
        </Card>
      )}

      {/* Main Content */}
      <Flex align="stretch" className="flex-1 min-h-0 overflow-hidden">
        {/* Left Sidebar - CRM Fields */}
        <CrmFieldsSidebar
          pdfFile={pdfFile}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          selectedCrmField={selectedCrmField}
          setSelectedCrmField={setSelectedCrmField}
          selectCrmField={selectCrmField}
          selectedSigner={selectedSigner}
          setSelectedSigner={setSelectedSigner}
          signerOptions={signerOptions}
          signers={signers}
          groupedFields={groupedFields}
          categoryLabels={categoryLabels}
          placedFields={placedFields}
          getSignerById={getSignerById}
          getAutoSignerForField={getAutoSignerForField}
          addCustomSigner={addCustomSigner}
          removeCustomSigner={removeCustomSigner}
        />

        {/* Center - PDF Viewer */}
        <Stack gap={0} className="flex-1 bg-[var(--bg-surface)]">
          {!pdfFile ? (
            <UploadArea
              editingTemplateId={editingTemplateId}
              templateName={templateName}
              onFileUpload={handleFileUpload}
              onCancelEdit={() => {
                resetForm();
              }}
            />
          ) : (
            <>
              <PdfToolbar
                pdfFile={pdfFile}
                numPages={numPages}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                zoom={zoom}
                setZoom={setZoom}
                onRemove={resetForm}
              />
              <Flex ref={containerRef} align="start" justify="center" className="flex-1 overflow-auto p-8">
                <Card className="bg-white shadow-lg rounded-lg relative" style={{ display: 'inline-block' }}>
                  <canvas ref={pdfCanvasRef} style={{ display: 'block', position: 'absolute', top: 0, left: 0 }} />
                  <canvas
                    ref={overlayCanvasRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    className={isResizing ? "cursor-nwse-resize" : isDragging ? "cursor-move" : selectedCrmField ? "cursor-crosshair" : "cursor-pointer"}
                    style={{ display: 'block', position: 'relative' }}
                  />
                </Card>
              </Flex>
            </>
          )}
        </Stack>

        {/* Right Sidebar - Placed Fields */}
        <PlacedFieldsSidebar
          pdfFile={pdfFile}
          placedFields={placedFields}
          numPages={numPages}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          selectedPlacedField={selectedPlacedField}
          setSelectedPlacedField={setSelectedPlacedField}
          hoveredField={hoveredField}
          setHoveredField={setHoveredField}
          signerOptions={signerOptions}
          getSignerById={getSignerById}
          getFieldDisplayLabel={getFieldDisplayLabel}
          deleteField={deleteField}
          updateFieldSigner={updateFieldSigner}
          templateName={templateName}
          setTemplateName={setTemplateName}
          editingTemplateId={editingTemplateId}
          loading={loading}
          onSubmit={handleSubmitTemplate}
          onReset={resetForm}
        />
      </Flex>
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}

// --- Sub-components ---

function StepIndicator({ currentStep }) {
  return (
    <Inline gap={2}>
      {[1, 2, 3].map((step) => (
        <Inline key={step} gap={1}>
          <Center className={`w-8 h-8 rounded-full text-sm font-medium ${currentStep >= step ? 'bg-primary-500 text-white' : 'bg-[var(--bg-elevated)] text-[var(--text-tertiary)]'}`}>
            {step}
          </Center>
          {step < 3 && <Flex className={`w-12 h-1 rounded-full ${currentStep > step ? 'bg-primary-500' : 'bg-[var(--bg-elevated)]'}`} />}
        </Inline>
      ))}
    </Inline>
  );
}

function ProgressLabels({ currentStep }) {
  return (
    <Inline gap={8} justify="end" className="mt-2">
      <Text variant="small" className={currentStep >= 1 ? 'font-medium text-primary-600' : ''}>Upload PDF</Text>
      <Text variant="small" className={currentStep >= 2 ? 'font-medium text-primary-600' : ''}>Add Fields</Text>
      <Text variant="small" className={currentStep >= 3 ? 'font-medium text-primary-600' : ''}>Save Template</Text>
    </Inline>
  );
}

function CrmFieldsSidebar({
  pdfFile, searchQuery, setSearchQuery,
  selectedCrmField, setSelectedCrmField,
  selectCrmField,
  selectedSigner, setSelectedSigner, signerOptions,
  signers, groupedFields, categoryLabels,
  placedFields, getSignerById, getAutoSignerForField,
  addCustomSigner, removeCustomSigner,
}) {
  const [newSignerName, setNewSignerName] = React.useState('');
  const [showAddSigner, setShowAddSigner] = React.useState(false);

  const autoSigner = selectedCrmField ? getAutoSignerForField(selectedCrmField) : null;
  const isForced = autoSigner && selectedCrmField?.type === 'signature';

  return (
    <Stack gap={0} className="w-80 border-r border-[var(--border-subtle)] h-full overflow-hidden">
      <Stack gap={3} className="flex-shrink-0 p-4">
        <SubHeader>Champs CRM</SubHeader>
        <SearchInput value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Rechercher un champ..." />

        {selectedCrmField && (
          <Card className="border-primary-200">
            <CardContent>
              <Stack gap={2}>
                <Stack gap={1}>
                  <Text variant="small" className="font-medium text-primary-900">Champ selectionne:</Text>
                  <Text variant="body" className="font-semibold text-primary-700">{selectedCrmField.name}</Text>
                </Stack>
                {isForced ? (
                  <Inline gap={2}>
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: autoSigner.color }} />
                    <Small className="text-primary-700">Auto: {autoSigner.name}</Small>
                  </Inline>
                ) : (
                  <FormField label="Assigner a:">
                    <Select
                      value={selectedSigner}
                      onChange={(val) => setSelectedSigner(parseInt(val))}
                      options={signerOptions}
                      fullWidth
                    />
                  </FormField>
                )}
                <Small className="text-primary-600">Cliquez et dessinez sur le PDF pour placer ce champ</Small>
                <Button variant="ghost" size="sm" onClick={() => setSelectedCrmField(null)}>Annuler</Button>
              </Stack>
            </CardContent>
          </Card>
        )}

        {pdfFile && (
          <Card>
            <CardContent>
              <Stack gap={2}>
                <SubHeader>Signataires</SubHeader>
                <Stack gap={1}>
                  {signers.map(signer => (
                    <Flex key={signer.id} justify="between" align="center">
                      <Inline gap={2}>
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: signer.color }} />
                        <Small>{signer.name}</Small>
                      </Inline>
                      {signer.custom && (
                        <IconButton icon={Trash2} size="xs" variant="danger-ghost" onClick={() => removeCustomSigner(signer.id)} title="Supprimer" />
                      )}
                    </Flex>
                  ))}
                </Stack>
                {showAddSigner ? (
                  <Inline gap={2}>
                    <Input
                      type="text"
                      value={newSignerName}
                      onChange={(e) => setNewSignerName(e.target.value)}
                      placeholder="Nom du signataire"
                      className="flex-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && newSignerName.trim()) {
                          addCustomSigner(newSignerName.trim());
                          setNewSignerName('');
                          setShowAddSigner(false);
                        }
                        if (e.key === 'Escape') setShowAddSigner(false);
                      }}
                    />
                    <Button size="sm" onClick={() => { if (newSignerName.trim()) { addCustomSigner(newSignerName.trim()); setNewSignerName(''); setShowAddSigner(false); } }}>OK</Button>
                  </Inline>
                ) : (
                  <Button variant="ghost" size="sm" onClick={() => setShowAddSigner(true)}>+ Ajouter un signataire</Button>
                )}
                <Small muted className="italic">Les champs sont auto-assignes selon leur categorie (legal, financier, etc.)</Small>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>

      <Stack gap={6} className="flex-1 min-h-0 overflow-y-auto p-4 pt-0">
        {Object.entries(groupedFields).map(([category, fields]) => (
          <Stack key={category} gap={2}>
            <SubHeader>{categoryLabels[category] || category}</SubHeader>
            <Stack gap={1}>
              {fields.map((field) => {
                const isPlaced = placedFields.some(f => f.crmFieldId === field.id);
                const isSelected = selectedCrmField?.id === field.id;
                return (
                  <Card
                    key={field.id} bordered hover={!!pdfFile}
                    onClick={() => pdfFile && selectCrmField(field)}
                    className={`cursor-pointer ${isSelected ? 'border-primary-200 text-primary-900' : isPlaced ? 'border-emerald-200 text-emerald-900' : 'border-[var(--border-subtle)] text-[var(--text-primary)]'} ${!pdfFile ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <CardContent>
                      <Flex justify="between" align="center">
                        <Text variant="value">{field.name}</Text>
                        {isPlaced && <Check size={18} strokeWidth={1.5} className="text-emerald-600" />}
                      </Flex>
                      <Small muted>{field.type} {field.required && '(requis)'}</Small>
                    </CardContent>
                  </Card>
                );
              })}
            </Stack>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}

function UploadArea({ editingTemplateId, templateName, onFileUpload, onCancelEdit }) {
  return (
    <Stack gap={8} className="flex-1 overflow-y-auto p-8">
      <Stack gap={8} className="max-w-4xl mx-auto">
        <Card className="p-8 text-center">
          <CardContent>
            <Center className="w-12 h-12 mx-auto mb-4 border border-[var(--border-subtle)] rounded-lg">
              <Upload size={18} strokeWidth={1.5} className="text-primary-500" />
            </Center>
            <Stack gap={2} align="center">
              <Heading level={3}>{editingTemplateId ? 'Charger le PDF pour modifier' : 'Creer un nouveau template'}</Heading>
              <Text variant="body" muted>
                {editingTemplateId
                  ? `Uploadez le PDF original de "${templateName}" pour modifier les champs`
                  : 'Uploadez un fichier PDF pour commencer a creer votre template'}
              </Text>
              <Inline gap={3}>
                <Label className="text-primary-600 hover:text-primary-700 inline-flex items-center gap-2 cursor-pointer">
                  <Upload size={18} strokeWidth={1.5} />
                  Choisir un PDF
                  <input type="file" accept="application/pdf" onChange={onFileUpload} className="hidden" />
                </Label>
                {editingTemplateId && <Button variant="ghost" onClick={onCancelEdit}>Annuler</Button>}
              </Inline>
            </Stack>
          </CardContent>
        </Card>

        {!editingTemplateId && (
          <Card className="border-primary-200 p-4">
            <CardContent>
              <Inline gap={3} align="start">
                <Center className="w-8 h-8 border border-[var(--border-subtle)] rounded-lg flex-shrink-0">
                  <List size={18} strokeWidth={1.5} className="text-primary-600" />
                </Center>
                <Stack gap={1}>
                  <Strong className="text-primary-900">Modifier un template existant ?</Strong>
                  <Text variant="body" className="text-primary-700">
                    Pour modifier un template existant, rendez-vous dans le module{' '}
                    <Strong>Documents & Templates</Strong> et cliquez sur l'icone de modification a cote du template souhaite.
                  </Text>
                </Stack>
              </Inline>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Stack>
  );
}

function PdfToolbar({ pdfFile, numPages, currentPage, setCurrentPage, zoom, setZoom, onRemove }) {
  return (
    <Flex justify="between" align="center" className="px-4 py-3 border-b border-[var(--border-subtle)]">
      <Inline gap={4}>
        <Text variant="value">{pdfFile.name}</Text>
        <Button variant="danger-ghost" size="sm" onClick={onRemove}>Remove</Button>
      </Inline>
      <Inline gap={6}>
        {numPages > 1 && (
          <Inline gap={2}>
            <IconButton icon={ChevronLeft} onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} title="Previous Page" />
            <Text variant="value" className="min-w-[80px] text-center">Page {currentPage} / {numPages}</Text>
            <IconButton icon={ChevronRight} onClick={() => setCurrentPage(Math.min(numPages, currentPage + 1))} disabled={currentPage === numPages} title="Next Page" />
          </Inline>
        )}
        <Inline gap={2}>
          <IconButton icon={ZoomOut} onClick={() => setZoom(Math.max(0.5, zoom - 0.1))} title="Zoom Out" />
          <Text variant="value" className="w-16 text-center">{Math.round(zoom * 100)}%</Text>
          <IconButton icon={ZoomIn} onClick={() => setZoom(Math.min(2, zoom + 0.1))} title="Zoom In" />
        </Inline>
      </Inline>
    </Flex>
  );
}

function PlacedFieldsSidebar({
  pdfFile, placedFields, numPages, currentPage, setCurrentPage,
  selectedPlacedField, setSelectedPlacedField,
  hoveredField, setHoveredField,
  signerOptions, getSignerById, getFieldDisplayLabel,
  deleteField, updateFieldSigner,
  templateName, setTemplateName, editingTemplateId,
  loading, onSubmit, onReset,
}) {
  return (
    <Stack gap={0} className="w-80 border-l border-[var(--border-subtle)] h-full overflow-hidden">
      <Stack gap={0} className="flex-shrink-0 p-4">
        <SubHeader>Placed Fields ({placedFields.length})</SubHeader>
      </Stack>

      <Stack gap={0} className="flex-1 min-h-0 overflow-y-auto p-4 pt-0">
        {placedFields.length === 0 ? (
          <EmptyState icon={Layers} title="No fields placed yet" description="Select a field and draw on the PDF" />
        ) : (
          <Stack gap={4}>
            {Array.from({ length: numPages }, (_, i) => i + 1).map(pageNum => {
              const pageFields = placedFields.filter(f => f.page === pageNum);
              if (pageFields.length === 0) return null;

              return (
                <Stack key={pageNum} gap={2}>
                  <Flex justify="between" align="center" className="px-2">
                    <SubHeader>Page {pageNum}</SubHeader>
                    <Caption>{pageFields.length} field{pageFields.length !== 1 ? 's' : ''}</Caption>
                  </Flex>
                  <Stack gap={2}>
                    {pageFields.map((field) => {
                      const isSelected = selectedPlacedField === field.id;
                      const isHovered = hoveredField === field.id;
                      const isOnCurrentPage = field.page === currentPage;
                      const fieldSigner = getSignerById(field.signerId);

                      return (
                        <Card
                          key={field.id} bordered hover
                          onClick={() => { setSelectedPlacedField(field.id); if (!isOnCurrentPage) setCurrentPage(field.page); }}
                          onMouseEnter={() => setHoveredField(field.id)}
                          onMouseLeave={() => setHoveredField(null)}
                          className={`cursor-pointer ${isSelected ? 'border-amber-200' : isHovered ? 'border-[var(--border-default)]' : isOnCurrentPage ? 'border-[var(--border-subtle)]' : 'border-[var(--border-subtle)] opacity-60'}`}
                          style={{ borderLeftWidth: '3px', borderLeftColor: isSelected ? '#f59e0b' : fieldSigner?.color || '#e5e7eb' }}
                        >
                          <CardContent>
                            <Flex justify="between" align="start">
                              <Stack gap={1} className="flex-1">
                                <Inline gap={2}>
                                  <Text variant="value" className={isSelected ? 'text-amber-900' : ''}>{getFieldDisplayLabel(field)}</Text>
                                </Inline>
                                <Small muted>{field.type}{!isOnCurrentPage && ' - Click to view'}</Small>
                                <FormField label="Signataire:" className="mt-2">
                                  <Select
                                    value={field.signerId}
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(val) => { updateFieldSigner(field.id, parseInt(val)); }}
                                    options={signerOptions}
                                    fullWidth
                                    style={{ borderLeft: `3px solid ${fieldSigner?.color}` }}
                                  />
                                </FormField>
                              </Stack>
                              <IconButton icon={Trash2} variant="danger-ghost" onClick={(e) => { e.stopPropagation(); deleteField(field.id); }} title="Delete field" />
                            </Flex>
                            {isSelected && (
                              <Stack className="mt-2 pt-2 border-t border-amber-200">
                                <Small className="text-amber-700 font-medium">Selected - Drag to move, resize with handles</Small>
                              </Stack>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </Stack>
                </Stack>
              );
            })}
          </Stack>
        )}
      </Stack>

      {pdfFile && (
        <Stack gap={3} className="flex-shrink-0 p-4 border-t border-[var(--border-subtle)]">
          <FormField label="Nom du Template">
            <Input type="text" value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="ex: Contrat d'inscription etudiant" />
          </FormField>
          <Button icon={Save} onClick={onSubmit} loading={loading} disabled={!templateName.trim() || placedFields.length === 0} className="w-full">
            {loading ? (editingTemplateId ? 'Mise a jour...' : 'Creation...') : (editingTemplateId ? 'Mettre a jour le template' : 'Creer le template')}
          </Button>
          <Center>
            <Small muted className="text-center">
              {editingTemplateId ? "Un nouveau template sera cree (l'ancien sera remplace)" : 'Ceci creera un nouveau template dans DocuSeal'}
            </Small>
          </Center>
          {editingTemplateId && <Button variant="ghost" onClick={onReset} className="w-full">Annuler la modification</Button>}
        </Stack>
      )}
    </Stack>
  );
}
