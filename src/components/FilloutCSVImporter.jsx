import React, { useState, useRef } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, X, FileText, Users, Loader, ChevronRight, ArrowRight } from 'lucide-react';
import { useCrmStore } from '../store/crmStore';

/**
 * FilloutCSVImporter - Importateur CSV pour les formulaires Fillout
 *
 * Permet d'importer des étudiants depuis le CSV Fillout Inscription
 * avec mapping automatique des champs et intégration au pipeline d'admissions
 */
export default function FilloutCSVImporter({ onClose, onImportComplete }) {
  const [file, setFile] = useState(null);
  const [parseResult, setParseResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [step, setStep] = useState(1); // 1: Upload, 2: Configure, 3: Preview, 4: Import
  const [selectedStage, setSelectedStage] = useState('enrolled'); // enrolled = inscrit (première tranche payée)
  const [selectedType, setSelectedType] = useState('student');
  const fileInputRef = useRef(null);

  const { addContact } = useCrmStore();

  // Stages disponibles dans le pipeline d'admissions
  const ADMISSION_STAGES = [
    { value: 'lead', label: 'Lead (prospect)', color: 'gray' },
    { value: 'candidate', label: 'Candidat', color: 'blue' },
    { value: 'test_sent', label: 'Tests envoyés', color: 'indigo' },
    { value: 'test_passed', label: 'Tests réussis', color: 'purple' },
    { value: 'interview', label: 'Entretien', color: 'violet' },
    { value: 'admitted', label: 'Admis', color: 'green' },
    { value: 'enrolled', label: 'Inscrit (1ère tranche)', color: 'emerald' },
    { value: 'student', label: 'Étudiant actif', color: 'teal' },
  ];

  const CONTACT_TYPES = [
    { value: 'student', label: 'Étudiant' },
    { value: 'candidate', label: 'Candidat' },
    { value: 'parent', label: 'Parent' },
    { value: 'lead', label: 'Lead' },
  ];

  /**
   * Parser le CSV Fillout (séparateur: point-virgule)
   */
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('Le fichier CSV doit contenir au moins une ligne de données');
    }

    const headers = lines[0].split(';').map(h => h.trim());
    const contacts = [];
    const errors = [];

    console.log('📋 Headers détectés:', headers.length, 'colonnes');

    // Mapping des colonnes Fillout vers le modèle CRM
    const fieldMapping = {
      'Submission ID': 'fillout.submissionId',
      'Last updated': 'fillout.lastUpdated',
      'Status': 'fillout.status',
      'Created records': 'fillout.airtableRecordId',
      'Url': 'fillout.url',
      'Network ID': 'fillout.networkId',

      'Nom': 'lastName',
      'Prénoms': 'firstName',
      'Sous quel prénom préférez vous être appelé(e) à l\'école ?': 'preferredName',
      'Date de naissance': 'birthDate',
      'Lieu de naissance': 'birthPlace',
      'Nationalité': 'nationality',
      'Adresse de résidence': 'address.street',
      'Ville de résidence': 'address.city',
      'Pays de résidence': 'address.country',
      'Adresse mail personnelle': 'email',
      'Numéro de téléphone de l\'étudiant(e)': 'phone',
      'Genre': 'gender',

      // Bac
      'Quel diplôme du Bac avez vous ? :': 'bac.type',
      'Précisez en la série': 'bac.series',
      'Précisez le type et la spécialité liée': 'bac.specialty',
      'Numéro de table ou d\'inscription': 'bac.number',
      'Année d\'obtention du Bac ou du diplôme équivalent': 'bac.year',
      'Précisez la nationalité du Bac, ou son équivalent, obtenu': 'bac.nationality',
      'Nom du lycée où vous avez eu votre Bac ou équivalent': 'bac.highSchool.name',
      'Ville du lycée': 'bac.highSchool.city',
      'Pays du lycée': 'bac.highSchool.country',

      // Études supérieures
      'Avez-vous suivi des études supérieures après l\'obtention de votre baccalauréat ou équivalent ?': 'higherEducation.hasStudies',
      'Dénomination de la formation': 'higherEducation.program',
      'Diplôme obtenu': 'higherEducation.diploma',
      'Nom de l\'université': 'higherEducation.university.name',
      'Ville de l\'université': 'higherEducation.university.city',
      'Pays de l\'université': 'higherEducation.university.country',

      // Santé
      'Souffrez-vous d\'une allergie particulière ?': 'allergies',
      'Quelle est votre préférence pour la pratique d\'activités sportives ?': 'sportsPreference',

      // Référent financier
      'Nom du référent financier': 'financialGuardian.lastName',
      'Prénom du référent financier': 'financialGuardian.firstName',
      'Nature de la relation avec l\'étudiant(e) inscrit(e)': 'financialGuardian.relation',
      'Emploi/Fonction du référent financier': 'financialGuardian.job',
      'Numéro de téléphone du référent financier': 'financialGuardian.phone',
      'Adresse mail du référent financier': 'financialGuardian.email',

      // Référent pédagogique
      'Nom du référent pédagogique': 'legalGuardian.lastName',
      'Prénom du référent pédagogique': 'legalGuardian.firstName',
      'Nature de la relation avec l\'étudiant(e) inscrit(e) (1)': 'legalGuardian.relation',
      'Emploi/Fonction du référent pédagogique': 'legalGuardian.job',
      'Numéro de téléphone du référent pédagogique': 'legalGuardian.phone',
      'Adresse mail fonctionnelle du référent pédagogique': 'legalGuardian.email',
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

      // Construire le nom complet pour les référents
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
   * Fonction utilitaire pour définir une valeur dans un objet nested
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
   * Gérer la sélection du fichier
   */
  const handleFileSelect = (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.csv')) {
      alert('Veuillez sélectionner un fichier CSV');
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
        console.log(`✅ Parsed ${result.contacts.length} contacts from CSV`);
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
        // Vérifier les doublons par email
        // TODO: Appeler l'API pour vérifier les doublons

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
   * Télécharger le template CSV
   */
  const downloadTemplate = () => {
    window.open('https://docs.google.com/spreadsheets/d/YOUR_TEMPLATE_ID/export?format=csv', '_blank');
  };

  /**
   * Finaliser et fermer
   */
  const handleFinish = () => {
    onImportComplete && onImportComplete(importResult);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Import CSV Fillout</h2>
            <p className="text-sm text-gray-600 mt-1">
              Importer des étudiants depuis le formulaire Fillout Inscription
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Progress Stepper */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {[
              { num: 1, label: 'Upload' },
              { num: 2, label: 'Configuration' },
              { num: 3, label: 'Aperçu' },
              { num: 4, label: 'Import' },
            ].map((s, idx) => (
              <React.Fragment key={s.num}>
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                    step >= s.num ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    {s.num}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    step >= s.num ? 'text-gray-900' : 'text-gray-500'
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < 3 && (
                  <ChevronRight className={`w-5 h-5 mx-2 ${
                    step > s.num ? 'text-indigo-600' : 'text-gray-300'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Step 1: Upload */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center hover:border-indigo-400 transition-colors cursor-pointer"
                   onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Sélectionnez un fichier CSV
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Fichier d'export du formulaire Fillout Inscription PGE CIV
                </p>
                <button
                  onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                  className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Parcourir
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-blue-900">
                    <p className="font-semibold mb-1">Format attendu</p>
                    <p>Fichier CSV avec séparateur point-virgule (;) exporté depuis Fillout</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Configuration */}
          {step === 2 && parseResult && (
            <div className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center">
                <CheckCircle className="w-5 h-5 text-green-600 mr-3" />
                <div>
                  <p className="font-semibold text-green-900">
                    {parseResult.contacts.length} contacts détectés
                  </p>
                  {parseResult.errors.length > 0 && (
                    <p className="text-sm text-green-700 mt-1">
                      {parseResult.errors.length} erreur(s) détectée(s)
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Statut dans le pipeline d'admissions
                  </label>
                  <select
                    value={selectedStage}
                    onChange={(e) => setSelectedStage(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {ADMISSION_STAGES.map(stage => (
                      <option key={stage.value} value={stage.value}>
                        {stage.label}
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-gray-500 mt-1">
                    Les contacts importés seront assignés à cette étape du pipeline
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Type de contact
                  </label>
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    {CONTACT_TYPES.map(type => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {parseResult.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-semibold text-red-900 mb-2 flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Erreurs détectées
                  </h4>
                  <ul className="text-sm text-red-700 space-y-1 max-h-40 overflow-y-auto">
                    {parseResult.errors.map((error, idx) => (
                      <li key={idx}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Preview */}
          {step === 3 && parseResult && (
            <div className="space-y-4">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-2">Aperçu de l'import</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Nombre de contacts:</span>
                    <span className="ml-2 font-semibold">{parseResult.contacts.length}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Statut:</span>
                    <span className="ml-2 font-semibold">{ADMISSION_STAGES.find(s => s.value === selectedStage)?.label}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Type:</span>
                    <span className="ml-2 font-semibold">{CONTACT_TYPES.find(t => t.value === selectedType)?.label}</span>
                  </div>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <div className="max-h-96 overflow-y-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Nom</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Prénom</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Téléphone</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {parseResult.contacts.slice(0, 10).map((contact, idx) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-4 py-2 text-sm text-gray-900">{contact.lastName}</td>
                          <td className="px-4 py-2 text-sm text-gray-900">{contact.firstName}</td>
                          <td className="px-4 py-2 text-sm text-gray-600">{contact.email}</td>
                          <td className="px-4 py-2 text-sm text-gray-600">{contact.phone}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {parseResult.contacts.length > 10 && (
                  <div className="bg-gray-50 px-4 py-2 text-sm text-gray-600 text-center">
                    Et {parseResult.contacts.length - 10} autres contacts...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Import Results */}
          {step === 4 && (
            <div className="space-y-6">
              {importing ? (
                <div className="text-center py-12">
                  <Loader className="w-16 h-16 text-indigo-600 animate-spin mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-900">Import en cours...</p>
                  <p className="text-sm text-gray-600 mt-2">
                    {importResult.imported.length} / {parseResult.contacts.length} contacts importés
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-green-900 mb-2">
                      Import terminé avec succès !
                    </h3>
                    <div className="flex items-center justify-center space-x-6 text-sm">
                      <div>
                        <span className="text-gray-600">Importés:</span>
                        <span className="ml-2 font-bold text-green-700">{importResult.imported.length}</span>
                      </div>
                      {importResult.failed.length > 0 && (
                        <div>
                          <span className="text-gray-600">Erreurs:</span>
                          <span className="ml-2 font-bold text-red-700">{importResult.failed.length}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {importResult.failed.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                      <h4 className="font-semibold text-red-900 mb-2">Échecs d'import</h4>
                      <ul className="text-sm text-red-700 space-y-1">
                        {importResult.failed.map((fail, idx) => (
                          <li key={idx}>• {fail.contact.email}: {fail.error}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <div>
            {file && (
              <p className="text-sm text-gray-600">
                <FileText className="w-4 h-4 inline mr-1" />
                {file.name}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-3">
            {step === 1 && (
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Annuler
              </button>
            )}
            {step === 2 && (
              <>
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Retour
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!parseResult || parseResult.contacts.length === 0}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center"
                >
                  Continuer
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </>
            )}
            {step === 3 && (
              <>
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Retour
                </button>
                <button
                  onClick={handleImport}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Importer {parseResult.contacts.length} contacts
                </button>
              </>
            )}
            {step === 4 && !importing && (
              <button
                onClick={handleFinish}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Terminer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
