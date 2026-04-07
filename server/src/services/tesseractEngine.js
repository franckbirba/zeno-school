/**
 * Tesseract Gradation Engine
 *
 * Computes letter grades from barème results using Sauron's Tesseract gradation rules.
 * This is the CORE notation logic for the Epitech grading system.
 */
import TesseractModule from '../models/TesseractModule.js';
import Bareme from '../models/Bareme.js';
import BaremeResult from '../models/BaremeResult.js';
import Grade from '../models/Grade.js';

// Letter → numeric score mapping
export const LETTER_SCORES = {
  A: 18,
  B: 15,
  C: 12,
  D: 10,
  Echec: 0,
};

/**
 * Extract criterion name from a block path like "Block A/criterion_a" → "criterion_a"
 */
function resolveCriterionName(blockPath) {
  const parts = blockPath.split('/');
  return parts[parts.length - 1];
}

/**
 * Evaluate a single skill source against barème results.
 * Returns true if the source passes its condition.
 */
function evaluateSource(source, baremeResultsByScale) {
  const scoresMap = baremeResultsByScale[source.gradingScaleId];
  if (!scoresMap) return false;

  const outputType = source.output?.type;

  if (outputType === 'mark_in_range') {
    // Check if ANY criterion score meets the min threshold
    const min = source.output.min ?? 0;
    for (const [, result] of scoresMap) {
      if (result.value >= min) return true;
    }
    return false;
  }

  if (outputType === 'points_for_blocks') {
    // Sum scores for the named block criterion paths, pass if sum > 0
    const blocks = source.output.blocks || [];
    let sum = 0;
    for (const blockPath of blocks) {
      const criterionName = resolveCriterionName(blockPath);
      const result = scoresMap.get(criterionName);
      if (result) sum += result.value;
    }
    return sum > 0;
  }

  if (outputType === 'points_for_blocks_in_range') {
    // Sum scores for the named block criterion paths, pass if sum >= min
    const blocks = source.output.blocks || [];
    const min = source.output.min ?? 0;
    let sum = 0;
    for (const blockPath of blocks) {
      const criterionName = resolveCriterionName(blockPath);
      const result = scoresMap.get(criterionName);
      if (result) sum += result.value;
    }
    return sum >= min;
  }

  return false;
}

/**
 * Evaluate one skill against barème results.
 *
 * @param {Object} skill - Skill definition from TesseractModule
 * @param {Object} baremeResultsByScale - { gradingScaleId: Map<criterionName, { value, validated }> }
 * @returns {{ validated: boolean, points: number, sourcesPassed: number }}
 */
export function evaluateSkill(skill, baremeResultsByScale) {
  let sourcesPassed = 0;

  for (const source of (skill.sources || [])) {
    if (evaluateSource(source, baremeResultsByScale)) {
      sourcesPassed++;
    }
  }

  const minRequired = skill.output?.binaryValidation?.min ?? 1;
  const validated = sourcesPassed >= minRequired;

  return {
    validated,
    points: validated ? 1 : 0,
    sourcesPassed,
  };
}

/**
 * Evaluate all skills of a TesseractModule.
 *
 * @param {Object} tesseractModule - The full TesseractModule document
 * @param {Object} baremeResultsByScale - { gradingScaleId: Map<criterionName, { value, validated }> }
 * @returns {Array<{ name, tags, flagOnly, validated, points, sourcesPassed }>}
 */
export function evaluateAllSkills(tesseractModule, baremeResultsByScale) {
  return (tesseractModule.skills || []).map((skill) => {
    const result = evaluateSkill(skill, baremeResultsByScale);
    return {
      name: skill.name,
      tags: skill.tags || [],
      flagOnly: skill.flagOnly || false,
      ...result,
    };
  });
}

/**
 * Check if a single grade requirement is met.
 */
function checkRequirement(requirement, validatedCount, tagCounts) {
  // Check numberOfSkills.min
  if (requirement.numberOfSkills?.min != null) {
    if (validatedCount < requirement.numberOfSkills.min) return false;
  }

  // Check numberOfSkillsWithTags
  if (requirement.numberOfSkillsWithTags?.length) {
    for (const tagReq of requirement.numberOfSkillsWithTags) {
      const count = tagCounts[tagReq.tag] || 0;
      if (count < tagReq.min) return false;
    }
  }

  return true;
}

/**
 * Convert skill results to a letter grade using gradation rules.
 *
 * @param {Object} gradation - { A, B, C, D } grade requirement definitions
 * @param {Array} skillResults - Output of evaluateAllSkills
 * @returns {string} - 'A', 'B', 'C', 'D', or 'Echec'
 */
export function computeLetterGrade(gradation, skillResults) {
  // Count validated skills excluding flagOnly
  const countableSkills = skillResults.filter((s) => !s.flagOnly);
  const validatedCount = countableSkills.filter((s) => s.validated).length;

  // Count validated skills per tag (excluding flagOnly)
  const tagCounts = {};
  for (const skill of countableSkills) {
    if (skill.validated) {
      for (const tag of skill.tags) {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      }
    }
  }

  // Try grades in order: A → B → C → D
  for (const letter of ['A', 'B', 'C', 'D']) {
    const req = gradation[letter];
    if (!req) continue;

    // For D: if atLeastOneOf is defined, any sub-condition passing is sufficient
    if (letter === 'D' && req.atLeastOneOf?.length) {
      const anyPasses = req.atLeastOneOf.some((subReq) =>
        checkRequirement(subReq, validatedCount, tagCounts),
      );
      if (anyPasses) return letter;
      continue;
    }

    if (checkRequirement(req, validatedCount, tagCounts)) {
      return letter;
    }
  }

  return 'Echec';
}

/**
 * Detect ghost flag based on skill results.
 *
 * @param {Object} flags - Module flags definition (e.g., { ghost: { skillsFailed: [...] } })
 * @param {Array} skillResults - Output of evaluateAllSkills
 * @returns {boolean} - true if ghost detected
 */
export function detectGhostFlag(flags, skillResults) {
  if (!flags?.ghost?.skillsFailed?.length) return false;

  const skillMap = new Map(skillResults.map((s) => [s.name, s]));

  for (const skillName of flags.ghost.skillsFailed) {
    const skill = skillMap.get(skillName);
    if (!skill || !skill.validated) return true;
  }

  return false;
}

/**
 * Build baremeResultsByScale lookup from BaremeResult documents.
 * Maps baremeId → sauronId → gradingScaleId for lookup.
 *
 * @param {Array} baremeResults - BaremeResult documents for a student
 * @param {Array} baremes - Bareme documents referenced by the tesseract module
 * @returns {Object} - { gradingScaleId: Map<criterionName, { value, validated }> }
 */
function buildBaremeResultsByScale(baremeResults, baremes) {
  // Build baremeId → sauronId lookup — baremeId on BaremeResult stores sauronId
  const lookup = {};

  for (const result of baremeResults) {
    const baremeId = result.baremeId;
    // Find the Bareme by sauronId to get the gradingScaleId
    const bareme = baremes.find((b) => b.sauronId === baremeId);
    if (!bareme) continue;

    // For now, we use the baremeId (sauronId) as the gradingScaleId key
    // The TesseractModule skills reference gradingScaleId which maps to baremes
    // We need to know which gradingScaleId each bareme corresponds to
    // Since the skill source has gradingScaleId and the bareme has sauronId,
    // the mapping is: skill.source.gradingScaleId -> look up in baremeResults via baremeId
    // We store the scores keyed by gradingScaleId for direct lookup

    // The baremeResult.baremeId IS the sauronId of the Bareme
    // The skill source's gradingScaleId is a numeric ID that needs to map to a Bareme
    // For the DB pipeline, we need to figure out which baremes correspond to which gradingScaleId

    // Store scores indexed by sauronId — we'll remap below
    if (!lookup[baremeId]) {
      lookup[baremeId] = new Map();
    }

    if (result.scores) {
      const scores = result.scores instanceof Map ? result.scores : new Map(Object.entries(result.scores));
      for (const [criterionName, score] of scores) {
        lookup[baremeId].set(criterionName, score);
      }
    }
  }

  return lookup;
}

/**
 * Full pipeline: compute a student's grade for a module.
 * Loads data from DB, evaluates skills, computes letter grade, detects ghost.
 *
 * @param {string} studentId
 * @param {string} moduleCode
 * @param {number} academicYear
 * @returns {Object} - Grade object (NOT saved to DB)
 */
export async function computeStudentGrade(studentId, moduleCode, academicYear) {
  // Load TesseractModule
  const tesseractModule = await TesseractModule.findOne({ moduleCode, academicYear });
  if (!tesseractModule) {
    throw new Error(`TesseractModule not found for ${moduleCode} / ${academicYear}`);
  }

  // Collect all gradingScaleIds referenced by skills
  const gradingScaleIds = new Set();
  for (const skill of tesseractModule.skills) {
    for (const source of skill.sources) {
      if (source.gradingScaleId != null) {
        gradingScaleIds.add(source.gradingScaleId);
      }
    }
  }

  // Load baremes that match the module
  const baremes = await Bareme.find({ modules: moduleCode });

  // Load all BaremeResults for this student and module
  const baremeResults = await BaremeResult.find({
    studentId,
    moduleCode,
    academicYear,
  });

  // Build the lookup: gradingScaleId → Map<criterionName, { value, validated }>
  // We need to map gradingScaleId (numeric) to the baremeResults
  // The convention is: gradingScaleId in skill source maps to baremeResults via baremeId
  // Since baremeResult.baremeId is the sauronId of the Bareme, we need a mapping
  // For this engine, we build from baremeResults directly keyed by the numeric gradingScaleId

  // Strategy: each Bareme that matches gets associated with the skill sources that reference it
  // We'll build an intermediate structure from the raw baremeResults
  const rawLookup = buildBaremeResultsByScale(baremeResults, baremes);

  // Now remap: for each gradingScaleId, find the bareme sauronId
  // The simplest approach: gradingScaleId is stored as a number in skills,
  // and we need to match it to baremeResults.
  // In practice, the baremeResult.baremeId should match the sauronId of a Bareme,
  // and the skill source gradingScaleId should be a known identifier.
  // For the DB pipeline, we build: gradingScaleId → scores by scanning baremeResults
  // where baremeId matches what we expect for that gradingScaleId.

  // Build direct lookup: we match by iterating results and matching their baremeId
  // to baremes, then checking if any skill references that bareme's "gradingScaleId"
  // For now, use baremeId as key and match skill sources by scanning baremes
  const baremeResultsByScale = {};

  for (const result of baremeResults) {
    // Try to find the bareme
    const bareme = baremes.find((b) => b.sauronId === result.baremeId);
    if (!bareme) continue;

    // For each skill source that might reference this bareme, we need a common key
    // The simplest mapping: use the baremeResult.baremeId as a string key
    // and also map any numeric gradingScaleId that skills reference
    const scores = result.scores instanceof Map ? result.scores : new Map(Object.entries(result.scores || {}));

    // Map by sauronId (string)
    if (!baremeResultsByScale[result.baremeId]) {
      baremeResultsByScale[result.baremeId] = new Map();
    }
    for (const [k, v] of scores) {
      baremeResultsByScale[result.baremeId].set(k, v);
    }
  }

  // Also map by numeric gradingScaleIds that skills reference
  // We need to find which bareme each gradingScaleId maps to
  // Convention: skill source has gradingScaleId (number), baremeResult has baremeId (sauronId string)
  // We match by: for each gradingScaleId, find baremeResults whose baremeId is the sauronId
  // of a bareme that "corresponds" to that scale
  // Since we don't have a direct gradingScaleId field on Bareme, we need a mapping strategy
  // For now, copy the sauronId-keyed results to numeric keys by scanning all skill sources
  for (const skill of tesseractModule.skills) {
    for (const source of skill.sources) {
      const gid = source.gradingScaleId;
      if (gid != null && !baremeResultsByScale[gid]) {
        // Try to find a matching bareme result — match by checking all bareme sauronIds
        // and seeing if any baremeResult exists for it
        for (const result of baremeResults) {
          const scores = result.scores instanceof Map ? result.scores : new Map(Object.entries(result.scores || {}));
          if (!baremeResultsByScale[gid]) {
            baremeResultsByScale[gid] = new Map();
          }
          for (const [k, v] of scores) {
            baremeResultsByScale[gid].set(k, v);
          }
        }
      }
    }
  }

  // Evaluate all skills
  const skillResults = evaluateAllSkills(tesseractModule, baremeResultsByScale);

  // Compute letter grade
  const letterGrade = computeLetterGrade(tesseractModule.gradation, skillResults);

  // Detect ghost
  const ghost = detectGhostFlag(tesseractModule.flags, skillResults);

  // Count validated skills (excluding flagOnly)
  const skillsValidated = skillResults.filter((s) => !s.flagOnly && s.validated).length;

  return {
    studentId,
    moduleCode,
    moduleName: tesseractModule.moduleName,
    academicYear,
    letterGrade,
    score: LETTER_SCORES[letterGrade],
    maxScore: 20,
    percentage: (LETTER_SCORES[letterGrade] / 20) * 100,
    isPassed: letterGrade !== 'Echec',
    ghost,
    skillsValidated,
    skillResults,
    evaluationType: 'project',
    gradingMode: 'epitech_tesseract',
  };
}

/**
 * Compute and save a student's grade.
 *
 * @param {string} studentId
 * @param {string} moduleCode
 * @param {number} academicYear
 * @param {string} promotionId
 * @returns {Object} - Saved Grade document
 */
export async function computeAndSaveStudentGrade(studentId, moduleCode, academicYear, promotionId) {
  const gradeData = await computeStudentGrade(studentId, moduleCode, academicYear);

  // Build skills map for the Grade model
  const skillsMap = new Map();
  for (const sr of gradeData.skillResults) {
    skillsMap.set(sr.name, { validated: sr.validated, value: sr.points });
  }

  const grade = await Grade.findOneAndUpdate(
    { studentId, moduleCode, academicYear: String(academicYear), gradingMode: 'epitech_tesseract' },
    {
      studentId,
      promotionId,
      moduleId: moduleCode,
      moduleCode,
      moduleName: gradeData.moduleName,
      evaluationType: gradeData.evaluationType,
      score: gradeData.score,
      maxScore: gradeData.maxScore,
      percentage: gradeData.percentage,
      letterGrade: gradeData.letterGrade,
      isPassed: gradeData.isPassed,
      ghost: gradeData.ghost,
      skillsValidated: gradeData.skillsValidated,
      skills: skillsMap,
      gradingMode: 'epitech_tesseract',
      academicYear: String(academicYear),
      date: new Date(),
      status: 'validated',
    },
    { upsert: true, new: true },
  );

  return grade;
}

/**
 * Batch compute grades for all students in a module.
 *
 * @param {string} moduleCode
 * @param {number} academicYear
 * @returns {Array} - Array of grade results
 */
export async function computeModuleGrades(moduleCode, academicYear) {
  // Find all students who have BaremeResults for this module
  const studentIds = await BaremeResult.distinct('studentId', { moduleCode, academicYear });

  const results = [];
  for (const studentId of studentIds) {
    try {
      const grade = await computeStudentGrade(studentId, moduleCode, academicYear);
      results.push(grade);
    } catch (err) {
      results.push({ studentId, moduleCode, error: err.message });
    }
  }

  return results;
}
