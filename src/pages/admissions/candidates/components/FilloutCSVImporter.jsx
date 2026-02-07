import React, { useState, useRef } from 'react';
import { Upload, AlertCircle, CheckCircle, FileText, Users, ChevronRight, ArrowRight } from 'lucide-react';
import { useCrmStore } from '../../../../store/crmStore';
import { Modal, Button, Card, Alert, Badge, FormField, Select, Table, TableHead, TableBody, TableRow, TableHeader, TableCell, LoadingSpinner, ProgressBar, Stack, Flex, Inline, Grid, Center, Muted } from '../../../../components/ui';

/**
 * FilloutCSVImporter - Importateur CSV pour les formulaires Fillout
 *
 * Permet d'importer des etudiants depuis le CSV Fillout Inscription
 * avec mapping automatique des champs et integration au pipeline d'admissions
 */
export default function FilloutCSVImporter({ onClose, onImportComplete }) {
  const [file, setFile] = useState(null);
  const [parseResult, setParseResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [step, setStep] = useState(1); // 1: Upload, 2: Configure, 3: Preview, 4: Import
  const [selectedStage, setSelectedStage] = useState('enrolled'); // enrolled = inscrit (premiere tranche payee)
  const [selectedType, setSelectedType] = useState('student');
  const fileInputRef = useRef(null);

  const { addContact } = useCrmStore();

  // Stages disponibles dans le pipeline d'admissions
  const ADMISSION_STAGES = [
    { value: 'lead', label: 'Lead (prospect)', color: 'gray' },
    { value: 'candidate', label: 'Candidat', color: 'blue' },
    { value: 'test_sent', label: 'Tests envoyes', color: 'indigo' },
    { value: 'test_passed', label: 'Tests reussis', color: 'purple' },
    { value: 'interview', label: 'Entretien', color: 'violet' },
    { value: 'admitted', label: 'Admis', color: 'green' },
    { value: 'enrolled', label: 'Inscrit (1ere tranche)', color: 'emerald' },
    { value: 'student', label: 'Etudiant actif', color: 'teal' },
  ];

  const CONTACT_TYPES = [
    { value: 'student', label: 'Etudiant' },
    { value: 'candidate', label: 'Candidat' },
    { value: 'parent', label: 'Parent' },
    { value: 'lead', label: 'Lead' },
  ];

  /**
   * Parser le CSV Fillout (separateur: point-virgule)
   */
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('Le fichier CSV doit contenir au moins une ligne de donnees');
    }

    const headers = lines[0].split(';').map(h => h.trim());
    const contacts = [];
    const errors = [];

    console.log('Headers detectes:', headers.length, 'colonnes');

    // Mapping des colonnes Fillout vers le modele CRM
    const fieldMapping = {
      'Submission ID': 'fillout.submissionId',
      'Last updated': 'fillout.lastUpdated',
      'Status': 'fillout.status',
      'Created records': 'fillout.airtableRecordId',
      'Url': 'fillout.url',
      'Network ID': 'fillout.networkId',

      'Nom': 'lastName',
      'Prenoms': 'firstName',
      'Sous quel prenom preferez vous etre appele(e) a l\'ecole ?': 'preferredName',
      'Date de naissance': 'birthDate',
      'Lieu de naissance': 'birthPlace',
      'Nationalite': 'nationality',
      'Adresse de residence': 'address.street',
      'Ville de residence': 'address.city',
      'Pays de residence': 'address.country',
      'Adresse mail personnelle': 'email',
      'Numero de telephone de l\'etudiant(e)': 'phone',
      'Genre': 'gender',

      // Bac
      'Quel diplome du Bac avez vous ? :': 'bac.type',
      'Precisez en la serie': 'bac.series',
      'Precisez le type et la specialite liee': 'bac.specialty',
      'Numero de table ou d\'inscription': 'bac.number',
      'Annee d\'obtention du Bac ou du diplome equivalent': 'bac.year',
      'Precisez la nationalite du Bac, ou son equivalent, obtenu': 'bac.nationality',
      'Nom du lycee ou vous avez eu votre Bac ou equivalent': 'bac.highSchool.name',
      'Ville du lycee': 'bac.highSchool.city',
      'Pays du lycee': 'bac.highSchool.country',

      // Etudes superieures
      'Avez-vous suivi des etudes superieures apres l\'obtention de votre baccalaureat ou equivalent ?': 'higherEducation.hasStudies',
      'Denomination de la formation': 'higherEducation.program',
      'Diplome obtenu': 'higherEducation.diploma',
      'Nom de l\'universite': 'higherEducation.university.name',
      'Ville de l\'universite': 'higherEducation.university.city',
      'Pays de l\'universite': 'higherEducation.university.country',

      // Sante
      'Souffrez-vous d\'une allergie particuliere ?': 'allergies',
      'Quelle est votre preference pour la pratique d\'activites sportives ?': 'sportsPreference',

      // Referent financier
      'Nom du referent financier': 'financialGuardian.lastName',
      'Prenom du referent financier': 'financialGuardian.firstName',
      'Nature de la relation avec l\'etudiant(e) inscrit(e)': 'financialGuardian.relation',
      'Emploi/Fonction du referent financier': 'financialGuardian.job',
      'Numero de telephone du referent financier': 'financialGuardian.phone',
      'Adresse mail du referent financier': 'financialGuardian.email',

      // Referent pedagogique
      'Nom du referent pedagogique': 'legalGuardian.lastName',
      'Prenom du referent pedagogique': 'legalGuardian.firstName',
      'Nature de la relation avec l\'etudiant(e) inscrit(e) (1)': 'legalGuardian.relation',
      'Emploi/Fonction du referent pedagogique': 'legalGuardian.job',
      'Numero de telephone du referent pedagogique': 'legalGuardian.phone',
      'Adresse mail fonctionnelle du referent pedagogique': 'legalGuardian.email',
    };

    // Parser chaque ligne
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values = line.split(';').map(v => v.trim());

      if (values.length !== headers.length) {
        errors.push(`Ligne ${i + 1}: Nombre de colonnes incorrect (${values.length} vs ${headers.length})`);
        continue;
      }

      const rawData = {};
      headers.forEach((header, index) => {
        rawData[header] = values[index];
      });

      // Validation email
      const email = rawData['Adresse mail personnelle'];
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push(`Ligne ${i + 1}: Email invalide ou manquant (${email})`);
        continue;
      }

      // Construire l'objet contact avec mapping
      const contact = {
        id: `CONTACT-${Date.now()}-${i}`,
        type: selectedType,
        status: selectedStage,
        createdAt: new Date().toISOString(),
        tags: ['fillout-import', selectedStage],
        notes: '',
      };

      // Appliquer le mapping
      Object.entries(fieldMapping).forEach(([csvField, crmPath]) => {
        const value = rawData[csvField];
        if (value && value !== '') {
          setNestedValue(contact, crmPath, value);
        }
      });

      // Construire le nom complet pour les referents
      if (contact.financialGuardian) {
        contact.financialGuardian.name = `${contact.financialGuardian.firstName || ''} ${contact.financialGuardian.lastName || ''}`.trim();
      }
      if (contact.legalGuardian) {
        contact.legalGuardian.name = `${contact.legalGuardian.firstName || ''} ${contact.legalGuardian.lastName || ''}`.trim();
      }

      // Convertir higherEducation.hasStudies en boolean
      if (contact.higherEducation?.hasStudies) {
        contact.higherEducation.hasStudies = contact.higherEducation.hasStudies.toLowerCase() === 'oui';
      }

      contacts.push(contact);
    }

    return { contacts, errors, total: lines.length - 1 };
  };

  /**
   * Fonction utilitaire pour definir une valeur dans un objet nested
   */
  const setNestedValue = (obj, path, value) => {
    const keys = path.split('.');
    let current = obj;

    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]];
    }

    current[keys[keys.length - 1]] = value;
  };

  /**
   * Gerer la selection du fichier
   */
  const handleFileSelect = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      alert('Veuillez selectionner un fichier CSV');
      return;
    }

    setFile(selectedFile);
    setParseResult(null);
    setImportResult(null);
    setStep(2);

    // Lire et parser le fichier
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = parseCSV(e.target.result);
        setParseResult(result);
        console.log(`Parsed ${result.contacts.length} contacts from CSV`);
      } catch (error) {
        console.error('Parse error:', error);
        setParseResult({
          contacts: [],
          errors: [error.message],
          total: 0,
        });
      }
    };
    reader.readAsText(selectedFile, 'UTF-8');
  };

  /**
   * Importer les contacts
   */
  const handleImport = async () => {
    if (!parseResult || parseResult.contacts.length === 0) return;

    setImporting(true);
    setImportResult({ imported: [], failed: [], duplicates: [] });
    setStep(4);

    for (const contact of parseResult.contacts) {
      try {
        // Verifier les doublons par email
        // TODO: Appeler l'API pour verifier les doublons

        addContact({
          ...contact,
          type: selectedType,
          status: selectedStage,
        });

        setImportResult(prev => ({
          ...prev,
          imported: [...prev.imported, contact],
        }));
      } catch (error) {
        console.error('[Import] Erreur:', error);
        setImportResult(prev => ({
          ...prev,
          failed: [...prev.failed, { contact, error: error.message }],
        }));
      }
    }

    setImporting(false);
  };

  /**
   * Finaliser et fermer
   */
  const handleFinish = () => {
    onImportComplete && onImportComplete(importResult);
    onClose();
  };

  // Footer content based on current step
  const renderFooter = () => {
    return (
      <Flex justify="between" className="w-full">
        <Inline gap={2}>
          {file && (
            <Inline gap={2}>
              <FileText size={16} strokeWidth={1.75} className="text-gray-500" />
              <Muted className="text-sm text-gray-500">{file.name}</Muted>
            </Inline>
          )}
        </Inline>
        <Inline gap={3}>
          {step === 1 && (
            <Button variant="secondary" onClick={onClose}>
              Annuler
            </Button>
          )}
          {step === 2 && (
            <>
              <Button variant="secondary" onClick={() => setStep(1)}>
                Retour
              </Button>
              <Button
                onClick={() => setStep(3)}
                disabled={!parseResult || parseResult.contacts.length === 0}
                icon={ArrowRight}
                iconPosition="right"
              >
                Continuer
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              <Button variant="secondary" onClick={() => setStep(2)}>
                Retour
              </Button>
              <Button
                onClick={handleImport}
                icon={Users}
                className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl"
              >
                Importer {parseResult.contacts.length} contacts
              </Button>
            </>
          )}
          {step === 4 && !importing && (
            <Button onClick={handleFinish}>
              Terminer
            </Button>
          )}
        </Inline>
      </Flex>
    );
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Import CSV Fillout"
      subtitle="Importer des etudiants depuis le formulaire Fillout Inscription"
      size="xl"
      footer={renderFooter()}
    >
      <Stack gap={6}>
        {/* Progress Stepper */}
        <Card className="p-4">
          <Flex justify="between">
            {[
              { num: 1, label: 'Upload' },
              { num: 2, label: 'Configuration' },
              { num: 3, label: 'Apercu' },
              { num: 4, label: 'Import' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <Inline gap={2}>
                  <Center className={`w-8 h-8 rounded-full text-sm font-semibold ${
                    step >= s.num ? 'bg-primary-500 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {s.num}
                  </Center>
                  <span className={`text-sm font-medium ${
                    step >= s.num ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {s.label}
                  </span>
                </Inline>
                {idx < 3 && (
                  <ChevronRight size={18} strokeWidth={1.75} className={`mx-2 ${
                    step > s.num ? 'text-primary-500' : 'text-gray-300'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </Flex>
        </Card>

        {/* Step 1: Upload */}
        {step === 1 && (
          <Stack gap={6}>
            <Card
              hover
              onClick={() => fileInputRef.current?.click()}
              className="p-12 text-center border-2 border-dashed border-gray-300 hover:border-primary-400 cursor-pointer"
            >
              <Upload size={48} strokeWidth={1.75} className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Selectionnez un fichier CSV
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Fichier d'export du formulaire Fillout Inscription PGE CIV
              </p>
              <Button
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
              >
                Parcourir
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
            </Card>

            <Alert variant="info" title="Format attendu">
              Fichier CSV avec separateur point-virgule (;) exporte depuis Fillout
            </Alert>
          </Stack>
        )}

        {/* Step 2: Configuration */}
        {step === 2 && parseResult && (
          <Stack gap={6}>
            <Alert
              variant="success"
              title={`${parseResult.contacts.length} contacts detectes`}
            >
              {parseResult.errors.length > 0 && (
                <span>{parseResult.errors.length} erreur(s) detectee(s)</span>
              )}
            </Alert>

            <Stack gap={4}>
              <FormField label="Statut dans le pipeline d'admissions">
                <Select
                  value={selectedStage}
                  onChange={(e) => setSelectedStage(e.target.value)}
                >
                  {ADMISSION_STAGES.map(stage => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </Select>
                <p className="text-sm text-gray-500 mt-1.5">
                  Les contacts importes seront assignes a cette etape du pipeline
                </p>
              </FormField>

              <FormField label="Type de contact">
                <Select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                >
                  {CONTACT_TYPES.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </Select>
              </FormField>
            </Stack>

            {parseResult.errors.length > 0 && (
              <Alert variant="error" title="Erreurs detectees">
                <Stack gap={1} className="max-h-40 overflow-y-auto mt-2">
                  {parseResult.errors.map((error, idx) => (
                    <span key={idx} className="text-sm">- {error}</span>
                  ))}
                </Stack>
              </Alert>
            )}
          </Stack>
        )}

        {/* Step 3: Preview */}
        {step === 3 && parseResult && (
          <Stack gap={4}>
            <Card className="p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Apercu de l'import</h4>
              <Grid columns={2} gap={4} className="text-sm">
                <Inline gap={2}>
                  <Muted className="text-gray-500">Nombre de contacts:</Muted>
                  <span className="font-semibold text-gray-900">{parseResult.contacts.length}</span>
                </Inline>
                <Inline gap={2}>
                  <Muted className="text-gray-500">Statut:</Muted>
                  <Badge variant="info">{ADMISSION_STAGES.find(s => s.value === selectedStage)?.label}</Badge>
                </Inline>
                <Inline gap={2}>
                  <Muted className="text-gray-500">Type:</Muted>
                  <Badge variant="default">{CONTACT_TYPES.find(t => t.value === selectedType)?.label}</Badge>
                </Inline>
              </Grid>
            </Card>

            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Nom</TableHeader>
                  <TableHeader>Prenom</TableHeader>
                  <TableHeader>Email</TableHeader>
                  <TableHeader>Telephone</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {parseResult.contacts.slice(0, 10).map((contact, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="text-gray-900 font-medium">{contact.lastName}</TableCell>
                    <TableCell className="text-gray-900">{contact.firstName}</TableCell>
                    <TableCell className="text-gray-500">{contact.email}</TableCell>
                    <TableCell className="text-gray-500">{contact.phone}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {parseResult.contacts.length > 10 && (
              <Center className="py-2">
                <Muted className="text-sm text-gray-500">
                  Et {parseResult.contacts.length - 10} autres contacts...
                </Muted>
              </Center>
            )}
          </Stack>
        )}

        {/* Step 4: Import Results */}
        {step === 4 && (
          <Stack gap={6}>
            {importing ? (
              <Center className="py-12">
                <Stack gap={4} className="text-center">
                  <Center>
                    <LoadingSpinner size="lg" />
                  </Center>
                  <p className="text-lg font-semibold text-gray-900">Import en cours...</p>
                  <Muted className="text-sm text-gray-500">
                    {importResult.imported.length} / {parseResult.contacts.length} contacts importes
                  </Muted>
                  <Center className="max-w-xs mx-auto">
                    <ProgressBar
                      value={importResult.imported.length}
                      max={parseResult.contacts.length}
                      color="primary"
                      className="w-full"
                    />
                  </Center>
                </Stack>
              </Center>
            ) : (
              <Stack gap={4}>
                <Card className="p-6 text-center">
                  <CheckCircle size={48} strokeWidth={1.75} className="text-emerald-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Import termine avec succes
                  </h3>
                  <Flex justify="center" gap={6}>
                    <Inline gap={2}>
                      <Muted className="text-gray-500">Importes:</Muted>
                      <Badge variant="success" size="lg">{importResult.imported.length}</Badge>
                    </Inline>
                    {importResult.failed.length > 0 && (
                      <Inline gap={2}>
                        <Muted className="text-gray-500">Erreurs:</Muted>
                        <Badge variant="error" size="lg">{importResult.failed.length}</Badge>
                      </Inline>
                    )}
                  </Flex>
                </Card>

                {importResult.failed.length > 0 && (
                  <Alert variant="error" title="Echecs d'import">
                    <Stack gap={1} className="mt-2">
                      {importResult.failed.map((fail, idx) => (
                        <span key={idx} className="text-sm">- {fail.contact.email}: {fail.error}</span>
                      ))}
                    </Stack>
                  </Alert>
                )}
              </Stack>
            )}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
