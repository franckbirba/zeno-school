import React, { useState, useRef } from 'react';
import { Upload, Download, AlertCircle, CheckCircle, X, FileText, Users } from 'lucide-react';
import { useAppStore } from '../../../../store/appStore';
import { admissionTestWorkflow } from '../../../../services/moodleService';
import {
  Modal,
  Button,
  IconButton,
  Badge,
  Alert,
  Stack,
  Flex,
  Inline,
  Grid,
  Center,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  Checkbox,
  Title,
  Description,
  Muted,
} from '../../../../components/ui';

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

  // Render the footer buttons
  const renderFooter = () => (
    <Flex justify="between" className="w-full">
      <Button variant="ghost" onClick={onClose}>
        Annuler
      </Button>
      <Inline gap={2}>
        {parseResult && !importResult && parseResult.candidates.length > 0 && (
          <Button
            variant="primary-solid"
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
          <Button variant="primary-solid" onClick={handleFinish}>
            Terminer
          </Button>
        )}
      </Inline>
    </Flex>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Inline gap={3}>
          <Center className="w-8 h-8 bg-primary-500/10 rounded-lg">
            <Upload size={16} strokeWidth={1.75} className="text-primary-600" />
          </Center>
          <span>Import CSV Candidats</span>
        </Inline>
      }
      subtitle="Importez une base de prospects et envoyez automatiquement les tests d'admission"
      size="xl"
      footer={renderFooter()}
    >
      <Stack gap={6}>
        {/* Instructions et Template */}
        {!file && !importResult && (
          <Stack gap={6}>
            <Alert variant="info" title="Format CSV requis">
              <Stack gap={3}>
                <Description>Votre fichier CSV doit contenir les colonnes suivantes :</Description>
                <Grid columns={2} gap={2}>
                  {CSV_FORMAT.map(field => (
                    <Inline key={field.field} gap={2}>
                      <Badge variant={field.required ? 'error' : 'default'} size="sm">
                        {field.required ? 'Requis' : 'Optionnel'}
                      </Badge>
                      <Muted className="font-mono">{field.field}</Muted>
                    </Inline>
                  ))}
                </Grid>
              </Stack>
            </Alert>

            <Center>
              <Button
                variant="secondary"
                icon={Download}
                onClick={downloadTemplate}
              >
                Telecharger le template CSV
              </Button>
            </Center>

            {/* Upload Zone */}
            <Card
              className="bg-gray-50 rounded-2xl p-12 cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Center>
                <Stack gap={4} className="items-center">
                  <Upload size={48} strokeWidth={1.5} className="text-gray-400" />
                  <Title>Cliquez pour selectionner un fichier CSV</Title>
                  <Description>ou glissez-deposez votre fichier ici</Description>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </Stack>
              </Center>
            </Card>
          </Stack>
        )}

        {/* Parse Result */}
        {parseResult && !importResult && (
          <Stack gap={6}>
            <Flex justify="between" align="start">
              <Stack gap={1}>
                <Inline gap={2}>
                  <FileText size={18} strokeWidth={1.75} className="text-primary-600" />
                  <Title>{file.name}</Title>
                </Inline>
                <Description>
                  {parseResult.candidates.length} candidat(s) valide(s)
                  {parseResult.errors.length > 0 && ` - ${parseResult.errors.length} erreur(s)`}
                </Description>
              </Stack>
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
            </Flex>

            {/* Errors */}
            {parseResult.errors.length > 0 && (
              <Alert variant="error" title="Erreurs detectees">
                <Stack gap={1} className="max-h-40 overflow-y-auto">
                  {parseResult.errors.map((error, i) => (
                    <Description key={i}>{error}</Description>
                  ))}
                </Stack>
              </Alert>
            )}

            {/* Candidates Preview */}
            {parseResult.candidates.length > 0 && (
              <Card className="bg-gray-50 rounded-2xl overflow-hidden">
                <CardHeader className="px-4 py-3">
                  <Inline gap={2}>
                    <Users size={18} strokeWidth={1.75} />
                    <CardTitle>Apercu des candidats ({parseResult.candidates.length})</CardTitle>
                  </Inline>
                </CardHeader>
                <CardContent className="max-h-96 overflow-y-auto scrollbar-minimal">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableHeader>Prenom</TableHeader>
                        <TableHeader>Nom</TableHeader>
                        <TableHeader>Email</TableHeader>
                        <TableHeader>Telephone</TableHeader>
                        <TableHeader>Source</TableHeader>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {parseResult.candidates.map((candidate, i) => (
                        <TableRow key={i}>
                          <TableCell>{candidate.firstName}</TableCell>
                          <TableCell>{candidate.lastName}</TableCell>
                          <TableCell muted>{candidate.email}</TableCell>
                          <TableCell muted>{candidate.phone || '-'}</TableCell>
                          <TableCell>
                            <Badge variant="default" size="sm">
                              {candidate.source}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            )}

            {/* Option: Envoyer tests */}
            {parseResult.candidates.length > 0 && (
              <Card className="bg-violet-500/10 rounded-2xl p-4">
                <Checkbox
                  label={
                    <Stack gap={1}>
                      <Title>Envoyer automatiquement les invitations aux tests</Title>
                      <Description>
                        Chaque candidat recevra immediatement un email avec les liens vers les tests d'anglais et technique.
                        Les utilisateurs Moodle seront crees automatiquement.
                      </Description>
                    </Stack>
                  }
                  checked={sendTests}
                  onChange={(e) => setSendTests(e.target.checked)}
                />
              </Card>
            )}
          </Stack>
        )}

        {/* Import Result */}
        {importResult && (
          <Stack gap={6}>
            <Center>
              <Stack gap={4} className="items-center py-6">
                <Center className="w-16 h-16 bg-emerald-500/10 rounded-full">
                  <CheckCircle size={32} strokeWidth={1.75} className="text-emerald-500" />
                </Center>
                <Stack gap={2} className="items-center">
                  <Title className="text-lg">Import termine</Title>
                  <Description>
                    {importResult.imported.length} candidat(s) importe(s)
                    {importResult.failed.length > 0 && ` - ${importResult.failed.length} echec(s)`}
                  </Description>
                </Stack>
              </Stack>
            </Center>

            {/* Success List */}
            {importResult.imported.length > 0 && (
              <Card className="bg-emerald-500/10 rounded-2xl p-6">
                <CardHeader>
                  <Inline gap={2}>
                    <CheckCircle size={18} strokeWidth={1.75} className="text-emerald-700" />
                    <CardTitle className="text-emerald-700">
                      Candidats importes ({importResult.imported.length})
                    </CardTitle>
                  </Inline>
                </CardHeader>
                <CardContent>
                  <Stack gap={2} className="max-h-64 overflow-y-auto scrollbar-minimal">
                    {importResult.imported.map((candidate, i) => (
                      <Card key={i} className="bg-white rounded-xl p-3">
                        <Flex justify="between" align="center">
                          <Stack gap={0}>
                            <Title>{candidate.firstName} {candidate.lastName}</Title>
                            <Description>{candidate.email}</Description>
                          </Stack>
                          {sendTests && (
                            <Badge variant={candidate.testsSent ? 'success' : 'warning'} size="lg">
                              {candidate.testsSent ? 'Tests envoyes' : 'Tests non envoyes'}
                            </Badge>
                          )}
                        </Flex>
                      </Card>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Failed List */}
            {importResult.failed.length > 0 && (
              <Card className="bg-red-500/10 rounded-2xl p-6">
                <CardHeader>
                  <Inline gap={2}>
                    <AlertCircle size={18} strokeWidth={1.75} className="text-red-700" />
                    <CardTitle className="text-red-700">
                      Echecs ({importResult.failed.length})
                    </CardTitle>
                  </Inline>
                </CardHeader>
                <CardContent>
                  <Stack gap={2} className="max-h-64 overflow-y-auto scrollbar-minimal">
                    {importResult.failed.map((item, i) => (
                      <Card key={i} className="bg-white rounded-xl p-3">
                        <Stack gap={1}>
                          <Title>{item.candidate.firstName} {item.candidate.lastName}</Title>
                          <Description className="text-red-600">{item.error}</Description>
                        </Stack>
                      </Card>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            )}
          </Stack>
        )}
      </Stack>
    </Modal>
  );
}
