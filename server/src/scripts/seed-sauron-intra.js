// server/src/scripts/seed-sauron-intra.js
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import connectDB from '../config/database.js';
import Bareme from '../models/Bareme.js';
import TesseractModule from '../models/TesseractModule.js';
import Grade from '../models/Grade.js';
import Student from '../models/Student.js';

dotenv.config();

const DATA_DIR = resolve(import.meta.dirname, '../../../data/intra-2025');

function loadJSON(filename) {
  const path = resolve(DATA_DIR, filename);
  const raw = readFileSync(path, 'utf-8');
  return JSON.parse(raw);
}

const LETTER_TO_SCORE = { A: 18, B: 15, C: 12, D: 10, Echec: 0 };

async function seedBaremes() {
  console.log('📊 Importing barèmes...');
  const baremes = loadJSON('baremes-abj-2025.json');
  const gradingSchemas = loadJSON('grading-schemas.json');
  const moduleGradingMap = loadJSON('module-grading-map.json');

  let imported = 0;
  for (const b of baremes) {
    let criteria = [];
    for (const moduleCode of (b.modules || [])) {
      const mapping = moduleGradingMap[moduleCode];
      if (mapping?.gradingTemplate && gradingSchemas[mapping.gradingTemplate]) {
        const schema = gradingSchemas[mapping.gradingTemplate];
        criteria = schema.criteria.map(c => ({
          name: c.name,
          requiresValidation: c.requiresValidation || false,
          requiresValue: c.requiresValue || false,
          skills: c.skills || [],
        }));
        break;
      }
    }

    await Bareme.findOneAndUpdate(
      { sauronId: b.id },
      {
        sauronId: b.id,
        title: b.title || `Barème ${b.id}`,
        modules: b.modules || [],
        activities: (b.activities || []).map(a => ({
          module: a.module,
          activity: a.activity,
          type: a.type,
          codeacti: a.codeacti,
          isNote: a.is_note,
          nbNotes: a.nb_notes || 0,
        })),
        criteria,
        campus: 'ABJ',
        academicYear: 2025,
      },
      { upsert: true, new: true },
    );
    imported++;
  }
  console.log(`  ✅ ${imported} barèmes imported`);
}

/**
 * Transform raw Sauron gradation (snake_case) to Mongoose schema (camelCase).
 * Source format: { A: { number_of_skills: { min: 13 }, number_of_skills_with_tags: [...], skills_with_values_in_range: [...], at_least_one_of: [...] } }
 * Target format: { A: { numberOfSkills: { min: 13 }, numberOfSkillsWithTags: [...], atLeastOneOf: [...] } }
 */
function transformGradeRequirement(req) {
  if (!req) return {};
  const result = {};
  if (req.number_of_skills) {
    result.numberOfSkills = req.number_of_skills;
  }
  if (req.number_of_skills_with_tags) {
    result.numberOfSkillsWithTags = req.number_of_skills_with_tags;
  }
  if (req.at_least_one_of) {
    result.atLeastOneOf = req.at_least_one_of.map(sub => transformGradeRequirement(sub));
  }
  // Preserve skills_with_values_in_range as-is (stored in Mixed type)
  if (req.skills_with_values_in_range) {
    result.skillsWithValuesInRange = req.skills_with_values_in_range;
  }
  return result;
}

function transformGradation(gradation) {
  if (!gradation) return {};
  const result = {};
  for (const letter of ['A', 'B', 'C', 'D']) {
    if (gradation[letter]) {
      result[letter] = transformGradeRequirement(gradation[letter]);
    }
  }
  return result;
}

function transformFlags(flags) {
  if (!flags) return {};
  const result = {};
  if (flags.ghost) {
    result.ghost = {
      skillsFailed: flags.ghost.skills_failed || flags.ghost.skillsFailed || [],
    };
  }
  return result;
}

async function seedTesseractModules() {
  console.log('🧠 Importing Tesseract module definitions...');
  const modules = loadJSON('tesseract-all-2025.json');

  let imported = 0;
  for (const m of modules) {
    const skillsDef = m.skills || {};

    await TesseractModule.findOneAndUpdate(
      { moduleCode: m.module_code, academicYear: skillsDef.year || 2025 },
      {
        moduleCode: m.module_code,
        moduleName: m.module_name,
        status: m.status || skillsDef.status || 'public',
        academicYear: skillsDef.year || 2025,
        gradation: transformGradation(skillsDef.gradation || {}),
        flags: transformFlags(skillsDef.flags || {}),
        skills: (skillsDef.skills || []).map(s => ({
          name: s.name,
          tags: s.tags || [],
          flagOnly: s.flag_only || false,
          sources: (s.sources || []).map(src => ({
            type: src.type,
            gradingScaleId: src.grading_scale_id,
            output: src.output || {},
          })),
          output: {
            binaryValidation: {
              outputValue: s.output?.binary_validation?.output_value ?? true,
              min: s.output?.binary_validation?.min ?? 1,
            },
          },
        })),
        lastValidated: skillsDef.last_validated,
        lastValidationDataHash: skillsDef.last_validation_data_hash,
        lastValidationCheck: skillsDef.last_validation_check,
        lastValidationAttemptState: skillsDef.last_validation_attempt_state,
      },
      { upsert: true, new: true },
    );
    imported++;
  }
  console.log(`  ✅ ${imported} Tesseract modules imported`);
}

async function seedStudentGrades(filename, campus) {
  console.log(`📝 Importing student grades from ${campus}...`);
  let studentGrades;
  try {
    studentGrades = loadJSON(filename);
  } catch (err) {
    console.log(`  ⏭  ${filename} not found or empty, skipping`);
    return;
  }
  if (!Array.isArray(studentGrades) || studentGrades.length === 0) {
    console.log(`  ⏭  ${filename} is empty, skipping`);
    return;
  }

  let imported = 0;
  let skipped = 0;

  for (const studentData of studentGrades) {
    const student = await Student.findOne({ email: studentData.email });
    const studentId = student?._id?.toString() || studentData.email;

    for (const mod of (studentData.modules || [])) {
      if (mod.grade === '-' || !mod.grade) {
        skipped++;
        continue;
      }

      const letterGrade = mod.grade;
      const score = LETTER_TO_SCORE[letterGrade] ?? 0;

      await Grade.findOneAndUpdate(
        { studentId, moduleCode: mod.codemodule, instance: mod.codeinstance, gradingMode: 'epitech_tesseract' },
        {
          studentId,
          promotionId: student?.promotionId || 'unknown',
          moduleId: mod.codemodule,
          moduleCode: mod.codemodule,
          moduleName: mod.title,
          instance: mod.codeinstance,
          evaluationType: 'project',
          score,
          maxScore: 20,
          letterGrade,
          credits: mod.credits || 0,
          gradingMode: 'epitech_tesseract',
          isPassed: letterGrade !== 'Echec' && letterGrade !== '-',
          year: mod.scolaryear,
          campus,
          status: 'validated',
        },
        { upsert: true, new: true },
      );
      imported++;
    }
  }
  console.log(`  ✅ ${campus}: ${imported} grades imported, ${skipped} skipped (no grade)`);
}

const LETTER_TO_GPA = { A: 4, B: 3, C: 2, D: 1, Echec: 0 };

async function recalculateStudentGPAs() {
  console.log('📐 Recalculating student GPAs from grades...');
  const students = await Student.find({}, { _id: 1 });
  let updated = 0;

  for (const student of students) {
    const studentId = student._id.toString();
    const grades = await Grade.find(
      { studentId, letterGrade: { $exists: true, $ne: null, $ne: '-' } },
      { letterGrade: 1, credits: 1 },
    );
    if (grades.length === 0) continue;

    let weightedSum = 0;
    let totalCredits = 0;
    for (const g of grades) {
      const points = LETTER_TO_GPA[g.letterGrade] ?? 0;
      const credits = g.credits || 0;
      weightedSum += points * credits;
      totalCredits += credits;
    }

    const gpa = totalCredits > 0 ? Math.round((weightedSum / totalCredits) * 100) / 100 : 0;
    await Student.updateOne({ _id: student._id }, { $set: { gpa } });
    updated++;
  }
  console.log(`  ✅ ${updated} student GPAs recalculated`);
}

async function main() {
  try {
    console.log('🚀 Sauron/Intra Data Import\n');
    await connectDB();

    await seedBaremes();
    await seedTesseractModules();
    await seedStudentGrades('student-grades-abj-2025.json', 'ABJ');
    await seedStudentGrades('student-grades-cot-2025.json', 'COT');
    await recalculateStudentGPAs();

    console.log('\n✅ Import complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Import failed:', err);
    process.exit(1);
  }
}

main();
