import { jsPDF } from 'jspdf';
import ExcelJS from 'exceljs';

const downloadBuffer = async (wb, filename) => {
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

// Export students to Excel (enriched with all fields)
export const exportStudentsToExcel = async (students) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Étudiants');

  const headers = [
    'Matricule', 'Prénom', 'Nom', "Prénom d'usage", 'Email', 'Téléphone', 'Genre',
    'Date de naissance', 'Lieu de naissance', 'Nationalité', 'Adresse', 'Ville', 'Pays',
    'Promotion', 'Section', 'Statut', 'GPA', 'Crédits', 'Présence', 'Scolarité',
    'Type de Bac', 'Série Bac', 'Spécialité Bac', 'Numéro de table', 'Année du Bac',
    'Nationalité du Bac', 'Lycée', 'Ville du lycée', 'Pays du lycée',
    'Études supérieures', 'Formation', 'Diplôme', 'Université', 'Ville université', 'Pays université',
    'Allergies', 'Préférence sportive',
    'Réf. financier (nom)', 'Réf. financier (relation)', 'Réf. financier (emploi)', 'Réf. financier (tél)', 'Réf. financier (email)',
    'Réf. pédagogique (nom)', 'Réf. pédagogique (relation)', 'Réf. pédagogique (emploi)', 'Réf. pédagogique (tél)', 'Réf. pédagogique (email)',
    'Fillout ID',
  ];
  ws.addRow(headers);

  students.forEach(s => {
    ws.addRow([
      s.matricule || '', s.firstName || '', s.lastName || '', s.preferredName || '',
      s.email || '', s.phone || '', s.gender || '',
      s.birthDate ? new Date(s.birthDate).toLocaleDateString('fr-FR') : '',
      s.birthPlace || '', s.nationality || '', s.address || '', s.city || '', s.country || '',
      s.promoName || '', s.section || '', s.status || '',
      s.gpa ?? '', s.credits != null ? `${s.credits}/${s.totalCredits || 180}` : '',
      s.attendanceRate != null ? `${s.attendanceRate}%` : '', s.tuitionStatus || '',
      s.bac?.type || '', s.bac?.series || '', s.bac?.specialty || '', s.bac?.number || '',
      s.bac?.year || '', s.bac?.nationality || '', s.bac?.highSchool?.name || '',
      s.bac?.highSchool?.city || '', s.bac?.highSchool?.country || '',
      s.higherEducation?.hasStudies ? 'Oui' : (s.higherEducation?.hasStudies === false ? 'Non' : ''),
      s.higherEducation?.program || '', s.higherEducation?.diploma || '',
      s.higherEducation?.university?.name || '', s.higherEducation?.university?.city || '',
      s.higherEducation?.university?.country || '',
      s.allergies || '', s.sportsPreference || '',
      s.financialGuardian?.name || [s.financialGuardian?.lastName, s.financialGuardian?.firstName].filter(Boolean).join(' ') || '',
      s.financialGuardian?.relation || '', s.financialGuardian?.job || '',
      s.financialGuardian?.phone || '', s.financialGuardian?.email || '',
      s.legalGuardian?.name || [s.legalGuardian?.lastName, s.legalGuardian?.firstName].filter(Boolean).join(' ') || '',
      s.legalGuardian?.relation || '', s.legalGuardian?.job || '',
      s.legalGuardian?.phone || '', s.legalGuardian?.email || '',
      s.fillout?.submissionId || '',
    ]);
  });

  await downloadBuffer(wb, `etudiants_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Export payments to Excel
export const exportPaymentsToExcel = async (payments, students) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Paiements');

  ws.addRow(['Date', 'Étudiant', 'Matricule', 'Montant', 'Méthode', 'Référence', 'Notes']);
  payments.forEach(p => {
    const student = students.find(s => s.id === p.studentId);
    ws.addRow([
      p.date,
      student ? `${student.firstName} ${student.lastName}` : 'N/A',
      student?.matricule || 'N/A',
      p.amount,
      p.method,
      p.reference,
      p.notes || '',
    ]);
  });

  await downloadBuffer(wb, `paiements_${new Date().toISOString().split('T')[0]}.xlsx`);
};

// Export grades to Excel
export const exportGradesToExcel = async (grades, students, modules) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Notes');

  ws.addRow(['Étudiant', 'Matricule', 'Module', 'Type', 'Note', 'Date', 'Commentaire']);
  grades.forEach(g => {
    const student = students.find(s => s.id === g.studentId);
    const module = modules.find(m => m.id === g.moduleId);
    ws.addRow([
      student ? `${student.firstName} ${student.lastName}` : 'N/A',
      student?.matricule || 'N/A',
      module?.name || g.moduleName || 'N/A',
      g.type,
      g.grade,
      g.date,
      g.comment || '',
    ]);
  });

  await downloadBuffer(wb, `notes_${new Date().toISOString().split('T')[0]}.xlsx`);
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

/**
 * Generate a module grade transcript PDF for all graded students in a module.
 * Shows: module info, grading scale breakdown, per-student grades, stats summary.
 */
export const generateModuleTranscriptPDF = (module, students, moduleGrades, { calculateFinalGrade } = {}) => {
  const doc = new jsPDF();
  const getId = (obj) => obj._id || obj.id;
  const today = new Date().toLocaleDateString('fr-FR');

  // Header
  doc.setFontSize(18);
  doc.setFont(undefined, 'bold');
  doc.text('EPITECH ABIDJAN', 105, 18, { align: 'center' });

  doc.setFontSize(14);
  doc.text('Relevé de Notes — Module', 105, 28, { align: 'center' });

  // Module info
  doc.setFontSize(11);
  doc.setFont(undefined, 'normal');
  doc.text(`Module: ${module.name}`, 20, 42);
  doc.text(`Code: ${module.code}`, 20, 49);
  doc.text(`Crédits ECTS: ${module.credits || 0}`, 20, 56);
  doc.text(`Date: ${today}`, 140, 42);

  // Grading scale
  const hasGradingScale = module.gradingScale && module.gradingScale.length > 0;
  let y = 68;

  if (hasGradingScale) {
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('Barème:', 20, y);
    doc.setFont(undefined, 'normal');
    const scaleText = module.gradingScale.map(item => `${item.name} (${item.weight}%)`).join(' | ');
    doc.text(scaleText, 50, y);
    y += 10;
  }

  // Table header
  doc.setLineWidth(0.3);
  doc.line(20, y, 190, y);
  y += 6;

  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text('#', 20, y);
  doc.text('Étudiant', 28, y);
  doc.text('Matricule', 85, y);

  if (hasGradingScale) {
    const colWidth = Math.min(18, 60 / module.gradingScale.length);
    module.gradingScale.forEach((item, i) => {
      const label = item.name.length > 6 ? item.name.substring(0, 6) + '.' : item.name;
      doc.text(label, 120 + i * colWidth, y, { align: 'center' });
    });
  }
  doc.text('Note', 172, y, { align: 'center' });
  doc.text('Lettre', 187, y, { align: 'center' });

  doc.line(20, y + 2, 190, y + 2);
  y += 8;

  // Student rows
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);

  let count = 0;
  let totalGrade = 0;
  let passedCount = 0;

  const gradedStudents = students
    .map(student => {
      const sid = getId(student);
      const existingGrade = moduleGrades.find(g => g.studentId === sid);
      const finalGrade = calculateFinalGrade
        ? calculateFinalGrade(sid)
        : existingGrade?.grade;

      if (finalGrade == null && !existingGrade) return null;

      return {
        student,
        grade: existingGrade,
        finalGrade: finalGrade != null ? parseFloat(finalGrade) : existingGrade?.grade,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (b.finalGrade || 0) - (a.finalGrade || 0));

  gradedStudents.forEach((entry, idx) => {
    if (y > 275) {
      doc.addPage();
      y = 20;
    }

    const { student, grade, finalGrade } = entry;
    const numGrade = finalGrade != null ? finalGrade : 0;

    count++;
    totalGrade += numGrade;
    if (numGrade >= 10) passedCount++;

    const letterGrade = numGrade >= 16 ? 'A' : numGrade >= 14 ? 'B' : numGrade >= 12 ? 'C' : numGrade >= 10 ? 'D' : 'F';

    doc.text(String(idx + 1), 20, y);
    doc.text(`${student.firstName} ${student.lastName}`, 28, y);
    doc.text(student.matricule || '', 85, y);

    if (hasGradingScale && grade?.breakdown) {
      const colWidth = Math.min(18, 60 / module.gradingScale.length);
      module.gradingScale.forEach((item, i) => {
        const val = grade.breakdown[item.name];
        doc.text(val != null ? String(val) : '-', 120 + i * colWidth, y, { align: 'center' });
      });
    }

    doc.text(numGrade.toFixed(1), 172, y, { align: 'center' });
    doc.text(letterGrade, 187, y, { align: 'center' });
    y += 7;
  });

  // Stats summary
  y += 6;
  if (y > 260) { doc.addPage(); y = 20; }

  doc.setLineWidth(0.3);
  doc.line(20, y, 190, y);
  y += 8;

  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text('Résumé', 20, y);
  y += 7;

  doc.setFont(undefined, 'normal');
  const avg = count > 0 ? (totalGrade / count).toFixed(2) : '-';
  const passRate = count > 0 ? Math.round((passedCount / count) * 100) : 0;

  doc.text(`Étudiants notés: ${count}`, 20, y);
  doc.text(`Moyenne: ${avg}/20`, 80, y);
  doc.text(`Taux de réussite: ${passRate}% (${passedCount}/${count})`, 130, y);

  // Footer
  doc.setFontSize(8);
  doc.text(`Document généré le ${today} — Epitech Abidjan`, 105, 290, { align: 'center' });

  const safeCode = (module.code || 'module').replace(/[^a-zA-Z0-9-_]/g, '_');
  doc.save(`releve_module_${safeCode}_${new Date().toISOString().split('T')[0]}.pdf`);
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
export const exportDataToExcel = async (data, exportConfig) => {
  if (!data?.length || !exportConfig?.fields) return;

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(exportConfig.sheetName || 'Export');

  ws.addRow(exportConfig.fields.map(f => f.label));

  data.forEach(item => {
    const row = exportConfig.fields.map(field => {
      const value = field.key.split('.').reduce((obj, k) => obj?.[k], item);
      if (field.format === 'date' && value) return new Date(value).toLocaleDateString('fr-FR');
      if (field.format === 'boolean') return value ? 'Oui' : 'Non';
      return value ?? '';
    });
    ws.addRow(row);
  });

  const filename = exportConfig.filename || 'export';
  await downloadBuffer(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
};

/**
 * Generate a Procès-Verbal PDF for a Conseil de Classe
 * Matches the official "PV Conseil de classe" Word template structure.
 *
 * @param {object} council - ClassCouncil object from the API
 */
export const generateClassCouncilPV = (council) => {
  const doc = new jsPDF();
  const pageW = 210;
  const margin = 20;
  const contentW = pageW - margin * 2;
  let y = 20;

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '-';

  // ── Helper: check page break
  const checkBreak = (needed = 10) => {
    if (y + needed > 275) { doc.addPage(); y = 20; }
  };

  // ── Helper: section heading
  const sectionHeading = (title) => {
    checkBreak(14);
    doc.setFont(undefined, 'bold');
    doc.setFontSize(11);
    doc.setTextColor(30, 90, 70); // dark green
    doc.text(title, margin, y);
    doc.setTextColor(0, 0, 0);
    doc.setLineWidth(0.3);
    doc.line(margin, y + 2, margin + contentW, y + 2);
    y += 10;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(10);
  };

  // ── Helper: label + value row
  const labelValue = (label, value) => {
    checkBreak(7);
    doc.setFont(undefined, 'bold');
    doc.text(`${label} :`, margin, y);
    doc.setFont(undefined, 'normal');
    const textX = margin + doc.getTextWidth(`${label} :`) + 2;
    doc.text(String(value || '-'), textX, y);
    y += 7;
  };

  // ── Helper: bullet item
  const bullet = (text) => {
    checkBreak(7);
    const lines = doc.splitTextToSize(`• ${text}`, contentW - 4);
    doc.text(lines, margin + 4, y);
    y += lines.length * 6;
  };

  // ── Helper: student decision row
  const studentRow = (sc) => {
    checkBreak(7);
    const name = sc.name || sc.studentName || 'Étudiant';
    const detail = sc.decisionDetails ? ` : ${sc.decisionDetails}` : '';
    const lines = doc.splitTextToSize(`${name}${detail}`, contentW - 4);
    doc.text(lines, margin + 4, y);
    y += lines.length * 6;
  };

  // ════════════════════════════════════════════════════
  // TITLE
  // ════════════════════════════════════════════════════
  doc.setFont(undefined, 'bold');
  doc.setFontSize(16);
  doc.text('Procès-Verbal du Conseil de Classe', pageW / 2, y, { align: 'center' });
  y += 10;

  doc.setFont(undefined, 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text(council.sessionCode || '', pageW / 2, y, { align: 'center' });
  doc.setTextColor(0, 0, 0);
  y += 14;

  // ── Header metadata
  doc.setFontSize(10);
  const headerItems = [
    ['Promotion', council.promotionName],
    ['Semestre', council.semester ? `Semestre ${council.semester}` : '-'],
    ['Date du Conseil', fmtDate(council.scheduledDate)],
    ['Heure de début', council.startTime],
    ['Heure de fin', council.endTime],
    ['Lieu', council.location],
  ];

  const colW = contentW / 2;
  headerItems.forEach(([label, value], i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    if (col === 0) checkBreak(7);
    const x = margin + col * colW;
    doc.setFont(undefined, 'bold');
    doc.text(`${label} :`, x, y);
    doc.setFont(undefined, 'normal');
    doc.text(String(value || '-'), x + doc.getTextWidth(`${label} :`) + 2, y);
    if (col === 1) y += 7;
  });
  // close last odd row if needed
  if (headerItems.length % 2 !== 0) y += 7;
  y += 4;

  // ════════════════════════════════════════════════════
  // 1. COMPOSITION DU CONSEIL
  // ════════════════════════════════════════════════════
  sectionHeading('1. Composition du Conseil de Classe');

  const attendees = council.attendees || [];
  const president = attendees.find(a => a.role === 'president') || council.president;
  const teachers = attendees.filter(a => a.role === 'teacher');
  const delegates = attendees.filter(a => a.role === 'student_delegate');

  labelValue('Président', president?.name || president || '-');

  if (teachers.length > 0) {
    checkBreak(7);
    doc.setFont(undefined, 'bold');
    doc.text('Personnel enseignant :', margin, y);
    y += 7;
    doc.setFont(undefined, 'normal');
    teachers.forEach(t => bullet(t.name));
  }

  if (delegates.length > 0) {
    checkBreak(7);
    doc.setFont(undefined, 'bold');
    doc.text('Délégués étudiants présents :', margin, y);
    y += 7;
    doc.setFont(undefined, 'normal');
    delegates.forEach(d => bullet(d.name));
  }

  y += 4;

  // ════════════════════════════════════════════════════
  // 2. CRITÈRES DE VALIDATION
  // ════════════════════════════════════════════════════
  const criteria = council.validationCriteria || [];
  if (criteria.length > 0) {
    sectionHeading('2. Rappel des critères de validation');
    criteria.forEach(c => {
      bullet(`${c.label}${c.value ? ` : ${c.value}` : ''}`);
    });
    y += 2;
    doc.setFont(undefined, 'bold');
    doc.text('Décisions possibles :', margin, y);
    doc.setFont(undefined, 'normal');
    y += 6;
    bullet('Passage en année supérieure');
    bullet('Rattrapage');
    bullet('Redoublement');
    bullet('Exclusion');
    bullet('Autre (préciser)');
    y += 4;
  }

  // ════════════════════════════════════════════════════
  // 3. DÉROULEMENT DU CONSEIL
  // ════════════════════════════════════════════════════
  const studentCases = council.studentCases || [];
  const byDecision = (key) => studentCases.filter(sc => sc.decision === key);

  sectionHeading('3. Déroulement du Conseil');

  // 3.1 Félicitations
  const honors = byDecision('honors');
  if (honors.length > 0) {
    checkBreak(10);
    doc.setFont(undefined, 'bold');
    doc.text('3.1. Félicitations', margin + 2, y);
    y += 7;
    doc.setFont(undefined, 'normal');
    honors.forEach(sc => {
      checkBreak(7);
      const lines = doc.splitTextToSize(`${sc.name || 'Étudiant'}${sc.decisionDetails ? ` pour ${sc.decisionDetails}` : ''}`, contentW - 6);
      doc.text(lines, margin + 6, y);
      y += lines.length * 6;
    });
    y += 2;
  }

  // 3.2 Cas particuliers
  const rattrapage = byDecision('conditional_pass');
  const redoublement = byDecision('repeat');
  const exclusion = byDecision('exclusion');
  const autres = byDecision('warning_academic');

  if (rattrapage.length + redoublement.length + exclusion.length + autres.length > 0) {
    checkBreak(10);
    doc.setFont(undefined, 'bold');
    doc.text('3.2. Étude des cas particuliers', margin + 2, y);
    y += 7;
    doc.setFont(undefined, 'normal');

    if (rattrapage.length > 0) {
      checkBreak(7);
      doc.setFont(undefined, 'italic');
      doc.text('Rattrapage :', margin + 4, y);
      doc.setFont(undefined, 'normal');
      y += 6;
      rattrapage.forEach(studentRow);
    }

    if (redoublement.length + exclusion.length > 0) {
      checkBreak(7);
      doc.setFont(undefined, 'italic');
      doc.text('Redoublement / Exclusion :', margin + 4, y);
      doc.setFont(undefined, 'normal');
      y += 6;
      [...redoublement, ...exclusion].forEach(sc => {
        const label = sc.decision === 'exclusion' ? 'Exclusion' : 'Redoublement';
        checkBreak(7);
        const lines = doc.splitTextToSize(`${sc.name || 'Étudiant'} : ${label}${sc.decisionDetails ? ` — ${sc.decisionDetails}` : ''}`, contentW - 6);
        doc.text(lines, margin + 6, y);
        y += lines.length * 6;
      });
    }

    if (autres.length > 0) {
      checkBreak(7);
      doc.setFont(undefined, 'italic');
      doc.text('Autres mesures :', margin + 4, y);
      doc.setFont(undefined, 'normal');
      y += 6;
      autres.forEach(studentRow);
    }
  }
  y += 4;

  // ════════════════════════════════════════════════════
  // 4. BILAN DE L'ANNÉE
  // ════════════════════════════════════════════════════
  const yearReview = council.minutes?.yearReview || [];
  const generalObs = council.minutes?.generalObservations;

  if (generalObs || yearReview.length > 0) {
    sectionHeading("4. Bilan de l'année");

    if (generalObs) {
      checkBreak(7);
      const lines = doc.splitTextToSize(generalObs, contentW);
      doc.text(lines, margin, y);
      y += lines.length * 6 + 3;
    }

    if (yearReview.length > 0) {
      doc.setFont(undefined, 'bold');
      doc.text('Commentaires des membres du conseil :', margin, y);
      y += 7;
      doc.setFont(undefined, 'normal');
      yearReview.filter(e => e.role !== 'student_delegate').forEach(e => {
        checkBreak(10);
        doc.setFont(undefined, 'bold');
        doc.text(`${e.memberName}${e.role ? ` (${e.role})` : ''} :`, margin + 2, y);
        y += 6;
        doc.setFont(undefined, 'normal');
        const lines = doc.splitTextToSize(e.comment || '', contentW - 4);
        doc.text(lines, margin + 4, y);
        y += lines.length * 6;
      });

      const delegateComments = yearReview.filter(e => e.role === 'student_delegate');
      if (delegateComments.length > 0) {
        checkBreak(10);
        doc.setFont(undefined, 'bold');
        doc.text('Commentaires des délégués étudiants :', margin, y);
        y += 7;
        doc.setFont(undefined, 'normal');
        delegateComments.forEach(e => {
          checkBreak(10);
          doc.setFont(undefined, 'bold');
          doc.text(`${e.memberName} :`, margin + 2, y);
          y += 6;
          doc.setFont(undefined, 'normal');
          const lines = doc.splitTextToSize(e.comment || '', contentW - 4);
          doc.text(lines, margin + 4, y);
          y += lines.length * 6;
        });
      }
    }
    y += 4;
  }

  // ════════════════════════════════════════════════════
  // 5. QUESTIONS DIVERSES
  // ════════════════════════════════════════════════════
  const miscTopics = council.minutes?.miscTopics || [];
  if (miscTopics.length > 0) {
    sectionHeading('5. Questions diverses');
    miscTopics.forEach((topic, i) => {
      checkBreak(12);
      doc.setFont(undefined, 'bold');
      doc.text(`${topic.subject || `Sujet ${i + 1}`} :`, margin + 2, y);
      y += 6;
      if (topic.decision) {
        doc.setFont(undefined, 'normal');
        const lines = doc.splitTextToSize(topic.decision, contentW - 4);
        doc.text(lines, margin + 4, y);
        y += lines.length * 6;
      }
    });
    y += 4;
  }

  // ════════════════════════════════════════════════════
  // SIGNATURES
  // ════════════════════════════════════════════════════
  checkBreak(40);
  y += 6;
  doc.setFont(undefined, 'bold');
  doc.setFontSize(10);
  doc.text('Signature du Président', margin, y);
  y += 20;
  doc.line(margin, y, margin + 70, y);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9);
  doc.text(president?.name || president || '___________________', margin, y + 5);

  // Member signatures grid (up to 4 per row)
  const sigMembers = attendees.filter(a => a.role !== 'student_delegate');
  if (sigMembers.length > 0) {
    y += 20;
    checkBreak(30);
    doc.setFont(undefined, 'bold');
    doc.setFontSize(10);
    doc.text('Signature des Membres du Conseil', margin, y);
    y += 8;
    doc.setFont(undefined, 'normal');
    doc.setFontSize(9);
    const sigColW = contentW / 2;
    sigMembers.forEach((m, i) => {
      const col = i % 2;
      if (col === 0 && i > 0) y += 18;
      checkBreak(18);
      const x = margin + col * sigColW;
      doc.line(x, y + 10, x + sigColW - 10, y + 10);
      doc.text(m.name || '___________________', x, y + 16);
    });
  }

  // ── Save
  const dateStr = new Date().toISOString().split('T')[0];
  const promoSlug = (council.promotionName || 'promo').replace(/\s+/g, '-');
  doc.save(`PV_Conseil_${promoSlug}_S${council.semester || ''}_${dateStr}.pdf`);
};
