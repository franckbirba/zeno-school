import React, { useState, useEffect } from 'react';
import {
  Upload, Download, Database, Users, GraduationCap, Calendar,
  DollarSign, CheckCircle, AlertCircle, FileText, BookOpen,
  Briefcase, Award, Building, UserPlus, X, Info, XCircle,
  ClipboardCheck
} from 'lucide-react';
import { LoadingSpinner } from '../components/ui';
import { useAppStore } from '../store/appStore';
import apiService from '../services/apiService';
import { getApiUrl } from '../config/api';
import { parseFilloutInscriptionCSV, mergePersonData, getNestedValue } from '../utils/csvUnifiedParser';

/**
 * DataImport - Comprehensive bulk import/export hub for all entities
 * Allows importing real data from previous years to populate the database
 */
export default function DataImport() {
  const store = useAppStore();
  const [activeTab, setActiveTab] = useState('students');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [selectedPromotionId, setSelectedPromotionId] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [createNewPromo, setCreateNewPromo] = useState(false);
  const [newPromoData, setNewPromoData] = useState({ name: '', cursusId: '', year: new Date().getFullYear(), city: 'Abidjan' });
  const [cursuses, setCursuses] = useState([]);

  // Fetch promotions and cursuses for inscription tab
  useEffect(() => {
    if (activeTab === 'inscription') {
      apiService.getPromotions().then(res => {
        const promos = Array.isArray(res) ? res : (res?.data || res?.promotions || []);
        setPromotions(promos);
      }).catch(() => setPromotions([]));

      // Fetch cursuses from database
      apiService.get('/cursus').then(res => {
        const list = Array.isArray(res) ? res : (res?.data || res?.cursuses || []);
        setCursuses(list);
      }).catch(() => setCursuses([]));
    }
  }, [activeTab]);

  // Define importable entities with their CSV formats
  const ENTITIES = {
    students: {
      icon: Users,
      label: 'Étudiants',
      color: 'blue',
      fields: [
        { key: 'Login', label: 'Login (ID Étudiant)', required: true },
        { key: 'Prénom', label: 'Prénom', required: true },
        { key: 'Nom', label: 'Nom', required: true },
        { key: 'Mail perso', label: 'Mail perso', required: true },
        { key: 'Tel Port', label: 'Tel Port', required: false },
        { key: 'Date de naissance', label: 'Date de naissance', required: false },
        { key: 'Programme', label: 'Programme (ex: Bachelor, Coding)', required: true },
        { key: "Ville d'étude", label: "Ville d'étude (ex: Cotonou, Abidjan)", required: true },
        { key: 'Première année', label: 'Première année (format: 2018/2019)', required: true },
        { key: 'Date de création', label: 'Date de création', required: false },
        { key: "Statut ADM Fin d'année", label: "Statut ADM", required: false },
      ],
      parser: parseStudents,
    },
    promotions: {
      icon: GraduationCap,
      label: 'Promotions',
      color: 'purple',
      fields: [
        { key: 'id', label: 'ID Promotion', required: true },
        { key: 'name', label: 'Nom', required: true },
        { key: 'year', label: 'Année', required: true },
        { key: 'program', label: 'Programme', required: true },
        { key: 'startDate', label: 'Date de début (YYYY-MM-DD)', required: true },
        { key: 'endDate', label: 'Date de fin (YYYY-MM-DD)', required: true },
        { key: 'capacity', label: 'Capacité', required: false },
        { key: 'status', label: 'Statut (upcoming/active/completed)', required: true },
      ],
      parser: parsePromotions,
    },
    grades: {
      icon: BookOpen,
      label: 'Notes',
      color: 'green',
      description: '⚡ Supporte les exports Epitech Tesseract! Les fichiers avec colonnes "login, grade, instance" seront importés automatiquement.',
      fields: [
        { key: 'studentId', label: 'ID Étudiant', required: true },
        { key: 'moduleId', label: 'ID Module', required: true },
        { key: 'type', label: 'Type (tp/project/exam/defense)', required: true },
        { key: 'name', label: 'Nom de l\'évaluation', required: true },
        { key: 'grade', label: 'Note (0-20)', required: true },
        { key: 'coefficient', label: 'Coefficient', required: false },
        { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
        { key: 'comment', label: 'Commentaire', required: false },
      ],
      parser: parseGrades,
    },
    attendance: {
      icon: Calendar,
      label: 'Assiduité',
      color: 'orange',
      fields: [
        { key: 'studentId', label: 'ID Étudiant', required: true },
        { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
        { key: 'status', label: 'Statut (present/absent/late/excused)', required: true },
        { key: 'moduleId', label: 'ID Module', required: false },
        { key: 'sessionType', label: 'Type de session', required: false },
        { key: 'notes', label: 'Notes', required: false },
      ],
      parser: parseAttendance,
    },
    payments: {
      icon: DollarSign,
      label: 'Paiements',
      color: 'emerald',
      fields: [
        { key: 'studentId', label: 'ID Étudiant', required: true },
        { key: 'amount', label: 'Montant', required: true },
        { key: 'type', label: 'Type (tuition/registration/other)', required: true },
        { key: 'method', label: 'Méthode (cash/transfer/check/card)', required: true },
        { key: 'status', label: 'Statut (pending/completed/failed)', required: true },
        { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
        { key: 'reference', label: 'Référence', required: false },
        { key: 'notes', label: 'Notes', required: false },
      ],
      parser: parsePayments,
    },
    teachers: {
      icon: UserPlus,
      label: 'Enseignants',
      color: 'indigo',
      fields: [
        { key: 'id', label: 'ID Enseignant', required: true },
        { key: 'firstName', label: 'Prénom', required: true },
        { key: 'lastName', label: 'Nom', required: true },
        { key: 'email', label: 'Email', required: true },
        { key: 'phone', label: 'Téléphone', required: false },
        { key: 'specialty', label: 'Spécialité', required: false },
        { key: 'type', label: 'Type (full-time/part-time/guest)', required: true },
        { key: 'status', label: 'Statut (active/inactive)', required: true },
      ],
      parser: parseTeachers,
    },
    events: {
      icon: Calendar,
      label: 'Événements',
      color: 'pink',
      fields: [
        { key: 'title', label: 'Titre', required: true },
        { key: 'type', label: 'Type', required: true },
        { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
        { key: 'startTime', label: 'Heure début (HH:MM)', required: false },
        { key: 'endTime', label: 'Heure fin (HH:MM)', required: false },
        { key: 'location', label: 'Lieu', required: false },
        { key: 'description', label: 'Description', required: false },
        { key: 'capacity', label: 'Capacité', required: false },
      ],
      parser: parseEvents,
    },
    inscription: {
      icon: ClipboardCheck,
      label: 'Inscriptions (Fillout)',
      color: 'violet',
      description: 'Import depuis les formulaires Fillout d\'inscription. Crée ou met à jour les fiches étudiants avec données complètes (bac, responsables, santé...).',
      fields: [
        { key: 'Email', label: 'Email personnel', required: true },
        { key: 'Nom', label: 'Nom de famille', required: true },
        { key: 'Prénoms', label: 'Prénoms', required: true },
        { key: 'Date de naissance', label: 'Date de naissance', required: false },
        { key: 'Bac + Études sup', label: 'Données éducatives (10 colonnes)', required: false },
        { key: 'Responsables', label: 'Réf. financier + pédagogique (12 colonnes)', required: false },
        { key: 'Santé', label: 'Allergies, préférence sportive', required: false },
        { key: 'Fillout metadata', label: 'Submission ID, URL, Network ID', required: false },
      ],
      parser: null, // Uses custom handleInscriptionImport
    },
  };

  const currentEntity = ENTITIES[activeTab];

  // Download CSV template for selected entity
  const downloadTemplate = () => {
    const headers = currentEntity.fields.map(f => f.key).join(',');
    const descriptions = currentEntity.fields.map(f => f.label).join(',');

    const csv = `${headers}\n# ${descriptions}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `template_${activeTab}_epitech.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export current data as CSV
  const exportData = () => {
    const data = store[activeTab] || [];
    if (data.length === 0) {
      alert('Aucune donnée à exporter');
      return;
    }

    const headers = currentEntity.fields.map(f => f.key).join(',');
    const rows = data.map(item =>
      currentEntity.fields.map(f => item[f.key] || '').join(',')
    ).join('\n');

    const csv = `${headers}\n${rows}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `export_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Handle file upload and import
  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setResult({ success: false, message: 'Veuillez sélectionner un fichier CSV' });
      return;
    }

    // For inscription tab: parse and show preview first
    if (activeTab === 'inscription') {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const text = e.target.result;
          const parsed = parseFilloutInscriptionCSV(text);
          setPreviewData({ ...parsed, rawText: text });
          setResult(null);
        } catch (error) {
          setResult({ success: false, message: error.message, errors: [error.message] });
        }
      };
      reader.readAsText(file);
      event.target.value = '';
      return;
    }

    setImporting(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const parsed = await currentEntity.parser(text, store);

        const hasErrors = parsed.errors.length > 0;
        const hasSkipped = parsed.skipped && parsed.skipped.length > 0;

        if (hasErrors || hasSkipped) {
          setResult({
            success: parsed.imported.length > 0,
            message: hasErrors ? 'Import partiel avec erreurs' : 'Import complété avec doublons ignorés',
            errors: parsed.errors,
            rejected: parsed.rejected || [],
            skipped: parsed.skipped || [],
            imported: parsed.imported.length,
          });
        } else {
          setResult({
            success: true,
            message: `${parsed.imported.length} enregistrement(s) importé(s) avec succès`,
            imported: parsed.imported.length,
          });
        }
      } catch (error) {
        setResult({
          success: false,
          message: error.message,
          errors: [error.message],
        });
      } finally {
        setImporting(false);
        event.target.value = ''; // Reset input
      }
    };
    reader.readAsText(file);
  };

  // Execute inscription import after preview validation
  const executeInscriptionImport = async () => {
    // Validation: either existing promotion selected OR new promotion data filled
    const canImport = createNewPromo
      ? (newPromoData.name && newPromoData.cursusId && newPromoData.year)
      : selectedPromotionId;

    if (!previewData || !canImport) return;

    setImporting(true);
    setResult(null);

    try {
      const imported = [];
      const errors = [];
      const skipped = [];

      let targetPromoId = selectedPromotionId;
      let targetPromoName = '';

      // Create new promotion if needed
      if (createNewPromo) {
        try {
          const selectedCursus = cursuses.find(c => c._id === newPromoData.cursusId);
          const cursusCode = selectedCursus?.code || 'CURSUS';
          const promoCode = `${cursusCode}_${(newPromoData.city || 'ABJ').substring(0, 3).toUpperCase()}_${newPromoData.year}`;
          const startDate = new Date(newPromoData.year, 0, 15); // January 15
          // Duration based on cursus (default 3 years for Bachelor)
          const durationYears = selectedCursus?.duration || 3;
          const endDate = new Date(newPromoData.year + durationYears, 11, 15);

          const newPromo = await apiService.createPromotion({
            code: promoCode,
            name: newPromoData.name,
            cursusId: newPromoData.cursusId,
            program: selectedCursus?.name || cursusCode,
            year: newPromoData.year,
            city: newPromoData.city,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            status: 'active',
            capacity: 50,
          });
          targetPromoId = newPromo._id || newPromo.id;
          targetPromoName = newPromoData.name;

          // Add to local list
          setPromotions(prev => [...prev, newPromo]);
        } catch (promoErr) {
          setResult({ success: false, message: `Erreur création promotion: ${promoErr.message}`, errors: [promoErr.message] });
          setImporting(false);
          return;
        }
      } else {
        const selectedPromo = promotions.find(p => p._id === selectedPromotionId);
        targetPromoName = selectedPromo?.name || '';
      }

      // Fetch existing students and candidates for deduplication
      let existingStudents = [];
      let existingCandidates = [];
      try {
        const studRes = await apiService.getStudents();
        existingStudents = Array.isArray(studRes) ? studRes : (studRes?.data || studRes?.students || []);
      } catch (e) { /* no students yet */ }
      try {
        const candRes = await apiService.getCandidates();
        existingCandidates = Array.isArray(candRes) ? candRes : (candRes?.data || candRes?.candidates || []);
      } catch (e) { /* no candidates yet */ }

      const studentsByEmail = new Map();
      existingStudents.forEach(s => { if (s.email) studentsByEmail.set(s.email.toLowerCase(), s); });
      const candidatesByEmail = new Map();
      existingCandidates.forEach(c => { if (c.email) candidatesByEmail.set(c.email.toLowerCase(), c); });

      for (let i = 0; i < previewData.persons.length; i++) {
        const person = previewData.persons[i];
        try {
          const emailKey = person.email?.toLowerCase();
          const existingStudent = emailKey ? studentsByEmail.get(emailKey) : null;
          const existingCandidate = emailKey ? candidatesByEmail.get(emailKey) : null;

          if (existingStudent) {
            // Update existing student with new data (non-destructive merge)
            const updates = mergePersonData(existingStudent, person);
            if (Object.keys(updates).length > 0) {
              await apiService.updateStudent(existingStudent._id, updates);
              skipped.push({
                student: `${person.firstName} ${person.lastName}`,
                reason: `Étudiant existant mis à jour (${Object.keys(updates).length} champ(s))`,
              });
            } else {
              skipped.push({
                student: `${person.firstName} ${person.lastName}`,
                reason: 'Étudiant existant, aucun champ à mettre à jour',
              });
            }
          } else if (existingCandidate) {
            // Update candidate with enriched data
            const updates = mergePersonData(existingCandidate, person);
            if (Object.keys(updates).length > 0) {
              await apiService.updateCandidate(existingCandidate._id, updates);
            }
            // Also create student from candidate
            const studentData = {
              ...person,
              promotionId: targetPromoId,
              promoName: targetPromoName,
              status: 'active',
              candidateId: existingCandidate._id,
            };
            delete studentData.fillout;
            delete studentData._consent;
            const created = await apiService.createStudent(studentData);
            imported.push(created);
          } else {
            // Create new student
            const studentData = {
              ...person,
              promotionId: targetPromoId,
              promoName: targetPromoName,
              status: 'active',
            };
            delete studentData.fillout;
            delete studentData._consent;
            const created = await apiService.createStudent(studentData);
            imported.push(created);
          }
        } catch (err) {
          errors.push(`${person.firstName} ${person.lastName} (${person.email}): ${err.message}`);
        }
      }

      const hasErrors = errors.length > 0;
      const hasSkipped = skipped.length > 0;

      setResult({
        success: imported.length > 0 || hasSkipped,
        message: hasErrors
          ? `Import partiel : ${imported.length} créé(s), ${skipped.length} mis à jour, ${errors.length} erreur(s)`
          : `Import terminé : ${imported.length} créé(s), ${skipped.length} mis à jour`,
        imported: imported.length,
        errors,
        skipped,
        rejected: previewData.rejected || [],
      });
      setPreviewData(null);
    } catch (error) {
      setResult({ success: false, message: error.message, errors: [error.message] });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Database size={14} strokeWidth={1.5} className="text-primary-500" />
          <h1 className="text-3xl font-bold text-gray-900">
            Import / Export de Donnees
          </h1>
        </div>
        <p className="text-gray-600">
          Importez des donnees en masse depuis vos anciens systemes ou exportez vos donnees actuelles
        </p>
      </div>

      {/* Info Banner */}
      <div className="py-4 border-b border-gray-100 mb-6 flex gap-3">
        <Info size={14} strokeWidth={1.5} className="text-primary-500 flex-shrink-0" />
        <div className="text-sm text-gray-900">
          <p className="font-medium mb-1">Format CSV requis</p>
          <p className="text-gray-600">
            Telechargez d'abord le template CSV pour voir le format exact attendu.
            Assurez-vous que vos donnees respectent les colonnes requises.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Entity Selection */}
        <div className="border border-gray-100 rounded-lg p-4 h-fit">
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            Type de donnees
          </h2>
          <div className="space-y-1">
            {Object.entries(ENTITIES).map(([key, entity]) => {
              const Icon = entity.icon;
              const isActive = activeTab === key;

              return (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTab(key);
                    setResult(null);
                    setPreviewData(null);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? 'bg-primary-500 text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  <span className="font-medium">{entity.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Actions Card */}
          <div className="border border-gray-100 rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              {React.createElement(currentEntity.icon, { size: 14, strokeWidth: 1.5, className: 'text-primary-500' })}
              {currentEntity.label}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Import */}
              <div className="py-4 border-b border-gray-100 md:border-b-0 md:border-r md:pr-4 text-center">
                <Upload size={14} strokeWidth={1.5} className="mx-auto text-gray-400 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Importer des donnees</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Importez un fichier CSV avec vos donnees
                </p>
                <label className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-2 cursor-pointer">
                  <Upload size={14} strokeWidth={1.5} />
                  Choisir un fichier
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleImport}
                    className="hidden"
                    disabled={importing}
                  />
                </label>
              </div>

              {/* Export */}
              <div className="py-4 text-center">
                <Download size={14} strokeWidth={1.5} className="mx-auto text-gray-400 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Exporter les donnees</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Exportez les donnees actuelles en CSV
                </p>
                <button
                  onClick={exportData}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-2"
                >
                  <Download size={14} strokeWidth={1.5} />
                  Exporter
                </button>
              </div>
            </div>

            {/* Template Download */}
            <div className="mt-4 pt-4 border-t border-gray-100 text-center">
              <button
                onClick={downloadTemplate}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-2"
              >
                <FileText size={14} strokeWidth={1.5} />
                Telecharger le template CSV
              </button>
            </div>
          </div>

          {/* Import Result */}
          {importing && (
            <div className="border border-gray-100 rounded-lg p-6 flex items-center justify-center gap-3">
              <LoadingSpinner size="md" />
              <span className="text-gray-700">Import en cours...</span>
            </div>
          )}

          {result && (
            <div className={`border border-gray-100 rounded-lg p-6 ${
              result.success ? 'bg-emerald-50/50' : 'bg-red-50/50'
            }`}>
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle className="text-emerald-600 flex-shrink-0" size={14} strokeWidth={1.5} />
                ) : (
                  <AlertCircle className="text-red-600 flex-shrink-0" size={14} strokeWidth={1.5} />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold mb-2 ${
                    result.success ? 'text-emerald-900' : 'text-red-900'
                  }`}>
                    {result.message}
                  </h3>

                  {result.imported > 0 && (
                    <p className="text-sm mt-2 text-gray-700 flex items-center gap-2">
                      <CheckCircle size={14} strokeWidth={1.5} className="text-emerald-600" />
                      {result.imported} enregistrement(s) importe(s) avec succes
                    </p>
                  )}

                  {result.skipped && result.skipped.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-amber-900 mb-2 flex items-center gap-2">
                        <Info size={14} strokeWidth={1.5} />
                        {result.skipped.length} doublon(s) ignore(s)
                      </p>
                      <div className="border border-gray-100 rounded-lg p-3 max-h-40 overflow-y-auto">
                        <ul className="text-sm text-amber-800 space-y-1">
                          {result.skipped.map((skip, i) => (
                            <li key={i}>- {skip.student} - {skip.reason}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {result.rejected && result.rejected.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-red-900 mb-2 flex items-center gap-2">
                        <XCircle size={14} strokeWidth={1.5} />
                        {result.rejected.length} ligne(s) rejetee(s)
                      </p>
                      <div className="border border-gray-100 rounded-lg overflow-hidden mt-2">
                        <div className="overflow-x-auto max-h-80 overflow-y-auto">
                          <table className="min-w-full">
                            <thead className="bg-gray-50 sticky top-0">
                              <tr>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-red-900">
                                  Ligne
                                </th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-red-900">
                                  Donnees
                                </th>
                                <th className="px-3 py-2 text-left text-xs font-semibold text-red-900">
                                  Motif(s) du rejet
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {result.rejected.map((rejected, i) => (
                                <tr key={i} className="hover:bg-gray-50">
                                  <td className="px-3 py-2 text-sm font-medium text-red-900 whitespace-nowrap">
                                    {rejected.line}
                                  </td>
                                  <td className="px-3 py-2 text-xs text-gray-700">
                                    <div className="max-w-md truncate">
                                      {Object.entries(rejected.data)
                                        .filter(([k, v]) => v)
                                        .map(([k, v]) => `${k}: ${v}`)
                                        .join(' | ')}
                                    </div>
                                  </td>
                                  <td className="px-3 py-2 text-sm text-red-700">
                                    <ul className="list-disc list-inside space-y-1">
                                      {rejected.errors.map((err, j) => (
                                        <li key={j}>{err}</li>
                                      ))}
                                    </ul>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setResult(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          )}

          {/* Special note for grades with Epitech Tesseract support */}
          {activeTab === 'grades' && currentEntity.description && (
            <div className="py-4 border-b border-gray-100 flex gap-3">
              <Info className="text-emerald-600 flex-shrink-0" size={14} strokeWidth={1.5} />
              <div className="text-sm">
                <p className="font-medium text-emerald-900 mb-1">Import Simplifie</p>
                <p className="text-emerald-700">{currentEntity.description}</p>
              </div>
            </div>
          )}

          {/* Inscription-specific: description + promotion selector + preview */}
          {activeTab === 'inscription' && (
            <>
              <div className="py-4 border-b border-gray-100 flex gap-3">
                <ClipboardCheck className="text-violet-600 flex-shrink-0" size={14} strokeWidth={1.5} />
                <div className="text-sm">
                  <p className="font-medium text-violet-900 mb-1">Import Inscription Fillout</p>
                  <p className="text-violet-700">
                    {currentEntity.description} Detecte automatiquement les colonnes Fillout et mappe vers le modele etudiant.
                    Les noms des responsables combines sont automatiquement separes en nom/prenom.
                  </p>
                </div>
              </div>

              {/* Promotion selector */}
              <div className="border border-gray-100 rounded-lg p-6">
                <h3 className="font-semibold text-gray-900 mb-3">Configuration de l'import</h3>

                {/* Toggle: existing vs new promotion */}
                <div className="flex items-center gap-4 mb-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!createNewPromo}
                      onChange={() => setCreateNewPromo(false)}
                      className="text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">Promotion existante</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={createNewPromo}
                      onChange={() => setCreateNewPromo(true)}
                      className="text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">Creer une nouvelle promotion</span>
                  </label>
                </div>

                {!createNewPromo ? (
                  /* Existing promotion selector */
                  <div className="max-w-md">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Promotion de destination <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={selectedPromotionId}
                      onChange={e => setSelectedPromotionId(e.target.value)}
                      className="input w-full"
                    >
                      <option value="">Selectionner une promotion...</option>
                      {promotions.map(p => (
                        <option key={p._id} value={p._id}>
                          {p.name || p.code} {p.year ? `(${p.year})` : ''}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-1">
                      Les nouveaux etudiants seront assignes a cette promotion
                    </p>
                  </div>
                ) : (
                  /* New promotion form */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 border border-gray-100 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nom <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={newPromoData.name}
                        onChange={e => setNewPromoData(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="ex: PGE Abidjan 2026"
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cursus <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={newPromoData.cursusId}
                        onChange={e => setNewPromoData(prev => ({ ...prev, cursusId: e.target.value }))}
                        className="input w-full"
                      >
                        <option value="">Selectionner...</option>
                        {cursuses.map(c => (
                          <option key={c._id} value={c._id}>
                            {c.name} {c.code ? `(${c.code})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Annee <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="number"
                        value={newPromoData.year}
                        onChange={e => setNewPromoData(prev => ({ ...prev, year: parseInt(e.target.value) || new Date().getFullYear() }))}
                        min="2020"
                        max="2030"
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Ville
                      </label>
                      <select
                        value={newPromoData.city}
                        onChange={e => setNewPromoData(prev => ({ ...prev, city: e.target.value }))}
                        className="input w-full"
                      >
                        <option value="Abidjan">Abidjan</option>
                        <option value="Cotonou">Cotonou</option>
                      </select>
                    </div>
                    <div className="md:col-span-2 lg:col-span-4">
                      <p className="text-xs text-violet-700">
                        La promotion sera creee automatiquement lors de l'import.
                        {newPromoData.cursusId && (
                          <> Code genere : <span className="font-mono font-medium">
                            {cursuses.find(c => c._id === newPromoData.cursusId)?.code || 'CURSUS'}_{newPromoData.city?.substring(0,3).toUpperCase()}_{newPromoData.year}
                          </span></>
                        )}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Preview table */}
              {previewData && (
                <div className="border border-gray-100 rounded-lg p-6">
                  <div className="px-5 py-4 border-b border-gray-100 -mx-6 -mt-6 mb-4 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">
                      Aperçu : {previewData.persons.length} personne(s) détectée(s)
                      {previewData.rejected.length > 0 && (
                        <span className="text-red-600 font-normal ml-2">
                          ({previewData.rejected.length} rejetée(s))
                        </span>
                      )}
                    </h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPreviewData(null)}
                        className="text-sm text-gray-600 hover:text-gray-700"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={executeInscriptionImport}
                        disabled={importing || (createNewPromo ? !(newPromoData.name && newPromoData.cursusId) : !selectedPromotionId)}
                        className="text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {importing ? <LoadingSpinner size="sm" /> : <Upload size={14} strokeWidth={1.5} />}
                        Importer {previewData.persons.length} personne(s)
                      </button>
                    </div>
                  </div>

                  {!createNewPromo && !selectedPromotionId && (
                    <div className="border border-gray-100 rounded-lg p-3 mb-4 text-sm text-amber-800">
                      Veuillez sélectionner une promotion avant d'importer.
                    </div>
                  )}
                  {createNewPromo && !(newPromoData.name && newPromoData.cursusId) && (
                    <div className="border border-gray-100 rounded-lg p-3 mb-4 text-sm text-amber-800">
                      Veuillez renseigner le nom et le cursus de la nouvelle promotion.
                    </div>
                  )}

                  {previewData.warnings.length > 0 && (
                    <div className="border border-gray-100 rounded-lg p-3 mb-4 text-sm text-amber-800">
                      {previewData.warnings.map((w, i) => <p key={i}>{w}</p>)}
                    </div>
                  )}

                  <div className="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-lg">
                    <table className="min-w-full divide-y divide-gray-100">
                      <thead className="bg-gray-50 sticky top-0">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">#</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Nom</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Prénom</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Email</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Naissance</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Bac</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Réf. Financier</th>
                          <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">Réf. Pédagogique</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {previewData.persons.map((p, i) => (
                          <tr key={i} className="hover:bg-gray-50">
                            <td className="px-3 py-2 text-xs text-gray-500">{i + 1}</td>
                            <td className="px-3 py-2 text-sm font-medium text-gray-900">{p.lastName}</td>
                            <td className="px-3 py-2 text-sm text-gray-700">{p.firstName}</td>
                            <td className="px-3 py-2 text-sm text-gray-600">{p.email}</td>
                            <td className="px-3 py-2 text-xs text-gray-600">{p.birthDate || '-'}</td>
                            <td className="px-3 py-2 text-xs text-gray-600">
                              {p.bac ? `${p.bac.type || ''} ${p.bac.series || ''}`.trim() || '-' : '-'}
                            </td>
                            <td className="px-3 py-2 text-xs text-gray-600">
                              {p.financialGuardian?.name || '-'}
                            </td>
                            <td className="px-3 py-2 text-xs text-gray-600">
                              {p.legalGuardian?.name || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Field Reference */}
          <div className="border border-gray-100 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Colonnes requises pour {currentEntity.label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentEntity.fields.map(field => (
                <div key={field.key} className="py-2 border-b border-gray-100 last:border-b-0 flex items-start gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium flex-shrink-0 ${
                    field.required
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {field.required ? 'Requis' : 'Optionnel'}
                  </span>
                  <div>
                    <p className="font-mono text-sm text-gray-900">{field.key}</p>
                    <p className="text-xs text-gray-600">{field.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Parser functions for each entity type

function parseCSV(text) {
  const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  if (lines.length < 2) {
    throw new Error('Le fichier CSV doit contenir au moins une ligne de données');
  }

  // Detect separator: semicolon (;) or comma (,)
  const firstLine = lines[0];
  const separator = firstLine.includes(';') ? ';' : ',';

  const headers = firstLine.split(separator).map(h => h.trim().replace(/^\uFEFF/, '')); // Remove BOM
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(separator).map(v => v.trim());
    if (values.length !== headers.length) continue;

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    rows.push(row);
  }

  return { headers, rows };
}

async function parseStudents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  // Required columns from the actual CSV
  const required = {
    studentId: 'Login',
    firstName: 'Prénom',
    lastName: 'Nom',
    email: 'Mail perso',
    phone: 'Tel Port',
    dateOfBirth: 'Date de naissance',
    programme: 'Programme',
    city: "Ville d'étude",
    academicYear: 'Année', // Current academic year (e.g., "2025/2026")
    firstYear: 'Première année',
    enrollmentDate: 'Date de création',
    status: 'Statut ADM Fin d\'année',
  };

  // Optional columns for extended data
  const optional = {
    gender: 'Civilité',
    nationality: 'Nationalité',
    birthCity: 'Ville de naissance',
    country: 'Pays',
    address: 'Adresse1',
    section: 'Section',
    scholarship: 'Boursier',
    scholarshipAmount: 'Montant bourse',
    scholarshipInstitution: 'Institution ayant attribué la bourse',
    dismissalReason: 'Raison de démission',
    dismissalDate: 'Date de démission',
    decisionCC: 'Décision CC',
    pedagogicalStatus: 'Statut péda',
    afterEpitech: 'Après Epitech',
    occupation: "Type d'occupation",
    domain: 'Domaine expertise',
    sector: "Secteur d'activité",
    income: 'Revenu',
    contractType: 'Type de contrat',
    exitProfile: 'Profil_sortie',
  };

  // Check if all required columns exist
  const missing = Object.values(required).filter(col => !headers.includes(col));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}. Colonnes trouvées: ${headers.join(', ')}`);
  }

  // Collect unique promotions to create: Map<promotionId, {program, city, year}>
  const promotionsToCreate = new Map();

  // Group rows by student (matricule) to preserve academic history
  const studentsByMatricule = new Map();

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    // Extract values from CSV columns
    const studentId = row[required.studentId];
    const firstName = row[required.firstName];
    const lastName = row[required.lastName];
    const email = row[required.email];
    const phone = row[required.phone];
    const dateOfBirth = row[required.dateOfBirth];
    const programme = row[required.programme];
    const city = row[required.city];
    const academicYear = row[required.academicYear]; // Current year (2025/2026)
    const firstYear = row[required.firstYear]; // First enrollment year (2018/2019)
    const enrollmentDate = row[required.enrollmentDate];
    const statusRaw = row[required.status];

    // Extract optional fields
    const genderRaw = row[optional.gender] || '';
    const nationality = row[optional.nationality] || '';
    const birthCity = row[optional.birthCity] || '';
    const country = row[optional.country] || '';
    const address = row[optional.address] || '';
    const section = row[optional.section] || '';

    // Debug: Log first 3 sections
    if (idx < 3) {
      console.log(`Row ${idx + 2}: section="${section}", academicYear="${academicYear}"`);
    }

    const scholarshipRaw = row[optional.scholarship] || '';
    const scholarshipAmount = row[optional.scholarshipAmount] || '0';
    const scholarshipInstitution = row[optional.scholarshipInstitution] || '';
    const dismissalReason = row[optional.dismissalReason] || '';
    const dismissalDate = row[optional.dismissalDate] || '';
    const decisionCC = row[optional.decisionCC] || '';
    const pedagogicalStatus = row[optional.pedagogicalStatus] || '';
    const afterEpitech = row[optional.afterEpitech] || '';
    const occupation = row[optional.occupation] || '';
    const domain = row[optional.domain] || '';
    const sector = row[optional.sector] || '';
    const incomeRaw = row[optional.income] || '0';
    const contractType = row[optional.contractType] || '';
    const exitProfile = row[optional.exitProfile] || '';

    // Validate required fields
    if (!studentId) rowErrors.push('Login manquant');
    if (!firstName) rowErrors.push('Prénom manquant');
    if (!lastName) rowErrors.push('Nom manquant');
    if (!email) rowErrors.push('Email manquant');
    if (!programme) rowErrors.push('Programme manquant');
    if (!city) rowErrors.push('Ville d\'étude manquante');
    if (!firstYear) rowErrors.push('Première année manquante');

    // Validate email
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      rowErrors.push('Email invalide');
    }

    // Map "Statut ADM Fin d'année" from French to English
    let status = 'active'; // Default
    if (statusRaw) {
      const statusLower = statusRaw.toLowerCase();
      if (statusLower.includes('inscrit')) {
        status = 'active';
      } else if (statusLower.includes('diplômé') || statusLower.includes('diplomé')) {
        status = 'graduated';
      } else if (statusLower.includes('mobilité') || statusLower.includes('mobilite')) {
        status = 'inactive'; // Parti en mobilité (autre campus)
      } else if (statusLower.includes('exclu')) {
        status = 'dismissed'; // Exclu
      } else if (statusLower.includes('abdandon') || statusLower.includes('abandon') || statusLower.includes('démission')) {
        status = 'dismissed'; // Abandon ou démission
      } else if (statusLower.includes('sortie') || statusLower.includes('sorti')) {
        status = 'inactive';
      } else if (statusLower.includes('suspendu')) {
        status = 'suspended';
      }
      // If it's something else (like a date or unknown value), keep as 'active'
    }

    // Extract year from "Première année" (format: 2018/2019 → 2018)
    let startYear = null;
    let startMonth = null;
    if (firstYear) {
      const yearMatch = firstYear.match(/^(\d{4})/);
      if (yearMatch) {
        startYear = parseInt(yearMatch[1]);
      } else {
        rowErrors.push('Format de "Première année" invalide (attendu: YYYY/YYYY)');
      }
    }

    // For CODING programs, extract month from enrollmentDate
    const isCoding = programme && programme.toLowerCase().includes('coding');
    if (isCoding && enrollmentDate) {
      // Extract month from enrollmentDate (format: DD/MM/YYYY or YYYY-MM-DD)
      const dateMatch = enrollmentDate.match(/(?:\d{2}\/)?(\d{2})\/\d{4}|^\d{4}-(\d{2})-\d{2}$/);
      if (dateMatch) {
        startMonth = dateMatch[1] || dateMatch[2]; // "01" to "12"
      }
    }

    // If errors, add to rejected list
    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    // Generate promotion ID based on FIRST YEAR (not current academic year)
    // DO NOT include section (level) in promotionId - section is the year level (PGE 1, PGE 2, etc.)
    // For CODING: CODING_CITY_YEAR_MONTH (ex: CODING_CTN_2023_09)
    // For others: PROGRAM_CITY_YEAR (ex: BACHELOR_CTN_2018)
    const programClean = programme.toUpperCase().replace(/\s+/g, '_');
    const cityClean = city.toUpperCase().replace(/\s+/g, '_');
    const promotionId = isCoding && startMonth
      ? `${programClean}_${cityClean}_${startYear}_${startMonth}`
      : `${programClean}_${cityClean}_${startYear}`;

    // Track promotion for auto-creation
    if (!promotionsToCreate.has(promotionId)) {
      // Format month name for display (if applicable)
      const monthNames = ['JAN', 'FEV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOU', 'SEP', 'OCT', 'NOV', 'DEC'];
      const displayName = isCoding && startMonth
        ? `${programme} ${city} ${monthNames[parseInt(startMonth) - 1]} ${startYear}`
        : `${programme} ${city} ${startYear}`;

      promotionsToCreate.set(promotionId, {
        code: promotionId,
        name: displayName,
        program: programme,
        city: city,
        year: startYear,
      });
    }

    // Create student object
    const displayName = isCoding && startMonth
      ? `${programme} ${city} ${startMonth}/${startYear}`
      : `${programme} ${city} ${startYear}`;

    // Convert date from DD/MM/YYYY to YYYY-MM-DD
    let birthDateFormatted = null;
    if (dateOfBirth) {
      const dateMatch = dateOfBirth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [_, day, month, year] = dateMatch;
        birthDateFormatted = `${year}-${month}-${day}`;
      }
    }

    // Process gender (Civilité: M/M./Mme./Mlle./F → M/F)
    let gender = '';
    if (genderRaw) {
      const genderLower = genderRaw.toLowerCase().trim();
      // Check for female first (Mme, Mlle, F)
      if (genderLower.includes('mme') || genderLower.includes('mlle') || genderLower === 'f') {
        gender = 'F';
      }
      // Then check for male (M, M. but not Mme/Mlle)
      else if ((genderLower === 'm' || genderLower === 'm.') && !genderLower.includes('mme') && !genderLower.includes('mlle')) {
        gender = 'M';
      }
    }

    // Process scholarship
    const hasScholarship = scholarshipRaw && (scholarshipRaw.toLowerCase() === 'oui' || scholarshipRaw.toLowerCase() === 'yes');
    const scholarshipAmountNum = parseFloat(scholarshipAmount.replace(/\s/g, '').replace(',', '.')) || 0;

    // Process dismissal date
    let dismissalDateFormatted = null;
    if (dismissalDate) {
      const dateMatch = dismissalDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [_, day, month, year] = dateMatch;
        dismissalDateFormatted = `${year}-${month}-${day}`;
      }
    }

    // Process income
    const income = parseFloat(incomeRaw.replace(/\s/g, '').replace(',', '.')) || 0;

    // Calculate yearLevel from section (PGE 1 → 1, PGE 2 → 2, etc.)
    let yearLevel = 1;
    if (section) {
      const levelMatch = section.match(/(\d+)/);
      if (levelMatch) {
        yearLevel = parseInt(levelMatch[1], 10);
      }
    }

    // Group by matricule for academic history
    if (!studentsByMatricule.has(studentId)) {
      studentsByMatricule.set(studentId, {
        baseInfo: {
          matricule: studentId,
          firstName: firstName,
          lastName: lastName,
          email: email,
          phone: (phone && phone.trim()) || 'N/A',
          birthDate: birthDateFormatted || null,
          birthCity: birthCity,
          city: city,
          country: country,
          address: address,
          nationality: nationality,
          gender: gender,
          // Use the first promotion as the student's current promotion
          promotionId: promotionId,
          promoName: displayName,
          section: section,
          status: status,
          // Scholarship data
          scholarship: {
            hasScholarship: hasScholarship,
            amount: scholarshipAmountNum,
            institution: scholarshipInstitution,
          },
          // Dismissal data
          dismissal: {
            date: dismissalDateFormatted,
            reason: dismissalReason,
          },
        },
        academicYears: [],
      });
    }

    // Add this year's academic record to the student's history
    const studentData = studentsByMatricule.get(studentId);
    studentData.academicYears.push({
      matricule: studentId,
      academicYear: academicYear, // Current academic year "2025/2026" format
      yearLevel: yearLevel, // Extracted from section (1, 2, 3, etc.)
      promotionId: promotionId,
      promotionName: displayName,
      section: section,
      program: programme,
      city: city,
      status: status,
      pedagogicalStatus: pedagogicalStatus,
      decision: decisionCC,
      // After Epitech data (for graduated students)
      afterEpitech: {
        situation: occupation,
        domain: domain,
        sector: sector,
        income: income,
        contractType: contractType,
        exitProfile: exitProfile,
      },
    });

    imported.push({ matricule: studentId, year: academicYear });
  });

  // Save to database via API if validation passed
  if (errors.length === 0 && imported.length > 0) {
    try {
      // Step 1: Create promotions if they don't exist
      const existingPromotions = await apiService.getPromotions();
      const existingPromoCodes = new Set(existingPromotions.map(p => p.code || p.name));

      for (const [promoId, promoData] of promotionsToCreate) {
        if (!existingPromoCodes.has(promoId)) {
          try {
            // Calculate start and end dates based on year
            const startDate = new Date(promoData.year, 8, 1); // September 1st
            const endDate = new Date(promoData.year + 3, 5, 30); // June 30th, 3 years later

            await apiService.createPromotion({
              code: promoData.code,
              name: promoData.name,
              year: promoData.year,
              program: promoData.program,
              startDate: startDate.toISOString().split('T')[0],
              endDate: endDate.toISOString().split('T')[0],
              status: 'active',
            });
          } catch (err) {
            console.warn(`Promotion ${promoId} création ignorée:`, err.message);
          }
        }
      }

      // Step 2: Import students (unique by matricule) and academic records
      const importResults = [];
      const skipped = [];
      const createdStudents = new Map(); // Map<matricule, studentId from DB>

      // First, check if students exist and create/update accordingly
      for (const [matricule, studentRecord] of studentsByMatricule) {
        try {
          // Determine the student's CURRENT status based on the LATEST academic year
          // Sort academic years to get the most recent one
          const sortedYears = [...studentRecord.academicYears].sort((a, b) => {
            const yearA = parseInt(a.academicYear.split('/')[0]);
            const yearB = parseInt(b.academicYear.split('/')[0]);
            return yearB - yearA; // Most recent first
          });

          const latestYear = sortedYears[0];
          const totalYears = sortedYears.length;
          const program = latestYear.program || '';

          // Determine final status based on academic history
          let finalStatus = 'active';

          // Priority 1: Check "Statut ADM Fin d'année" from latest year (most authoritative)
          if (latestYear.status) {
            finalStatus = latestYear.status; // already mapped from CSV
          }

          // Priority 2: Check "Décision CC" from latest year
          if (latestYear.decision) {
            const decisionLower = latestYear.decision.toLowerCase();
            if (decisionLower.includes('diplômé') || decisionLower.includes('diplomé')) {
              finalStatus = 'graduated';
            } else if (decisionLower.includes('démission') || decisionLower.includes('abandon')) {
              finalStatus = 'dismissed';
            } else if (decisionLower.includes('suspendu')) {
              finalStatus = 'suspended';
            } else if (decisionLower.includes('actif') || decisionLower.includes('admis')) {
              // Keep as active or check if graduated based on completion
            }
          }

          // Priority 3: Check "Statut péda" from latest year
          if (latestYear.pedagogicalStatus) {
            const pedagoLower = latestYear.pedagogicalStatus.toLowerCase();
            if (pedagoLower.includes('diplômé') || pedagoLower.includes('diplomé')) {
              finalStatus = 'graduated';
            } else if (pedagoLower.includes('démission')) {
              finalStatus = 'dismissed';
            } else if (pedagoLower.includes('suspendu')) {
              finalStatus = 'suspended';
            }
          }

          // Logic based on number of years:
          // Bachelor/Master expected duration
          const programLower = program.toLowerCase();
          let expectedYears = 3; // Default Bachelor
          if (programLower.includes('master')) {
            expectedYears = 2;
          } else if (programLower.includes('msc')) {
            expectedYears = 2;
          } else if (programLower.includes('coding')) {
            expectedYears = 1; // Coding bootcamp
          }

          // If student has completed expected years and no negative decision, mark as graduated
          if (totalYears >= expectedYears && finalStatus === 'active') {
            // Automatically graduate if they completed the expected duration
            finalStatus = 'graduated';
          }

          // Also check if last year has explicit "Admis" or positive decision
          if (finalStatus === 'active' && latestYear.decision) {
            const decisionLower = latestYear.decision.toLowerCase();
            if (decisionLower.includes('admis') || decisionLower.includes('validé') || decisionLower.includes('diplôme')) {
              finalStatus = 'graduated';
            }
          }

          // If student has fewer years than expected and it's been more than 1 year since last record
          // Consider them as inactive/dismissed (unless already marked)
          const lastYearNum = parseInt(latestYear.academicYear.split('/')[0]);
          const currentYear = new Date().getFullYear();
          if (totalYears < expectedYears && (currentYear - lastYearNum) > 1 && finalStatus === 'active') {
            // They stopped before completing - likely dismissed or inactive
            if (studentRecord.baseInfo.dismissal?.reason) {
              finalStatus = 'dismissed';
            } else {
              finalStatus = 'inactive';
            }
          }

          // Update the student's status with the final determined status
          studentRecord.baseInfo.status = finalStatus;

          // Check if student already exists
          const existingStudents = await apiService.getStudents({ matricule });

          if (existingStudents && existingStudents.length > 0) {
            // Student exists - update with more complete data
            const existing = existingStudents[0];
            createdStudents.set(matricule, existing._id);

            // Merge data: keep existing non-empty fields, update with new non-empty fields
            // DON'T update matricule or email (unique indexes)
            const updatedData = {};
            for (const [key, value] of Object.entries(studentRecord.baseInfo)) {
              // Skip unique fields that can't be changed
              if (key === 'matricule' || key === 'email' || key === '_id') continue;

              // Update if new value is more complete (not empty/null/N/A)
              if (value && value !== 'N/A' && value !== '') {
                updatedData[key] = value;
              }
            }

            // Only update if there's something to update
            if (Object.keys(updatedData).length > 0) {
              await apiService.updateStudent(existing._id, updatedData);
            }

            skipped.push({
              student: `${studentRecord.baseInfo.firstName} ${studentRecord.baseInfo.lastName}`,
              reason: 'Étudiant existant mis à jour',
            });
          } else {
            // Student doesn't exist - create new
            try {
              const createdStudent = await apiService.createStudent(studentRecord.baseInfo);
              createdStudents.set(matricule, createdStudent._id);
              importResults.push({ matricule, type: 'student' });
            } catch (createError) {
              // If creation fails due to duplicate, try to fetch the existing student
              if (createError.message && createError.message.includes('duplicate')) {
                const retryExisting = await apiService.getStudents({ email: studentRecord.baseInfo.email });
                if (retryExisting && retryExisting.length > 0) {
                  createdStudents.set(matricule, retryExisting[0]._id);
                  console.warn(`Student ${matricule} already exists, using existing ID`);
                } else {
                  throw createError; // Re-throw if it's a different error
                }
              } else {
                throw createError;
              }
            }
          }
        } catch (err) {
          const errorMsg = err.message || String(err);
          console.warn(`Import error for ${studentRecord.baseInfo.firstName} ${studentRecord.baseInfo.lastName}:`, errorMsg);
          errors.push(`${studentRecord.baseInfo.firstName} ${studentRecord.baseInfo.lastName}: ${errorMsg}`);
          rejected.push({
            line: 'N/A',
            data: studentRecord.baseInfo,
            errors: [errorMsg],
          });
        }
      }

      // Step 3: Create academic records for each year
      const allAcademicRecords = [];
      for (const [matricule, studentRecord] of studentsByMatricule) {
        const studentId = createdStudents.get(matricule);
        if (!studentId) continue; // Skip if student creation failed

        // Calculate year level for each academic year
        studentRecord.academicYears.sort((a, b) => a.academicYear.localeCompare(b.academicYear));

        for (let i = 0; i < studentRecord.academicYears.length; i++) {
          const yearData = studentRecord.academicYears[i];
          const isLastYear = (i === studentRecord.academicYears.length - 1);

          // Determine status for this specific academic year
          let yearStatus = 'active';

          // Priority 1: Check "Statut ADM Fin d'année" from yearData (most authoritative)
          if (yearData.status) {
            yearStatus = yearData.status; // already mapped from CSV
          }

          // Priority 2: Check "Décision CC" for this year
          if (yearData.decision) {
            const decisionLower = yearData.decision.toLowerCase();
            if (decisionLower.includes('diplômé') || decisionLower.includes('diplomé')) {
              yearStatus = 'graduated';
            } else if (decisionLower.includes('passe') || decisionLower.includes('passé')) {
              // Si "Passe" et que c'est la dernière année du cursus → diplômé
              if (isLastYear) {
                const section = yearData.section || '';
                const program = yearData.program || '';
                // Bachelor = 3 ans (PGE 3), MSc Pro = 2 ans (MSc Pro 2)
                if ((program.includes('Bachelor') && section.includes('PGE 3')) ||
                    (program.includes('MSc') && section.includes('MSc Pro 2')) ||
                    (yearData.yearLevel >= 3 && program.includes('Bachelor')) ||
                    (yearData.yearLevel >= 2 && program.includes('MSc'))) {
                  yearStatus = 'graduated';
                }
              }
            } else if (decisionLower.includes('démission') || decisionLower.includes('abandon')) {
              yearStatus = 'dismissed';
            } else if (decisionLower.includes('suspendu')) {
              yearStatus = 'suspended';
            } else if (decisionLower.includes('redoublement')) {
              yearStatus = 'active'; // Repeating year
            }
          }

          // Priority 3: Check "Statut péda" for this year
          if (yearData.pedagogicalStatus) {
            const pedagoLower = yearData.pedagogicalStatus.toLowerCase();
            if (pedagoLower.includes('diplômé') || pedagoLower.includes('diplomé')) {
              yearStatus = 'graduated';
            } else if (pedagoLower.includes('démission')) {
              yearStatus = 'dismissed';
            } else if (pedagoLower.includes('suspendu')) {
              yearStatus = 'suspended';
            }
          }

          allAcademicRecords.push({
            studentId: studentId,
            matricule: matricule,
            academicYear: yearData.academicYear,
            yearLevel: yearData.yearLevel || (i + 1), // Use yearLevel from CSV or fallback
            promotionId: yearData.promotionId,
            promotionName: yearData.promotionName,
            section: yearData.section || null,
            program: yearData.program,
            city: yearData.city,
            status: yearStatus,
            pedagogicalStatus: yearData.pedagogicalStatus || null,
            decision: yearData.decision || null,
            afterEpitech: yearData.afterEpitech || null,
          });
        }
      }

      // Bulk insert academic records
      if (allAcademicRecords.length > 0) {
        // Debug: Log first 3 academic records to verify section is included
        console.log('📋 First 3 academic records:', allAcademicRecords.slice(0, 3).map(r => ({
          matricule: r.matricule,
          academicYear: r.academicYear,
          section: r.section,
          program: r.program,
          status: r.status
        })));

        try {
          const recordsResult = await apiService.bulkCreateAcademicRecords(allAcademicRecords);
          console.log(`✅ Created ${recordsResult.inserted} academic records`);

          // Add to import results
          for (let i = 0; i < recordsResult.inserted; i++) {
            importResults.push({ type: 'academic_record' });
          }

          // Handle partial success (some records already exist)
          if (recordsResult.errors && recordsResult.errors.length > 0) {
            for (const error of recordsResult.errors) {
              if (error.code === 11000) {
                skipped.push({
                  student: 'Enregistrement académique',
                  reason: 'Doublon (année déjà enregistrée)',
                });
              }
            }
          }
        } catch (err) {
          console.error('Error creating academic records:', err);
          errors.push(`Erreur lors de la création des enregistrements académiques: ${err.message}`);
        }
      }

      return {
        imported: importResults,
        errors,
        rejected,
        skipped: skipped.length > 0 ? skipped : undefined
      };
    } catch (err) {
      throw new Error(`Erreur d'import: ${err.message}`);
    }
  }

  return { imported: [], errors, rejected };
}

function parsePromotions(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['id', 'name', 'year', 'program', 'startDate', 'endDate', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    if (row.status && !['upcoming', 'active', 'completed'].includes(row.status)) {
      rowErrors.push('Statut invalide (doit être upcoming, active ou completed)');
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const promotion = {
      id: row.id,
      name: row.name,
      year: row.year,
      program: row.program,
      startDate: row.startDate,
      endDate: row.endDate,
      capacity: parseInt(row.capacity) || 30,
      status: row.status,
      students: [],
    };

    imported.push(promotion);
  });

  if (errors.length === 0) {
    store.promotions.push(...imported);
  }

  return { imported, errors, rejected };
}

async function parseGrades(text, store) {
  // Check if this is an Epitech tesseract export (has login, grade, instance columns)
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());

  const isEpitechExport = headers.includes('login') && headers.includes('grade') && headers.includes('instance');

  if (isEpitechExport) {
    // Use the API import endpoint for Epitech exports
    const moduleId = prompt('Entrez l\'ID du module (ex: G-CPE-101):');
    const moduleName = prompt('Entrez le nom du module:');
    const promotionId = prompt('Entrez l\'ID de la promotion:');
    const academicYear = prompt('Entrez l\'année académique (ex: 2024-2025):');

    if (!moduleId || !promotionId) {
      throw new Error('Module ID et Promotion ID sont requis');
    }

    try {
      const response = await fetch(`${getApiUrl()}/grades/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          csvContent: text,
          moduleId,
          moduleName,
          moduleCode: moduleId,
          promotionId,
          academicYear,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Import failed');
      }

      const result = await response.json();
      return {
        imported: result.details.imported,
        errors: result.details.errors.map(e => `${e.record}: ${e.error}`),
      };
    } catch (error) {
      throw new Error(`Erreur d'import: ${error.message}`);
    }
  }

  // Otherwise, use the simple format
  const { headers: csvHeaders, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'moduleId', 'type', 'name', 'grade', 'date'];
  const missing = required.filter(f => !csvHeaders.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    const grade = parseFloat(row.grade);
    if (row.grade && (isNaN(grade) || grade < 0 || grade > 20)) {
      rowErrors.push('Note invalide (doit être entre 0 et 20)');
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const gradeObj = {
      id: `GRADE-${Date.now()}-${idx}`,
      studentId: row.studentId,
      moduleId: row.moduleId,
      type: row.type,
      name: row.name,
      grade: grade,
      coefficient: parseFloat(row.coefficient) || 1,
      date: row.date,
      comment: row.comment || '',
    };

    imported.push(gradeObj);
  });

  if (errors.length === 0) {
    store.grades.push(...imported);
  }

  return { imported, errors, rejected };
}

function parseAttendance(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'date', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    if (row.status && !['present', 'absent', 'late', 'excused'].includes(row.status)) {
      rowErrors.push('Statut invalide (doit être present, absent, late ou excused)');
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const attendance = {
      id: `ATT-${Date.now()}-${idx}`,
      studentId: row.studentId,
      date: row.date,
      status: row.status,
      moduleId: row.moduleId || '',
      sessionType: row.sessionType || '',
      notes: row.notes || '',
    };

    imported.push(attendance);
  });

  if (errors.length === 0) {
    store.attendance.push(...imported);
  }

  return { imported, errors, rejected };
}

function parsePayments(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'amount', 'type', 'method', 'status', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    const amount = parseFloat(row.amount);
    if (row.amount && (isNaN(amount) || amount <= 0)) {
      rowErrors.push('Montant invalide (doit être un nombre positif)');
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const payment = {
      id: `PAY-${Date.now()}-${idx}`,
      studentId: row.studentId,
      amount: amount,
      type: row.type,
      method: row.method,
      status: row.status,
      date: row.date,
      reference: row.reference || '',
      notes: row.notes || '',
    };

    imported.push(payment);
  });

  if (errors.length === 0) {
    store.payments.push(...imported);
  }

  return { imported, errors, rejected };
}

function parseTeachers(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['id', 'firstName', 'lastName', 'email', 'type', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
      rowErrors.push('Email invalide');
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const teacher = {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      phone: row.phone || '',
      specialty: row.specialty || '',
      type: row.type,
      status: row.status,
      avatar: `https://ui-avatars.com/api/?name=${row.firstName}+${row.lastName}&background=random`,
    };

    imported.push(teacher);
  });

  if (errors.length === 0) {
    store.teachers.push(...imported);
  }

  return { imported, errors, rejected };
}

function parseEvents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['title', 'type', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    for (const field of required) {
      if (!row[field]) {
        rowErrors.push(`${field} manquant`);
      }
    }

    if (rowErrors.length > 0) {
      rejected.push({
        line: lineNum,
        data: row,
        errors: rowErrors,
      });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const event = {
      id: `EVT-${Date.now()}-${idx}`,
      title: row.title,
      type: row.type,
      date: row.date,
      startTime: row.startTime || '',
      endTime: row.endTime || '',
      location: row.location || '',
      description: row.description || '',
      capacity: parseInt(row.capacity) || null,
      attendees: [],
    };

    imported.push(event);
  });

  if (errors.length === 0) {
    store.events.push(...imported);
  }

  return { imported, errors, rejected };
}
