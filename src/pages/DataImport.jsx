import React, { useState } from 'react';
import {
  Upload, Download, Database, Users, GraduationCap, Calendar,
  DollarSign, CheckCircle, AlertCircle, FileText, BookOpen,
  Briefcase, Award, Building, UserPlus, X, Loader, Info
} from 'lucide-react';
import { useAppStore } from '../store/appStore';

/**
 * DataImport - Comprehensive bulk import/export hub for all entities
 * Allows importing real data from previous years to populate the database
 */
export default function DataImport() {
  const store = useAppStore();
  const [activeTab, setActiveTab] = useState('students');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);

  // Define importable entities with their CSV formats
  const ENTITIES = {
    students: {
      icon: Users,
      label: 'Étudiants',
      color: 'blue',
      fields: [
        { key: 'studentId', label: 'ID Étudiant', required: true },
        { key: 'firstName', label: 'Prénom', required: true },
        { key: 'lastName', label: 'Nom', required: true },
        { key: 'email', label: 'Email', required: true },
        { key: 'phone', label: 'Téléphone', required: false },
        { key: 'dateOfBirth', label: 'Date de naissance (YYYY-MM-DD)', required: false },
        { key: 'gender', label: 'Genre (M/F/Other)', required: false },
        { key: 'promotionId', label: 'ID Promotion', required: true },
        { key: 'enrollmentDate', label: 'Date d\'inscription (YYYY-MM-DD)', required: true },
        { key: 'status', label: 'Statut (active/suspended/graduated)', required: true },
        { key: 'address', label: 'Adresse', required: false },
        { key: 'city', label: 'Ville', required: false },
        { key: 'country', label: 'Pays', required: false },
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

    setImporting(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const parsed = await currentEntity.parser(text, store);

        if (parsed.errors.length > 0) {
          setResult({
            success: false,
            message: 'Erreurs détectées',
            errors: parsed.errors,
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Database size={32} className="text-primary-600" />
          <h1 className="text-3xl font-bold text-gray-900">
            Import / Export de Données
          </h1>
        </div>
        <p className="text-gray-600">
          Importez des données en masse depuis vos anciens systèmes ou exportez vos données actuelles
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex gap-3">
        <Info className="text-blue-600 flex-shrink-0" size={20} />
        <div className="text-sm text-blue-900">
          <p className="font-medium mb-1">Format CSV requis</p>
          <p className="text-blue-700">
            Téléchargez d'abord le template CSV pour voir le format exact attendu.
            Assurez-vous que vos données respectent les colonnes requises.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Entity Selection */}
        <div className="bg-white rounded-xl shadow-sm p-4 h-fit">
          <h2 className="text-sm font-semibold text-gray-500 uppercase mb-3">
            Type de données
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
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${
                    isActive
                      ? `bg-${entity.color}-50 text-${entity.color}-700 border border-${entity.color}-200`
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{entity.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Actions Card */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              {React.createElement(currentEntity.icon, { size: 24 })}
              {currentEntity.label}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Import */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-500 hover:bg-primary-50/50 transition-all">
                <Upload size={40} className="mx-auto text-gray-400 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Importer des données</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Importez un fichier CSV avec vos données
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 cursor-pointer transition-colors">
                  <Upload size={18} />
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
              <div className="border border-gray-200 rounded-xl p-6 text-center">
                <Download size={40} className="mx-auto text-gray-400 mb-3" />
                <h3 className="font-semibold text-gray-900 mb-2">Exporter les données</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Exportez les données actuelles en CSV
                </p>
                <button
                  onClick={exportData}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Download size={18} />
                  Exporter
                </button>
              </div>
            </div>

            {/* Template Download */}
            <div className="mt-4 text-center">
              <button
                onClick={downloadTemplate}
                className="text-sm text-primary-600 hover:text-primary-700 font-medium inline-flex items-center gap-2"
              >
                <FileText size={16} />
                Télécharger le template CSV
              </button>
            </div>
          </div>

          {/* Import Result */}
          {importing && (
            <div className="bg-white rounded-xl shadow-sm p-6 flex items-center justify-center gap-3">
              <Loader className="animate-spin text-primary-600" size={24} />
              <span className="text-gray-700">Import en cours...</span>
            </div>
          )}

          {result && (
            <div className={`rounded-xl shadow-sm p-6 ${
              result.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-start gap-3">
                {result.success ? (
                  <CheckCircle className="text-green-600 flex-shrink-0" size={24} />
                ) : (
                  <AlertCircle className="text-red-600 flex-shrink-0" size={24} />
                )}
                <div className="flex-1">
                  <h3 className={`font-semibold mb-2 ${
                    result.success ? 'text-green-900' : 'text-red-900'
                  }`}>
                    {result.message}
                  </h3>

                  {result.errors && result.errors.length > 0 && (
                    <div className="mt-3">
                      <p className="text-sm font-medium text-red-900 mb-2">
                        Erreurs détectées :
                      </p>
                      <ul className="text-sm text-red-700 space-y-1 max-h-40 overflow-y-auto">
                        {result.errors.map((error, i) => (
                          <li key={i}>• {error}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.imported > 0 && (
                    <p className="text-sm mt-2 text-gray-700">
                      {result.imported} enregistrement(s) importé(s)
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setResult(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={20} />
                </button>
              </div>
            </div>
          )}

          {/* Field Reference */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Colonnes requises pour {currentEntity.label}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {currentEntity.fields.map(field => (
                <div key={field.key} className="flex items-start gap-2">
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

  const headers = lines[0].split(',').map(h => h.trim());
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim());
    if (values.length !== headers.length) continue;

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });
    rows.push(row);
  }

  return { headers, rows };
}

function parseStudents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  // Check required fields
  const required = ['studentId', 'firstName', 'lastName', 'email', 'promotionId', 'enrollmentDate', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    // Validate required fields
    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
      errors.push(`Ligne ${lineNum}: Email invalide`);
      return;
    }

    // Validate status
    if (!['active', 'suspended', 'graduated'].includes(row.status)) {
      errors.push(`Ligne ${lineNum}: Statut invalide (doit être active, suspended ou graduated)`);
      return;
    }

    // Create student object
    const student = {
      id: row.studentId,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      phone: row.phone || '',
      dateOfBirth: row.dateOfBirth || '',
      gender: row.gender || '',
      promotionId: row.promotionId,
      enrollmentDate: row.enrollmentDate,
      status: row.status,
      address: row.address || '',
      city: row.city || '',
      country: row.country || '',
      avatar: `https://ui-avatars.com/api/?name=${row.firstName}+${row.lastName}&background=random`,
      photo: null,
    };

    imported.push(student);
  });

  // Add to store if no errors
  if (errors.length === 0) {
    store.students.push(...imported);
  }

  return { imported, errors };
}

function parsePromotions(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['id', 'name', 'year', 'program', 'startDate', 'endDate', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    if (!['upcoming', 'active', 'completed'].includes(row.status)) {
      errors.push(`Ligne ${lineNum}: Statut invalide`);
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

  return { imported, errors };
}

function parseGrades(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['studentId', 'moduleId', 'type', 'name', 'grade', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    const grade = parseFloat(row.grade);
    if (isNaN(grade) || grade < 0 || grade > 20) {
      errors.push(`Ligne ${lineNum}: Note invalide (doit être entre 0 et 20)`);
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

  return { imported, errors };
}

function parseAttendance(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['studentId', 'date', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    if (!['present', 'absent', 'late', 'excused'].includes(row.status)) {
      errors.push(`Ligne ${lineNum}: Statut invalide`);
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

  return { imported, errors };
}

function parsePayments(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['studentId', 'amount', 'type', 'method', 'status', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    const amount = parseFloat(row.amount);
    if (isNaN(amount) || amount <= 0) {
      errors.push(`Ligne ${lineNum}: Montant invalide`);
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

  return { imported, errors };
}

function parseTeachers(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['id', 'firstName', 'lastName', 'email', 'type', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) {
      errors.push(`Ligne ${lineNum}: Email invalide`);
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

  return { imported, errors };
}

function parseEvents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];

  const required = ['title', 'type', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);
  }

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;

    for (const field of required) {
      if (!row[field]) {
        errors.push(`Ligne ${lineNum}: ${field} requis`);
        return;
      }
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

  return { imported, errors };
}
