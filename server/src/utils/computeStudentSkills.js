/**
 * computeStudentSkills — Derives student skills from their grades + modules.
 *
 * Pipeline:
 * 1. Fetch all grades for the student
 * 2. For each grade with competencyScores, extract validated competencies
 * 3. For each grade's module, extract the module category as a domain skill
 * 4. Aggregate: group by skill name, compute average score, count modules
 * 5. Store result in student.computedSkills
 *
 * Returns the computed skills array.
 */

import Grade from '../models/Grade.js';
import Module from '../models/Module.js';
import Student from '../models/Student.js';

/**
 * Compute and cache skills for a single student.
 * @param {string} studentId
 * @returns {Array} computedSkills
 */
export async function computeStudentSkills(studentId) {
  if (!studentId) return [];

  // 1. Get all grades for this student
  const grades = await Grade.find({ studentId })
    .select('moduleId competencyScores skills skillsScores score maxScore isPassed')
    .lean();

  if (grades.length === 0) return [];

  // 2. Get unique module IDs and fetch their metadata
  const moduleIds = [...new Set(grades.map(g => g.moduleId?.toString()).filter(Boolean))];
  const modules = await Module.find({ _id: { $in: moduleIds } })
    .select('_id category name competencyTargets')
    .lean();

  const moduleMap = Object.fromEntries(modules.map(m => [m._id.toString(), m]));

  // 3. Build skill aggregation map
  // key: lowercase skill name → { totalScore, count, validated, source }
  const skillMap = new Map();

  const addSkill = (name, score, validated, source) => {
    const key = name.toLowerCase().trim();
    if (!key) return;
    const existing = skillMap.get(key) || { name, totalScore: 0, count: 0, validatedCount: 0, source };
    existing.totalScore += score || 0;
    existing.count += 1;
    if (validated) existing.validatedCount += 1;
    // Keep the display name from the first occurrence
    skillMap.set(key, existing);
  };

  for (const grade of grades) {
    // a) Extract from competencyScores (direct competency tracking)
    if (grade.competencyScores?.length > 0) {
      for (const cs of grade.competencyScores) {
        if (cs.competencyName) {
          addSkill(cs.competencyName, cs.score, cs.validated, 'competency');
        }
      }
    }

    // b) Extract from module category (domain skill)
    const mod = moduleMap[grade.moduleId?.toString()];
    if (mod?.category) {
      // Map module category to a human-readable skill name
      const categoryLabel = CATEGORY_LABELS[mod.category] || mod.category;
      addSkill(categoryLabel, grade.score, grade.isPassed, 'module_category');
    }
  }

  // 4. Build final skills array
  const computedSkills = Array.from(skillMap.values()).map(s => ({
    name: s.name,
    source: s.source,
    score: Math.round((s.totalScore / s.count) * 10) / 10,
    validated: s.validatedCount > 0 && s.validatedCount >= s.count / 2, // validated if ≥50% of modules validated
    moduleCount: s.count,
  }))
    .sort((a, b) => b.score - a.score);

  // 5. Persist to student document
  await Student.findByIdAndUpdate(studentId, {
    computedSkills,
    computedSkillsUpdatedAt: new Date(),
  });

  return computedSkills;
}

/**
 * Compute skills for multiple students in batch.
 * @param {string[]} studentIds
 * @returns {Map<string, Array>} studentId → computedSkills
 */
export async function computeStudentSkillsBatch(studentIds) {
  const results = new Map();
  // Process in parallel with concurrency limit
  const BATCH = 20;
  for (let i = 0; i < studentIds.length; i += BATCH) {
    const batch = studentIds.slice(i, i + BATCH);
    const batchResults = await Promise.all(batch.map(id => computeStudentSkills(id).then(skills => [id, skills])));
    for (const [id, skills] of batchResults) {
      results.set(id, skills);
    }
  }
  return results;
}

// Module category → display label mapping
const CATEGORY_LABELS = {
  programming: 'Programmation',
  security: 'Cybersecurite',
  data: 'Data / IA',
  cloud: 'Cloud',
  devops: 'DevOps',
  ai: 'Intelligence Artificielle',
  web: 'Developpement Web',
  mobile: 'Developpement Mobile',
  project: 'Gestion de Projet',
  soft_skills: 'Soft Skills',
};
