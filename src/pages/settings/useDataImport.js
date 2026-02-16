import { useState, useEffect } from 'react';
import { useAppStore } from '../../store/appStore';
import { useURLTab } from '../../hooks/useURLState';
import { useToast } from '../../components/ui';
import apiService from '../../services/apiService';
import { parseFilloutInscriptionCSV, mergePersonData } from '../../utils/csvUnifiedParser';
import { ENTITIES, parseGrades } from './dataImportParsers';

export default function useDataImport() {
  const store = useAppStore();
  const { toastProps, showToast } = useToast();
  const [activeTab, setActiveTab] = useURLTab('students');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [promotions, setPromotions] = useState([]);
  const [selectedPromotionId, setSelectedPromotionId] = useState('');
  const [previewData, setPreviewData] = useState(null);
  const [createNewPromo, setCreateNewPromo] = useState(false);
  const [newPromoData, setNewPromoData] = useState({ name: '', cursusId: '', year: new Date().getFullYear(), city: 'Abidjan' });
  const [cursuses, setCursuses] = useState([]);
  const [showGradeForm, setShowGradeForm] = useState(false);
  const [gradeFormData, setGradeFormData] = useState({ moduleId: '', moduleName: '', promotionId: '', academicYear: '' });
  const [pendingGradeCsvText, setPendingGradeCsvText] = useState(null);

  useEffect(() => {
    if (activeTab === 'inscription') {
      apiService.getPromotions().then(res => {
        const promos = Array.isArray(res) ? res : (res?.data || res?.promotions || []);
        setPromotions(promos);
      }).catch(() => setPromotions([]));

      apiService.get('/cursus').then(res => {
        const list = Array.isArray(res) ? res : (res?.data || res?.cursuses || []);
        setCursuses(list);
      }).catch(() => setCursuses([]));
    }
  }, [activeTab]);

  const currentEntity = ENTITIES[activeTab];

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

  const exportData = () => {
    const data = store[activeTab] || [];
    if (data.length === 0) {
      showToast('Aucune donnee a exporter', 'warning');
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

  const handleImport = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setResult({ success: false, message: 'Veuillez selectionner un fichier CSV' });
      return;
    }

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
            message: hasErrors ? 'Import partiel avec erreurs' : 'Import complete avec doublons ignores',
            errors: parsed.errors, rejected: parsed.rejected || [],
            skipped: parsed.skipped || [], imported: parsed.imported.length,
          });
        } else {
          setResult({
            success: true,
            message: `${parsed.imported.length} enregistrement(s) importe(s) avec succes`,
            imported: parsed.imported.length,
          });
        }
      } catch (error) {
        if (error.message === '__EPITECH_EXPORT__') {
          setPendingGradeCsvText(e.target.result);
          setShowGradeForm(true);
          setImporting(false);
          event.target.value = '';
          return;
        }
        setResult({ success: false, message: error.message, errors: [error.message] });
      } finally {
        setImporting(false);
        event.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const executeInscriptionImport = async () => {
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

      if (createNewPromo) {
        try {
          const selectedCursus = cursuses.find(c => c._id === newPromoData.cursusId);
          const cursusCode = selectedCursus?.code || 'CURSUS';
          const promoCode = `${cursusCode}_${(newPromoData.city || 'ABJ').substring(0, 3).toUpperCase()}_${newPromoData.year}`;
          const startDate = new Date(newPromoData.year, 0, 15);
          const durationYears = selectedCursus?.duration || 3;
          const endDate = new Date(newPromoData.year + durationYears, 11, 15);

          const newPromo = await apiService.createPromotion({
            code: promoCode, name: newPromoData.name,
            cursusId: newPromoData.cursusId, program: selectedCursus?.name || cursusCode,
            year: newPromoData.year, city: newPromoData.city,
            startDate: startDate.toISOString().split('T')[0],
            endDate: endDate.toISOString().split('T')[0],
            status: 'active', capacity: 50,
          });
          targetPromoId = newPromo._id || newPromo.id;
          targetPromoName = newPromoData.name;
          setPromotions(prev => [...prev, newPromo]);
        } catch (promoErr) {
          setResult({ success: false, message: `Erreur creation promotion: ${promoErr.message}`, errors: [promoErr.message] });
          setImporting(false);
          return;
        }
      } else {
        const selectedPromo = promotions.find(p => p._id === selectedPromotionId);
        targetPromoName = selectedPromo?.name || '';
      }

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
            const updates = mergePersonData(existingStudent, person);
            if (Object.keys(updates).length > 0) {
              await apiService.updateStudent(existingStudent._id, updates);
              skipped.push({ student: `${person.firstName} ${person.lastName}`, reason: `Etudiant existant mis a jour (${Object.keys(updates).length} champ(s))` });
            } else {
              skipped.push({ student: `${person.firstName} ${person.lastName}`, reason: 'Etudiant existant, aucun champ a mettre a jour' });
            }
          } else if (existingCandidate) {
            const updates = mergePersonData(existingCandidate, person);
            if (Object.keys(updates).length > 0) {
              await apiService.updateCandidate(existingCandidate._id, updates);
            }
            const studentData = { ...person, promotionId: targetPromoId, promoName: targetPromoName, status: 'active', candidateId: existingCandidate._id };
            delete studentData.fillout;
            delete studentData._consent;
            const created = await apiService.createStudent(studentData);
            imported.push(created);
          } else {
            const studentData = { ...person, promotionId: targetPromoId, promoName: targetPromoName, status: 'active' };
            delete studentData.fillout;
            delete studentData._consent;
            const created = await apiService.createStudent(studentData);
            imported.push(created);
          }
        } catch (err) {
          errors.push(`${person.firstName} ${person.lastName} (${person.email}): ${err.message}`);
        }
      }

      setResult({
        success: imported.length > 0 || skipped.length > 0,
        message: errors.length > 0
          ? `Import partiel : ${imported.length} cree(s), ${skipped.length} mis a jour, ${errors.length} erreur(s)`
          : `Import termine : ${imported.length} cree(s), ${skipped.length} mis a jour`,
        imported: imported.length, errors, skipped,
        rejected: previewData.rejected || [],
      });
      setPreviewData(null);
    } catch (error) {
      setResult({ success: false, message: error.message, errors: [error.message] });
    } finally {
      setImporting(false);
    }
  };

  const executeEpitechGradeImport = async () => {
    if (!pendingGradeCsvText) return;
    setImporting(true);
    setResult(null);
    try {
      const parsed = await parseGrades(pendingGradeCsvText, store, gradeFormData);
      const hasErrors = parsed.errors.length > 0;
      setResult({
        success: hasErrors ? parsed.imported.length > 0 : true,
        message: hasErrors ? 'Import partiel avec erreurs' : `${parsed.imported.length} enregistrement(s) importe(s) avec succes`,
        errors: hasErrors ? parsed.errors : undefined,
        imported: parsed.imported.length,
      });
    } catch (error) {
      setResult({ success: false, message: error.message, errors: [error.message] });
    } finally {
      setImporting(false);
      setShowGradeForm(false);
      setPendingGradeCsvText(null);
      setGradeFormData({ moduleId: '', moduleName: '', promotionId: '', academicYear: '' });
    }
  };

  const cancelGradeForm = () => {
    setShowGradeForm(false);
    setPendingGradeCsvText(null);
    setGradeFormData({ moduleId: '', moduleName: '', promotionId: '', academicYear: '' });
  };

  const handleTabChange = (key) => {
    setActiveTab(key);
    setResult(null);
    setPreviewData(null);
  };

  return {
    // State
    activeTab, importing, result, setResult,
    promotions, selectedPromotionId, setSelectedPromotionId,
    previewData, setPreviewData,
    createNewPromo, setCreateNewPromo,
    newPromoData, setNewPromoData,
    cursuses,
    showGradeForm, gradeFormData, setGradeFormData,
    // Derived
    currentEntity,
    toastProps,
    // Actions
    handleTabChange,
    downloadTemplate, exportData,
    handleImport,
    executeInscriptionImport,
    executeEpitechGradeImport,
    cancelGradeForm,
  };
}
