import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';

// Export students to Excel (enriched with all fields)
export const exportStudentsToExcel = (students) => {
  const data = students.map(s => ({
    'Matricule': s.matricule || '',
    'Prénom': s.firstName || '',
    'Nom': s.lastName || '',
    "Prénom d'usage": s.preferredName || '',
    'Email': s.email || '',
    'Téléphone': s.phone || '',
    'Genre': s.gender || '',
    'Date de naissance': s.birthDate ? new Date(s.birthDate).toLocaleDateString('fr-FR') : '',
    'Lieu de naissance': s.birthPlace || '',
    'Nationalité': s.nationality || '',
    'Adresse': s.address || '',
    'Ville': s.city || '',
    'Pays': s.country || '',
    'Promotion': s.promoName || '',
    'Section': s.section || '',
    'Statut': s.status || '',
    'GPA': s.gpa ?? '',
    'Crédits': s.credits != null ? `${s.credits}/${s.totalCredits || 180}` : '',
    'Présence': s.attendanceRate != null ? `${s.attendanceRate}%` : '',
    'Scolarité': s.tuitionStatus || '',
    // Bac
    'Type de Bac': s.bac?.type || '',
    'Série Bac': s.bac?.series || '',
    'Spécialité Bac': s.bac?.specialty || '',
    'Numéro de table': s.bac?.number || '',
    'Année du Bac': s.bac?.year || '',
    'Nationalité du Bac': s.bac?.nationality || '',
    'Lycée': s.bac?.highSchool?.name || '',
    'Ville du lycée': s.bac?.highSchool?.city || '',
    'Pays du lycée': s.bac?.highSchool?.country || '',
    // Higher Education
    'Études supérieures': s.higherEducation?.hasStudies ? 'Oui' : (s.higherEducation?.hasStudies === false ? 'Non' : ''),
    'Formation': s.higherEducation?.program || '',
    'Diplôme': s.higherEducation?.diploma || '',
    'Université': s.higherEducation?.university?.name || '',
    'Ville université': s.higherEducation?.university?.city || '',
    'Pays université': s.higherEducation?.university?.country || '',
    // Health & Preferences
    'Allergies': s.allergies || '',
    'Préférence sportive': s.sportsPreference || '',
    // Financial Guardian
    'Réf. financier (nom)': s.financialGuardian?.name || [s.financialGuardian?.lastName, s.financialGuardian?.firstName].filter(Boolean).join(' ') || '',
    'Réf. financier (relation)': s.financialGuardian?.relation || '',
    'Réf. financier (emploi)': s.financialGuardian?.job || '',
    'Réf. financier (tél)': s.financialGuardian?.phone || '',
    'Réf. financier (email)': s.financialGuardian?.email || '',
    // Legal Guardian
    'Réf. pédagogique (nom)': s.legalGuardian?.name || [s.legalGuardian?.lastName, s.legalGuardian?.firstName].filter(Boolean).join(' ') || '',
    'Réf. pédagogique (relation)': s.legalGuardian?.relation || '',
    'Réf. pédagogique (emploi)': s.legalGuardian?.job || '',
    'Réf. pédagogique (tél)': s.legalGuardian?.phone || '',
    'Réf. pédagogique (email)': s.legalGuardian?.email || '',
    // Fillout
    'Fillout ID': s.fillout?.submissionId || '',
  }));

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Étudiants');

  XLSX.writeFile(wb, `etudiants_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Export payments to Excel
export const exportPaymentsToExcel = (payments, students) => {
  const data = payments.map(p => {
    const student = students.find(s => s.id === p.studentId);
    return {
      'Date': p.date,
      'Étudiant': student ? `${student.firstName} ${student.lastName}` : 'N/A',
      'Matricule': student?.matricule || 'N/A',
      'Montant': p.amount,
      'Méthode': p.method,
      'Référence': p.reference,
      'Notes': p.notes || '',
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Paiements');

  XLSX.writeFile(wb, `paiements_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Export grades to Excel
export const exportGradesToExcel = (grades, students, modules) => {
  const data = grades.map(g => {
    const student = students.find(s => s.id === g.studentId);
    const module = modules.find(m => m.id === g.moduleId);
    return {
      'Étudiant': student ? `${student.firstName} ${student.lastName}` : 'N/A',
      'Matricule': student?.matricule || 'N/A',
      'Module': module?.name || g.moduleName || 'N/A',
      'Type': g.type,
      'Note': g.grade,
      'Date': g.date,
      'Commentaire': g.comment || '',
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Notes');

  XLSX.writeFile(wb, `notes_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Generate student transcript PDF
export const generateStudentTranscript = (student, grades, modules) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('EPITECH ABIDJAN', 105, 20, { align: 'center' });

  doc.setFontSize(16);
  doc.text('Relevé de Notes', 105, 30, { align: 'center' });

  // Student info
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(`Étudiant: ${student.firstName} ${student.lastName}`, 20, 50);
  doc.text(`Matricule: ${student.matricule}`, 20, 58);
  doc.text(`Promotion: ${student.promoName}`, 20, 66);
  doc.text(`Email: ${student.email}`, 20, 74);

  // Stats
  doc.text(`GPA: ${student.gpa.toFixed(2)}`, 140, 50);
  doc.text(`Crédits: ${student.credits}/${student.totalCredits}`, 140, 58);
  doc.text(`Présence: ${student.attendanceRate}%`, 140, 66);

  // Grades table
  let y = 90;
  doc.setFont(undefined, 'bold');
  doc.text('Module', 20, y);
  doc.text('Type', 90, y);
  doc.text('Note', 130, y);
  doc.text('Date', 160, y);

  doc.setLineWidth(0.5);
  doc.line(20, y + 2, 190, y + 2);

  y += 10;
  doc.setFont(undefined, 'normal');

  const studentGrades = grades.filter(g => g.studentId === student.id);
  studentGrades.forEach(grade => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    const module = modules.find(m => m.id === grade.moduleId);
    doc.text(module?.name || grade.moduleName || 'N/A', 20, y);
    doc.text(grade.type || 'Examen', 90, y);
    doc.text(grade.grade.toString(), 130, y);
    doc.text(grade.date || '', 160, y);
    y += 8;
  });

  // Footer
  doc.setFontSize(10);
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 105, 285, { align: 'center' });

  doc.save(`releve_${student.matricule}_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Generate financial receipt PDF
export const generatePaymentReceipt = (payment, student) => {
  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('EPITECH ABIDJAN', 105, 20, { align: 'center' });

  doc.setFontSize(16);
  doc.text('Reçu de Paiement', 105, 30, { align: 'center' });

  // Receipt number
  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(`N° ${payment.id}`, 20, 50);
  doc.text(`Date: ${payment.date || new Date().toLocaleDateString('fr-FR')}`, 20, 58);

  // Student info
  doc.setFont(undefined, 'bold');
  doc.text('Reçu de:', 20, 75);
  doc.setFont(undefined, 'normal');
  doc.text(`${student.firstName} ${student.lastName}`, 20, 83);
  doc.text(`Matricule: ${student.matricule}`, 20, 91);
  doc.text(`Email: ${student.email}`, 20, 99);

  // Payment details
  doc.setFont(undefined, 'bold');
  doc.text('Détails du paiement:', 20, 115);
  doc.setFont(undefined, 'normal');

  const formatCurrency = (amount) => new Intl.NumberFormat('fr-FR').format(amount) + ' FCFA';

  doc.text(`Montant: ${formatCurrency(payment.amount)}`, 20, 123);
  doc.text(`Méthode: ${payment.method}`, 20, 131);
  doc.text(`Référence: ${payment.reference}`, 20, 139);
  if (payment.notes) {
    doc.text(`Notes: ${payment.notes}`, 20, 147);
  }

  // Summary box
  doc.setFillColor(240, 240, 240);
  doc.rect(20, 160, 170, 30, 'F');
  doc.setFont(undefined, 'bold');
  doc.setFontSize(14);
  doc.text('MONTANT TOTAL:', 25, 175);
  doc.text(formatCurrency(payment.amount), 160, 175, { align: 'right' });

  // Footer
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text('Merci pour votre paiement', 105, 210, { align: 'center' });
  doc.text(`Document généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}`, 105, 285, { align: 'center' });

  doc.save(`recu_${payment.id}_${new Date().toISOString().split('T')[0]}.pdf`);
};

// Generate attendance report
export const generateAttendanceReport = (students, attendance) => {
  const doc = new jsPDF();

  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.text('Rapport d\'Assiduité', 105, 20, { align: 'center' });

  doc.setFontSize(12);
  doc.setFont(undefined, 'normal');
  doc.text(`Période: ${new Date().toLocaleDateString('fr-FR')}`, 105, 30, { align: 'center' });

  let y = 50;
  doc.setFont(undefined, 'bold');
  doc.text('Étudiant', 20, y);
  doc.text('Taux', 120, y);
  doc.text('Statut', 160, y);

  doc.line(20, y + 2, 190, y + 2);

  y += 10;
  doc.setFont(undefined, 'normal');

  students.forEach(student => {
    if (y > 270) {
      doc.addPage();
      y = 20;
    }

    doc.text(`${student.firstName} ${student.lastName}`, 20, y);
    doc.text(`${student.attendanceRate}%`, 120, y);

    const status = student.attendanceRate >= 90 ? 'Excellent' :
                   student.attendanceRate >= 75 ? 'Bon' :
                   student.attendanceRate >= 60 ? 'Moyen' : 'Faible';
    doc.text(status, 160, y);
    y += 8;
  });

  doc.save(`rapport_assiduite_${new Date().toISOString().split('T')[0]}.pdf`);
};

/**
 * Generic config-driven Excel export
 * Reads exportConfig.fields from dataset config to map data → Excel columns.
 *
 * @param {Array} data - Array of data objects to export
 * @param {object} exportConfig - { fields: [{ key, label, format? }], filename, sheetName? }
 */
export const exportDataToExcel = (data, exportConfig) => {
  if (!data?.length || !exportConfig?.fields) return;

  const rows = data.map(item => {
    const row = {};
    for (const field of exportConfig.fields) {
      // Support nested keys like 'bac.type'
      const value = field.key.split('.').reduce((obj, k) => obj?.[k], item);
      if (field.format === 'date' && value) {
        row[field.label] = new Date(value).toLocaleDateString('fr-FR');
      } else if (field.format === 'boolean') {
        row[field.label] = value ? 'Oui' : 'Non';
      } else {
        row[field.label] = value ?? '';
      }
    }
    return row;
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, exportConfig.sheetName || 'Export');

  const filename = exportConfig.filename || 'export';
  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
};
