import React, { useState, useRef } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, X, FileText, Users } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { admissionTestWorkflow } from '../services/moodleService';
import { Modal, Button, Badge, Alert, LoadingSpinner } from './ui';

/**
 * Composant d'import CSV pour les candidats
 * Permet d'uploader une base de prospects et de les creer automatiquement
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
    { field: 'firstName', label: 'Prenom', required: true },
    { field: 'lastName', label: 'Nom', required: true },
    { field: 'email', label: 'Email', required: true },
    { field: 'phone', label: 'Telephone', required: false },
    { field: 'source', label: 'Source', required: false },
    { field: 'program', label: 'Programme', required: false },
    { field: 'city', label: 'Ville', required: false },
    { field: 'country', label: 'Pays', required: false },
  ];

  // Telecharger template CSV
  const downloadTemplate = () => {
    const headers = CSV_FORMAT.map(f => f.field).join(',');
    const example = 'Kouadio,Yao,yao.kouadio@example.com,+225XXXXXXXX,LinkedIn,Bachelor Computer Science,Abidjan,Cote d\'Ivoire\n' +
                   'Amani,Konan,amani.konan@example.com,+225XXXXXXXX,Site Web,Bachelor Computer Science,Yamoussoukro,Cote d\'Ivoire';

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
      throw new Error('Le fichier CSV doit contenir au moins une ligne de donnees');
    }

    const headers = lines[0].split(',').map(h => h.trim());
    const candidates = [];
    const errors = [];

    // Verifier que les colonnes requises sont presentes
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
          country: candidate.country || 'Cote d\'Ivoire',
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

  // Gerer selection fichier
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

        // 2. Si option activee, creer utilisateur Moodle et envoyer tests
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
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div>
            <h2 className="heading-2 text-gray-900 flex items-center gap-3">
              <div className="icon-badge icon-badge-md bg-primary-500/10">
                <Upload size={20} strokeWidth={1.75} className="text-primary-600" />
              </div>
              Import CSV Candidats
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Importez une base de prospects et envoyez automatiquement les tests d'admission
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 pt-0 space-y-6">
          {/* Instructions et Template */}
          {!file && !importResult && (
            <div className="space-y-6">
              <Alert variant="info" title="Format CSV requis">
                <p className="mb-3">Votre fichier CSV doit contenir les colonnes suivantes :</p>
                <div className="grid grid-cols-2 gap-2">
                  {CSV_FORMAT.map(field => (
                    <div key={field.field} className="flex items-center gap-2">
                      <Badge variant={field.required ? 'error' : 'default'} size="sm">
                        {field.required ? 'Requis' : 'Optionnel'}
                      </Badge>
                      <span className="font-mono text-xs">{field.field}</span>
                    </div>
                  ))}
                </div>
              </Alert>

              <div className="text-center">
                <Button
                  variant="secondary"
                  icon={Download}
                  onClick={downloadTemplate}
                >
                  Telecharger le template CSV
                </Button>
              </div>

              {/* Upload Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                className="bg-gray-50 rounded-2xl p-12 text-center cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <Upload size={48} strokeWidth={1.5} className="mx-auto text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  Cliquez pour selectionner un fichier CSV
                </p>
                <p className="text-sm text-gray-500">
                  ou glissez-deposez votre fichier ici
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
                  <h3 className="heading-4 text-gray-900 flex items-center gap-2">
                    <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                    {file.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {parseResult.candidates.length} candidat(s) valide(s)
                    {parseResult.errors.length > 0 && ` - ${parseResult.errors.length} erreur(s)`}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setFile(null);
                    setParseResult(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                >
                  Changer de fichier
                </Button>
              </div>

              {/* Errors */}
              {parseResult.errors.length > 0 && (
                <Alert variant="error" title="Erreurs detectees">
                  <ul className="space-y-1 max-h-40 overflow-y-auto">
                    {parseResult.errors.map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                  </ul>
                </Alert>
              )}

              {/* Candidates Preview */}
              {parseResult.candidates.length > 0 && (
                <div className="bg-gray-50 rounded-2xl overflow-hidden">
                  <div className="px-4 py-3">
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      <Users size={18} strokeWidth={1.75} />
                      Apercu des candidats ({parseResult.candidates.length})
                    </h4>
                  </div>
                  <div className="max-h-96 overflow-y-auto scrollbar-minimal">
                    <table className="w-full">
                      <thead className="bg-gray-100 sticky top-0">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prenom</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nom</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Telephone</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {parseResult.candidates.map((candidate, i) => (
                          <tr key={i} className="hover:bg-gray-100 transition-colors">
                            <td className="px-4 py-3 text-sm text-gray-900">{candidate.firstName}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{candidate.lastName}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{candidate.email}</td>
                            <td className="px-4 py-3 text-sm text-gray-500">{candidate.phone || '-'}</td>
                            <td className="px-4 py-3 text-sm">
                              <Badge variant="default" size="sm">
                                {candidate.source}
                              </Badge>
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
                <div className="bg-violet-500/10 rounded-2xl p-4">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={sendTests}
                      onChange={(e) => setSendTests(e.target.checked)}
                      className="mt-1 w-5 h-5 text-primary-500 bg-gray-50 rounded-lg border-0 focus:ring-2 focus:ring-primary-500"
                    />
                    <div>
                      <p className="font-medium text-gray-900">
                        Envoyer automatiquement les invitations aux tests
                      </p>
                      <p className="text-sm text-gray-500 mt-1">
                        Chaque candidat recevra immediatement un email avec les liens vers les tests d'anglais et technique.
                        Les utilisateurs Moodle seront crees automatiquement.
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
              <div className="text-center py-6">
                <div className="icon-badge icon-badge-lg bg-emerald-500/10 mx-auto mb-4">
                  <CheckCircle size={32} strokeWidth={1.75} className="text-emerald-500" />
                </div>
                <h3 className="heading-2 text-gray-900 mb-2">
                  Import termine
                </h3>
                <p className="text-gray-500">
                  {importResult.imported.length} candidat(s) importe(s)
                  {importResult.failed.length > 0 && ` - ${importResult.failed.length} echec(s)`}
                </p>
              </div>

              {/* Success List */}
              {importResult.imported.length > 0 && (
                <div className="bg-emerald-500/10 rounded-2xl p-6">
                  <h4 className="font-medium text-emerald-700 mb-4 flex items-center gap-2">
                    <CheckCircle size={18} strokeWidth={1.75} />
                    Candidats importes ({importResult.imported.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-minimal">
                    {importResult.imported.map((candidate, i) => (
                      <div key={i} className="bg-white rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">
                            {candidate.firstName} {candidate.lastName}
                          </p>
                          <p className="text-sm text-gray-500">{candidate.email}</p>
                        </div>
                        {sendTests && (
                          <Badge variant={candidate.testsSent ? 'success' : 'warning'} size="lg">
                            {candidate.testsSent ? 'Tests envoyes' : 'Tests non envoyes'}
                          </Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Failed List */}
              {importResult.failed.length > 0 && (
                <div className="bg-red-500/10 rounded-2xl p-6">
                  <h4 className="font-medium text-red-700 mb-4 flex items-center gap-2">
                    <AlertCircle size={18} strokeWidth={1.75} />
                    Echecs ({importResult.failed.length})
                  </h4>
                  <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-minimal">
                    {importResult.failed.map((item, i) => (
                      <div key={i} className="bg-white rounded-xl p-3">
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
        <div className="p-6 pt-0 flex items-center justify-between">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>

          {parseResult && !importResult && parseResult.candidates.length > 0 && (
            <Button
              variant="primary"
              icon={importing ? null : Upload}
              loading={importing}
              disabled={importing}
              onClick={handleImport}
            >
              {importing
                ? `Import en cours... (${importResult?.imported.length || 0}/${parseResult.candidates.length})`
                : `Importer ${parseResult.candidates.length} candidat(s)`
              }
            </Button>
          )}

          {importResult && (
            <Button variant="primary" onClick={handleFinish}>
              Terminer
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
