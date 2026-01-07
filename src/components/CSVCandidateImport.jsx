import React, { useState, useRef } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, X, FileText, Users, Loader } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { admissionTestWorkflow } from '../services/moodleService';

/**
 * Composant d'import CSV pour les candidats
 * Permet d'uploader une base de prospects et de les créer automatiquement
 * avec envoi des invitations aux tests Moodle
 */
export default function CSVCandidateImport({ onClose, onImportComplete }) {
  const [file, setFile] = useState(null);
  const [parseResult, setParseResult] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [sendTests, setSendTests] = useState(true);
  const fileInputRef = useRef(null);

  const { addCandidate } = useAppStore();

  // Format CSV attendu
  const CSV_FORMAT = [
    { field: 'firstName', label: 'Prénom', required: true },
    { field: 'lastName', label: 'Nom', required: true },
    { field: 'email', label: 'Email', required: true },
    { field: 'phone', label: 'Téléphone', required: false },
    { field: 'source', label: 'Source', required: false },
    { field: 'program', label: 'Programme', required: false },
    { field: 'city', label: 'Ville', required: false },
    { field: 'country', label: 'Pays', required: false },
  ];

  // Télécharger template CSV
  const downloadTemplate = () => {
    const headers = CSV_FORMAT.map(f => f.field).join(',');
    const example = 'Kouadio,Yao,yao.kouadio@example.com,+225XXXXXXXX,LinkedIn,Bachelor Computer Science,Abidjan,Côte d\'Ivoire\n' +
                   'Amani,Konan,amani.konan@example.com,+225XXXXXXXX,Site Web,Bachelor Computer Science,Yamoussoukro,Côte d\'Ivoire';

    const csv = `${headers}\n${example}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_candidats_epitech.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Parser CSV
  const parseCSV = (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) {
      throw new Error('Le fichier CSV doit contenir au moins une ligne de données');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const candidates = [];
    const errors = [];

    // Vérifier que les colonnes requises sont présentes
    const requiredFields = CSV_FORMAT.filter(f => f.required).map(f => f.field);
    const missingFields = requiredFields.filter(f => !headers.includes(f));

    if (missingFields.length > 0) {
      throw new Error(`Colonnes manquantes : ${missingFields.join(', ')}`);
    }

    // Parser chaque ligne
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      const values = line.split(',').map(v => v.trim());

      if (values.length !== headers.length) {
        errors.push(`Ligne ${i + 1}: Nombre de colonnes incorrect`);
        continue;
      }

      const candidate = {};
      headers.forEach((header, index) => {
        candidate[header] = values[index];
      });

      // Validation email
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(candidate.email)) {
        errors.push(`Ligne ${i + 1}: Email invalide (${candidate.email})`);
        continue;
      }

      // Validation champs requis
      let hasError = false;
      for (const field of requiredFields) {
        if (!candidate[field] || candidate[field].trim() === '') {
          errors.push(`Ligne ${i + 1}: Champ requis manquant (${field})`);
          hasError = true;
          break;
        }
      }

      if (!hasError) {
        candidates.push({
          id: `CAND_${Date.now()}_${i}`,
          firstName: candidate.firstName,
          lastName: candidate.lastName,
          email: candidate.email,
          phone: candidate.phone || '',
          source: candidate.source || 'Import CSV',
          program: candidate.program || 'Bachelor Computer Science',
          city: candidate.city || 'Abidjan',
          country: candidate.country || 'Côte d\'Ivoire',
          status: 'nouveau',
          stage: 'lead',
          createdAt: new Date().toISOString(),
          notes: [],
          tags: ['import-csv'],
        });
      }
    }

    return { candidates, errors };
  };

  // Gérer sélection fichier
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

    // Lire et parser le fichier
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = parseCSV(e.target.result);
        setParseResult(result);
      } catch (error) {
        setParseResult({
          candidates: [],
          errors: [error.message],
        });
      }
    };
    reader.readAsText(selectedFile);
  };

  // Importer les candidats
  const handleImport = async () => {
    if (!parseResult || parseResult.candidates.length === 0) return;

    setImporting(true);
    setImportResult({ imported: [], failed: [] });

    for (const candidate of parseResult.candidates) {
      try {
        // 1. Ajouter le candidat dans la base
        addCandidate(candidate);

        // 2. Si option activée, créer utilisateur Moodle et envoyer tests
        if (sendTests) {
          try {
            await admissionTestWorkflow.initiateCandidateTesting(candidate);
            setImportResult(prev => ({
              ...prev,
              imported: [...prev.imported, { ...candidate, testsSent: true }],
            }));
          } catch (error) {
            console.error('[Import] Erreur envoi tests:', error);
            setImportResult(prev => ({
              ...prev,
              imported: [...prev.imported, { ...candidate, testsSent: false, testError: error.message }],
            }));
          }
        } else {
          setImportResult(prev => ({
            ...prev,
            imported: [...prev.imported, candidate],
          }));
        }
      } catch (error) {
        console.error('[Import] Erreur:', error);
        setImportResult(prev => ({
          ...prev,
          failed: [...prev.failed, { candidate, error: error.message }],
        }));
      }
    }

    setImporting(false);
  };

  // Finaliser l'import
  const handleFinish = () => {
    onImportComplete && onImportComplete(importResult);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-primary-50 to-violet-50">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Upload className="text-primary-600" size={28} />
              Import CSV Candidats
            </h2>
            <p className="text-gray-600 mt-1">
              Importez une base de prospects et envoyez automatiquement les tests d'admission
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Instructions et Template */}
          {!file && !importResult && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <AlertCircle size={18} />
                  Format CSV requis
                </h3>
                <div className="text-sm text-blue-700 space-y-2">
                  <p>Votre fichier CSV doit contenir les colonnes suivantes :</p>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {CSV_FORMAT.map(field => (
                      <div key={field.field} className="flex items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                          field.required ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {field.required ? 'Requis' : 'Optionnel'}
                        </span>
                        <span className="font-mono text-xs">{field.field}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={downloadTemplate}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors"
                >
                  <Download size={18} />
                  Télécharger le template CSV
                </button>
              </div>

              {/* Upload Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-primary-500 hover:bg-primary-50/50 transition-all"
              >
                <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-700 mb-2">
                  Cliquez pour sélectionner un fichier CSV
                </p>
                <p className="text-sm text-gray-500">
                  ou glissez-déposez votre fichier ici
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {/* Parse Result */}
          {parseResult && !importResult && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <FileText size={20} className="text-primary-600" />
                    {file.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {parseResult.candidates.length} candidat(s) valide(s)
                    {parseResult.errors.length > 0 && ` • ${parseResult.errors.length} erreur(s)`}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setParseResult(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Changer de fichier
                </button>
              </div>

              {/* Errors */}
              {parseResult.errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <h4 className="font-semibold text-red-900 mb-2 flex items-center gap-2">
                    <AlertCircle size={18} />
                    Erreurs détectées
                  </h4>
                  <ul className="text-sm text-red-700 space-y-1 max-h-40 overflow-y-auto">
                    {parseResult.errors.map((error, i) => (
                      <li key={i}>• {error}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Candidates Preview */}
              {parseResult.candidates.length > 0 && (
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h4 className="font-semibold text-gray-900 flex items-center gap-2">
                      <Users size={18} />
                      Aperçu des candidats ({parseResult.candidates.length})
                    </h4>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600">Prénom</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600">Nom</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600">Email</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600">Téléphone</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-600">Source</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parseResult.candidates.map((candidate, i) => (
                          <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                            <td className="px-4 py-2 text-sm">{candidate.firstName}</td>
                            <td className="px-4 py-2 text-sm">{candidate.lastName}</td>
                            <td className="px-4 py-2 text-sm text-gray-600">{candidate.email}</td>
                            <td className="px-4 py-2 text-sm text-gray-600">{candidate.phone || '-'}</td>
                            <td className="px-4 py-2 text-sm">
                              <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                                {candidate.source}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Option: Envoyer tests */}
              {parseResult.candidates.length > 0 && (
                <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendTests}
                      onChange={(e) => setSendTests(e.target.checked)}
                      className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        Envoyer automatiquement les invitations aux tests
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Chaque candidat recevra immédiatement un email avec les liens vers les tests d'anglais et technique.
                        Les utilisateurs Moodle seront créés automatiquement.
                      </p>
                    </div>
                  </label>
                </div>
              )}
            </div>
          )}

          {/* Import Result */}
          {importResult && (
            <div className="space-y-6">
              <div className="text-center">
                <CheckCircle size={64} className="mx-auto text-green-500 mb-4" />
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Import terminé !
                </h3>
                <p className="text-gray-600">
                  {importResult.imported.length} candidat(s) importé(s)
                  {importResult.failed.length > 0 && ` • ${importResult.failed.length} échec(s)`}
                </p>
              </div>

              {/* Success List */}
              {importResult.imported.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                  <h4 className="font-semibold text-green-900 mb-3 flex items-center gap-2">
                    <CheckCircle size={18} />
                    Candidats importés ({importResult.imported.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {importResult.imported.map((candidate, i) => (
                      <div key={i} className="bg-white rounded-lg p-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {candidate.firstName} {candidate.lastName}
                          </p>
                          <p className="text-sm text-gray-600">{candidate.email}</p>
                        </div>
                        {sendTests && (
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            candidate.testsSent
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {candidate.testsSent ? 'Tests envoyés' : 'Tests non envoyés'}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed List */}
              {importResult.failed.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <h4 className="font-semibold text-red-900 mb-3 flex items-center gap-2">
                    <AlertCircle size={18} />
                    Échecs ({importResult.failed.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {importResult.failed.map((item, i) => (
                      <div key={i} className="bg-white rounded-lg p-3">
                        <p className="font-medium text-gray-900">
                          {item.candidate.firstName} {item.candidate.lastName}
                        </p>
                        <p className="text-sm text-red-600 mt-1">{item.error}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Annuler
          </button>

          {parseResult && !importResult && parseResult.candidates.length > 0 && (
            <button
              onClick={handleImport}
              disabled={importing}
              className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
            >
              {importing ? (
                <>
                  <Loader size={18} className="animate-spin" />
                  Import en cours... ({importResult?.imported.length || 0}/{parseResult.candidates.length})
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Importer {parseResult.candidates.length} candidat(s)
                </>
              )}
            </button>
          )}

          {importResult && (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            >
              Terminer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
