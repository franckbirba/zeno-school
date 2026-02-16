import {
  Users, GraduationCap, Calendar, DollarSign, BookOpen, UserPlus, ClipboardCheck,
} from 'lucide-react';
import apiService from '../../services/apiService';
import { getApiUrl } from '../../config/api';

/**
 * Entity definitions for the DataImport page.
 * Each entity describes the CSV format, fields, and parser to use.
 */
export const ENTITIES = {
  students: {
    icon: Users,
    label: 'Etudiants',
    color: 'blue',
    fields: [
      { key: 'Login', label: 'Login (ID Etudiant)', required: true },
      { key: 'Prenom', label: 'Prenom', required: true },
      { key: 'Nom', label: 'Nom', required: true },
      { key: 'Mail perso', label: 'Mail perso', required: true },
      { key: 'Tel Port', label: 'Tel Port', required: false },
      { key: 'Date de naissance', label: 'Date de naissance', required: false },
      { key: 'Programme', label: 'Programme (ex: Bachelor, Coding)', required: true },
      { key: "Ville d'etude", label: "Ville d'etude (ex: Cotonou, Abidjan)", required: true },
      { key: 'Premiere annee', label: 'Premiere annee (format: 2018/2019)', required: true },
      { key: 'Date de creation', label: 'Date de creation', required: false },
      { key: "Statut ADM Fin d'annee", label: "Statut ADM", required: false },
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
      { key: 'year', label: 'Annee', required: true },
      { key: 'program', label: 'Programme', required: true },
      { key: 'startDate', label: 'Date de debut (YYYY-MM-DD)', required: true },
      { key: 'endDate', label: 'Date de fin (YYYY-MM-DD)', required: true },
      { key: 'capacity', label: 'Capacite', required: false },
      { key: 'status', label: 'Statut (upcoming/active/completed)', required: true },
    ],
    parser: parsePromotions,
  },
  grades: {
    icon: BookOpen,
    label: 'Notes',
    color: 'green',
    description: 'Supporte les exports Epitech Tesseract! Les fichiers avec colonnes "login, grade, instance" seront importes automatiquement.',
    fields: [
      { key: 'studentId', label: 'ID Etudiant', required: true },
      { key: 'moduleId', label: 'ID Module', required: true },
      { key: 'type', label: 'Type (tp/project/exam/defense)', required: true },
      { key: 'name', label: 'Nom de l\'evaluation', required: true },
      { key: 'grade', label: 'Note (0-20)', required: true },
      { key: 'coefficient', label: 'Coefficient', required: false },
      { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
      { key: 'comment', label: 'Commentaire', required: false },
    ],
    parser: parseGrades,
  },
  attendance: {
    icon: Calendar,
    label: 'Assiduite',
    color: 'orange',
    fields: [
      { key: 'studentId', label: 'ID Etudiant', required: true },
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
      { key: 'studentId', label: 'ID Etudiant', required: true },
      { key: 'amount', label: 'Montant', required: true },
      { key: 'type', label: 'Type (tuition/registration/other)', required: true },
      { key: 'method', label: 'Methode (cash/transfer/check/card)', required: true },
      { key: 'status', label: 'Statut (pending/completed/failed)', required: true },
      { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
      { key: 'reference', label: 'Reference', required: false },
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
      { key: 'firstName', label: 'Prenom', required: true },
      { key: 'lastName', label: 'Nom', required: true },
      { key: 'email', label: 'Email', required: true },
      { key: 'phone', label: 'Telephone', required: false },
      { key: 'specialty', label: 'Specialite', required: false },
      { key: 'type', label: 'Type (full-time/part-time/guest)', required: true },
      { key: 'status', label: 'Statut (active/inactive)', required: true },
    ],
    parser: parseTeachers,
  },
  events: {
    icon: Calendar,
    label: 'Evenements',
    color: 'pink',
    fields: [
      { key: 'title', label: 'Titre', required: true },
      { key: 'type', label: 'Type', required: true },
      { key: 'date', label: 'Date (YYYY-MM-DD)', required: true },
      { key: 'startTime', label: 'Heure debut (HH:MM)', required: false },
      { key: 'endTime', label: 'Heure fin (HH:MM)', required: false },
      { key: 'location', label: 'Lieu', required: false },
      { key: 'description', label: 'Description', required: false },
      { key: 'capacity', label: 'Capacite', required: false },
    ],
    parser: parseEvents,
  },
  inscription: {
    icon: ClipboardCheck,
    label: 'Inscriptions (Fillout)',
    color: 'violet',
    description: 'Import depuis les formulaires Fillout d\'inscription. Cree ou met a jour les fiches etudiants avec donnees completes (bac, responsables, sante...).',
    fields: [
      { key: 'Email', label: 'Email personnel', required: true },
      { key: 'Nom', label: 'Nom de famille', required: true },
      { key: 'Prenoms', label: 'Prenoms', required: true },
      { key: 'Date de naissance', label: 'Date de naissance', required: false },
      { key: 'Bac + Etudes sup', label: 'Donnees educatives (10 colonnes)', required: false },
      { key: 'Responsables', label: 'Ref. financier + pedagogique (12 colonnes)', required: false },
      { key: 'Sante', label: 'Allergies, preference sportive', required: false },
      { key: 'Fillout metadata', label: 'Submission ID, URL, Network ID', required: false },
    ],
    parser: null, // Uses custom handleInscriptionImport
  },
};

// --- CSV Parsing Utilities ---

function parseCSV(text) {
  const lines = text.split('\n').filter(line => line.trim() && !line.startsWith('#'));
  if (lines.length < 2) {
    throw new Error('Le fichier CSV doit contenir au moins une ligne de donnees');
  }

  const firstLine = lines[0];
  const separator = firstLine.includes(';') ? ';' : ',';

  const headers = firstLine.split(separator).map(h => h.trim().replace(/^\uFEFF/, ''));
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

// --- Entity Parsers ---

async function parseStudents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = {
    studentId: 'Login',
    firstName: 'Prenom',
    lastName: 'Nom',
    email: 'Mail perso',
    phone: 'Tel Port',
    dateOfBirth: 'Date de naissance',
    programme: 'Programme',
    city: "Ville d'etude",
    academicYear: 'Annee',
    firstYear: 'Premiere annee',
    enrollmentDate: 'Date de creation',
    status: 'Statut ADM Fin d\'annee',
  };

  const optional = {
    gender: 'Civilite',
    nationality: 'Nationalite',
    birthCity: 'Ville de naissance',
    country: 'Pays',
    address: 'Adresse1',
    section: 'Section',
    scholarship: 'Boursier',
    scholarshipAmount: 'Montant bourse',
    scholarshipInstitution: 'Institution ayant attribue la bourse',
    dismissalReason: 'Raison de demission',
    dismissalDate: 'Date de demission',
    decisionCC: 'Decision CC',
    pedagogicalStatus: 'Statut peda',
    afterEpitech: 'Apres Epitech',
    occupation: "Type d'occupation",
    domain: 'Domaine expertise',
    sector: "Secteur d'activite",
    income: 'Revenu',
    contractType: 'Type de contrat',
    exitProfile: 'Profil_sortie',
  };

  const missing = Object.values(required).filter(col => !headers.includes(col));
  if (missing.length > 0) {
    throw new Error(`Colonnes manquantes : ${missing.join(', ')}. Colonnes trouvees: ${headers.join(', ')}`);
  }

  const promotionsToCreate = new Map();
  const studentsByMatricule = new Map();

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];

    const studentId = row[required.studentId];
    const firstName = row[required.firstName];
    const lastName = row[required.lastName];
    const email = row[required.email];
    const phone = row[required.phone];
    const dateOfBirth = row[required.dateOfBirth];
    const programme = row[required.programme];
    const city = row[required.city];
    const academicYear = row[required.academicYear];
    const firstYear = row[required.firstYear];
    const enrollmentDate = row[required.enrollmentDate];
    const statusRaw = row[required.status];

    const genderRaw = row[optional.gender] || '';
    const nationality = row[optional.nationality] || '';
    const birthCity = row[optional.birthCity] || '';
    const country = row[optional.country] || '';
    const address = row[optional.address] || '';
    const section = row[optional.section] || '';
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

    if (!studentId) rowErrors.push('Login manquant');
    if (!firstName) rowErrors.push('Prenom manquant');
    if (!lastName) rowErrors.push('Nom manquant');
    if (!email) rowErrors.push('Email manquant');
    if (!programme) rowErrors.push('Programme manquant');
    if (!city) rowErrors.push('Ville d\'etude manquante');
    if (!firstYear) rowErrors.push('Premiere annee manquante');

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      rowErrors.push('Email invalide');
    }

    let status = 'active';
    if (statusRaw) {
      const statusLower = statusRaw.toLowerCase();
      if (statusLower.includes('inscrit')) status = 'active';
      else if (statusLower.includes('diplome') || statusLower.includes('diplomé')) status = 'graduated';
      else if (statusLower.includes('mobilite') || statusLower.includes('mobilité')) status = 'inactive';
      else if (statusLower.includes('exclu')) status = 'dismissed';
      else if (statusLower.includes('abdandon') || statusLower.includes('abandon') || statusLower.includes('demission')) status = 'dismissed';
      else if (statusLower.includes('sortie') || statusLower.includes('sorti')) status = 'inactive';
      else if (statusLower.includes('suspendu')) status = 'suspended';
    }

    let startYear = null;
    let startMonth = null;
    if (firstYear) {
      const yearMatch = firstYear.match(/^(\d{4})/);
      if (yearMatch) {
        startYear = parseInt(yearMatch[1]);
      } else {
        rowErrors.push('Format de "Premiere annee" invalide (attendu: YYYY/YYYY)');
      }
    }

    const isCoding = programme && programme.toLowerCase().includes('coding');
    if (isCoding && enrollmentDate) {
      const dateMatch = enrollmentDate.match(/(?:\d{2}\/)?(\d{2})\/\d{4}|^\d{4}-(\d{2})-\d{2}$/);
      if (dateMatch) {
        startMonth = dateMatch[1] || dateMatch[2];
      }
    }

    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }

    const programClean = programme.toUpperCase().replace(/\s+/g, '_');
    const cityClean = city.toUpperCase().replace(/\s+/g, '_');
    const promotionId = isCoding && startMonth
      ? `${programClean}_${cityClean}_${startYear}_${startMonth}`
      : `${programClean}_${cityClean}_${startYear}`;

    if (!promotionsToCreate.has(promotionId)) {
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

    const displayName = isCoding && startMonth
      ? `${programme} ${city} ${startMonth}/${startYear}`
      : `${programme} ${city} ${startYear}`;

    let birthDateFormatted = null;
    if (dateOfBirth) {
      const dateMatch = dateOfBirth.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [_, day, month, year] = dateMatch;
        birthDateFormatted = `${year}-${month}-${day}`;
      }
    }

    let gender = '';
    if (genderRaw) {
      const genderLower = genderRaw.toLowerCase().trim();
      if (genderLower.includes('mme') || genderLower.includes('mlle') || genderLower === 'f') {
        gender = 'F';
      } else if ((genderLower === 'm' || genderLower === 'm.') && !genderLower.includes('mme') && !genderLower.includes('mlle')) {
        gender = 'M';
      }
    }

    const hasScholarship = scholarshipRaw && (scholarshipRaw.toLowerCase() === 'oui' || scholarshipRaw.toLowerCase() === 'yes');
    const scholarshipAmountNum = parseFloat(scholarshipAmount.replace(/\s/g, '').replace(',', '.')) || 0;

    let dismissalDateFormatted = null;
    if (dismissalDate) {
      const dateMatch = dismissalDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (dateMatch) {
        const [_, day, month, year] = dateMatch;
        dismissalDateFormatted = `${year}-${month}-${day}`;
      }
    }

    const income = parseFloat(incomeRaw.replace(/\s/g, '').replace(',', '.')) || 0;

    let yearLevel = 1;
    if (section) {
      const levelMatch = section.match(/(\d+)/);
      if (levelMatch) {
        yearLevel = parseInt(levelMatch[1], 10);
      }
    }

    if (!studentsByMatricule.has(studentId)) {
      studentsByMatricule.set(studentId, {
        baseInfo: {
          matricule: studentId,
          firstName, lastName, email,
          phone: (phone && phone.trim()) || 'N/A',
          birthDate: birthDateFormatted || null,
          birthCity, city, country, address, nationality, gender,
          promotionId, promoName: displayName, section, status,
          scholarship: { hasScholarship, amount: scholarshipAmountNum, institution: scholarshipInstitution },
          dismissal: { date: dismissalDateFormatted, reason: dismissalReason },
        },
        academicYears: [],
      });
    }

    const studentData = studentsByMatricule.get(studentId);
    studentData.academicYears.push({
      matricule: studentId,
      academicYear, yearLevel, promotionId,
      promotionName: displayName,
      section, program: programme, city, status,
      pedagogicalStatus, decision: decisionCC,
      afterEpitech: { situation: occupation, domain, sector, income, contractType, exitProfile },
    });

    imported.push({ matricule: studentId, year: academicYear });
  });

  if (errors.length === 0 && imported.length > 0) {
    try {
      // Step 1: Create promotions if they don't exist
      const existingPromotions = await apiService.getPromotions();
      const existingPromoCodes = new Set(existingPromotions.map(p => p.code || p.name));

      for (const [promoId, promoData] of promotionsToCreate) {
        if (!existingPromoCodes.has(promoId)) {
          try {
            const startDate = new Date(promoData.year, 8, 1);
            const endDate = new Date(promoData.year + 3, 5, 30);
            await apiService.createPromotion({
              code: promoData.code, name: promoData.name,
              year: promoData.year, program: promoData.program,
              startDate: startDate.toISOString().split('T')[0],
              endDate: endDate.toISOString().split('T')[0],
              status: 'active',
            });
          } catch (err) { /* promotion may already exist */ }
        }
      }

      // Step 2: Import students
      const importResults = [];
      const skipped = [];
      const createdStudents = new Map();

      for (const [matricule, studentRecord] of studentsByMatricule) {
        try {
          const sortedYears = [...studentRecord.academicYears].sort((a, b) => {
            const yearA = parseInt(a.academicYear.split('/')[0]);
            const yearB = parseInt(b.academicYear.split('/')[0]);
            return yearB - yearA;
          });

          const latestYear = sortedYears[0];
          const totalYears = sortedYears.length;
          const program = latestYear.program || '';

          let finalStatus = 'active';
          if (latestYear.status) finalStatus = latestYear.status;

          if (latestYear.decision) {
            const decisionLower = latestYear.decision.toLowerCase();
            if (decisionLower.includes('diplome') || decisionLower.includes('diplomé')) finalStatus = 'graduated';
            else if (decisionLower.includes('demission') || decisionLower.includes('abandon')) finalStatus = 'dismissed';
            else if (decisionLower.includes('suspendu')) finalStatus = 'suspended';
          }

          if (latestYear.pedagogicalStatus) {
            const pedagoLower = latestYear.pedagogicalStatus.toLowerCase();
            if (pedagoLower.includes('diplome') || pedagoLower.includes('diplomé')) finalStatus = 'graduated';
            else if (pedagoLower.includes('demission')) finalStatus = 'dismissed';
            else if (pedagoLower.includes('suspendu')) finalStatus = 'suspended';
          }

          const programLower = program.toLowerCase();
          let expectedYears = 3;
          if (programLower.includes('master') || programLower.includes('msc')) expectedYears = 2;
          else if (programLower.includes('coding')) expectedYears = 1;

          if (totalYears >= expectedYears && finalStatus === 'active') finalStatus = 'graduated';

          if (finalStatus === 'active' && latestYear.decision) {
            const decisionLower = latestYear.decision.toLowerCase();
            if (decisionLower.includes('admis') || decisionLower.includes('valide') || decisionLower.includes('diplome')) {
              finalStatus = 'graduated';
            }
          }

          const lastYearNum = parseInt(latestYear.academicYear.split('/')[0]);
          const currentYear = new Date().getFullYear();
          if (totalYears < expectedYears && (currentYear - lastYearNum) > 1 && finalStatus === 'active') {
            finalStatus = studentRecord.baseInfo.dismissal?.reason ? 'dismissed' : 'inactive';
          }

          studentRecord.baseInfo.status = finalStatus;

          const existingStudents = await apiService.getStudents({ matricule });
          if (existingStudents && existingStudents.length > 0) {
            const existing = existingStudents[0];
            createdStudents.set(matricule, existing._id);
            const updatedData = {};
            for (const [key, value] of Object.entries(studentRecord.baseInfo)) {
              if (key === 'matricule' || key === 'email' || key === '_id') continue;
              if (value && value !== 'N/A' && value !== '') updatedData[key] = value;
            }
            if (Object.keys(updatedData).length > 0) {
              await apiService.updateStudent(existing._id, updatedData);
            }
            skipped.push({ student: `${studentRecord.baseInfo.firstName} ${studentRecord.baseInfo.lastName}`, reason: 'Etudiant existant mis a jour' });
          } else {
            try {
              const createdStudent = await apiService.createStudent(studentRecord.baseInfo);
              createdStudents.set(matricule, createdStudent._id);
              importResults.push({ matricule, type: 'student' });
            } catch (createError) {
              if (createError.message && createError.message.includes('duplicate')) {
                const retryExisting = await apiService.getStudents({ email: studentRecord.baseInfo.email });
                if (retryExisting && retryExisting.length > 0) {
                  createdStudents.set(matricule, retryExisting[0]._id);
                } else {
                  throw createError;
                }
              } else {
                throw createError;
              }
            }
          }
        } catch (err) {
          const errorMsg = err.message || String(err);
          errors.push(`${studentRecord.baseInfo.firstName} ${studentRecord.baseInfo.lastName}: ${errorMsg}`);
          rejected.push({ line: 'N/A', data: studentRecord.baseInfo, errors: [errorMsg] });
        }
      }

      // Step 3: Create academic records
      const allAcademicRecords = [];
      for (const [matricule, studentRecord] of studentsByMatricule) {
        const studentId = createdStudents.get(matricule);
        if (!studentId) continue;

        studentRecord.academicYears.sort((a, b) => a.academicYear.localeCompare(b.academicYear));

        for (let i = 0; i < studentRecord.academicYears.length; i++) {
          const yearData = studentRecord.academicYears[i];
          const isLastYear = (i === studentRecord.academicYears.length - 1);

          let yearStatus = 'active';
          if (yearData.status) yearStatus = yearData.status;

          if (yearData.decision) {
            const decisionLower = yearData.decision.toLowerCase();
            if (decisionLower.includes('diplome') || decisionLower.includes('diplomé')) {
              yearStatus = 'graduated';
            } else if (decisionLower.includes('passe') || decisionLower.includes('passé')) {
              if (isLastYear) {
                const sec = yearData.section || '';
                const prog = yearData.program || '';
                if ((prog.includes('Bachelor') && sec.includes('PGE 3')) ||
                    (prog.includes('MSc') && sec.includes('MSc Pro 2')) ||
                    (yearData.yearLevel >= 3 && prog.includes('Bachelor')) ||
                    (yearData.yearLevel >= 2 && prog.includes('MSc'))) {
                  yearStatus = 'graduated';
                }
              }
            } else if (decisionLower.includes('demission') || decisionLower.includes('abandon')) {
              yearStatus = 'dismissed';
            } else if (decisionLower.includes('suspendu')) {
              yearStatus = 'suspended';
            } else if (decisionLower.includes('redoublement')) {
              yearStatus = 'active';
            }
          }

          if (yearData.pedagogicalStatus) {
            const pedagoLower = yearData.pedagogicalStatus.toLowerCase();
            if (pedagoLower.includes('diplome') || pedagoLower.includes('diplomé')) yearStatus = 'graduated';
            else if (pedagoLower.includes('demission')) yearStatus = 'dismissed';
            else if (pedagoLower.includes('suspendu')) yearStatus = 'suspended';
          }

          allAcademicRecords.push({
            studentId, matricule,
            academicYear: yearData.academicYear,
            yearLevel: yearData.yearLevel || (i + 1),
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

      if (allAcademicRecords.length > 0) {
        try {
          const recordsResult = await apiService.bulkCreateAcademicRecords(allAcademicRecords);
          for (let i = 0; i < recordsResult.inserted; i++) {
            importResults.push({ type: 'academic_record' });
          }
          if (recordsResult.errors && recordsResult.errors.length > 0) {
            for (const error of recordsResult.errors) {
              if (error.code === 11000) {
                skipped.push({ student: 'Enregistrement academique', reason: 'Doublon (annee deja enregistree)' });
              }
            }
          }
        } catch (err) {
          console.error('Error creating academic records:', err);
          errors.push(`Erreur lors de la creation des enregistrements academiques: ${err.message}`);
        }
      }

      return { imported: importResults, errors, rejected, skipped: skipped.length > 0 ? skipped : undefined };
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
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    if (row.status && !['upcoming', 'active', 'completed'].includes(row.status)) {
      rowErrors.push('Statut invalide (doit etre upcoming, active ou completed)');
    }
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: row.id, name: row.name, year: row.year, program: row.program,
      startDate: row.startDate, endDate: row.endDate,
      capacity: parseInt(row.capacity) || 30, status: row.status, students: [],
    });
  });

  if (errors.length === 0) store.promotions.push(...imported);
  return { imported, errors, rejected };
}

export async function parseGrades(text, store, epitechParams) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split(',').map(h => h.trim());
  const isEpitechExport = headers.includes('login') && headers.includes('grade') && headers.includes('instance');

  if (isEpitechExport) {
    if (!epitechParams) throw new Error('__EPITECH_EXPORT__');
    const { moduleId, moduleName, promotionId, academicYear } = epitechParams;
    if (!moduleId || !promotionId) throw new Error('Module ID et Promotion ID sont requis');

    try {
      const response = await fetch(`${getApiUrl()}/grades/import`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ csvContent: text, moduleId, moduleName, moduleCode: moduleId, promotionId, academicYear }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Import failed');
      }
      const result = await response.json();
      return { imported: result.details.imported, errors: result.details.errors.map(e => `${e.record}: ${e.error}`) };
    } catch (error) {
      throw new Error(`Erreur d'import: ${error.message}`);
    }
  }

  const { headers: csvHeaders, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'moduleId', 'type', 'name', 'grade', 'date'];
  const missing = required.filter(f => !csvHeaders.includes(f));
  if (missing.length > 0) throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];
    for (const field of required) {
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    const grade = parseFloat(row.grade);
    if (row.grade && (isNaN(grade) || grade < 0 || grade > 20)) rowErrors.push('Note invalide (doit etre entre 0 et 20)');
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: `GRADE-${Date.now()}-${idx}`, studentId: row.studentId, moduleId: row.moduleId,
      type: row.type, name: row.name, grade, coefficient: parseFloat(row.coefficient) || 1,
      date: row.date, comment: row.comment || '',
    });
  });

  if (errors.length === 0) store.grades.push(...imported);
  return { imported, errors, rejected };
}

function parseAttendance(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'date', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];
    for (const field of required) {
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    if (row.status && !['present', 'absent', 'late', 'excused'].includes(row.status)) {
      rowErrors.push('Statut invalide (doit etre present, absent, late ou excused)');
    }
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: `ATT-${Date.now()}-${idx}`, studentId: row.studentId, date: row.date,
      status: row.status, moduleId: row.moduleId || '', sessionType: row.sessionType || '', notes: row.notes || '',
    });
  });

  if (errors.length === 0) store.attendance.push(...imported);
  return { imported, errors, rejected };
}

function parsePayments(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['studentId', 'amount', 'type', 'method', 'status', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];
    for (const field of required) {
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    const amount = parseFloat(row.amount);
    if (row.amount && (isNaN(amount) || amount <= 0)) rowErrors.push('Montant invalide (doit etre un nombre positif)');
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: `PAY-${Date.now()}-${idx}`, studentId: row.studentId, amount, type: row.type,
      method: row.method, status: row.status, date: row.date, reference: row.reference || '', notes: row.notes || '',
    });
  });

  if (errors.length === 0) store.payments.push(...imported);
  return { imported, errors, rejected };
}

function parseTeachers(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['id', 'firstName', 'lastName', 'email', 'type', 'status'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];
    for (const field of required) {
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    if (row.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) rowErrors.push('Email invalide');
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: row.id, firstName: row.firstName, lastName: row.lastName, email: row.email,
      phone: row.phone || '', specialty: row.specialty || '', type: row.type, status: row.status,
      avatar: `https://ui-avatars.com/api/?name=${row.firstName}+${row.lastName}&background=random`,
    });
  });

  if (errors.length === 0) store.teachers.push(...imported);
  return { imported, errors, rejected };
}

function parseEvents(text, store) {
  const { headers, rows } = parseCSV(text);
  const errors = [];
  const imported = [];
  const rejected = [];

  const required = ['title', 'type', 'date'];
  const missing = required.filter(f => !headers.includes(f));
  if (missing.length > 0) throw new Error(`Colonnes manquantes : ${missing.join(', ')}`);

  rows.forEach((row, idx) => {
    const lineNum = idx + 2;
    const rowErrors = [];
    for (const field of required) {
      if (!row[field]) rowErrors.push(`${field} manquant`);
    }
    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      return;
    }
    imported.push({
      id: `EVT-${Date.now()}-${idx}`, title: row.title, type: row.type, date: row.date,
      startTime: row.startTime || '', endTime: row.endTime || '', location: row.location || '',
      description: row.description || '', capacity: parseInt(row.capacity) || null, attendees: [],
    });
  });

  if (errors.length === 0) store.events.push(...imported);
  return { imported, errors, rejected };
}
