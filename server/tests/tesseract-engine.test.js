/**
 * Tests for the Tesseract Gradation Engine
 */
import { describe, it, expect } from 'vitest';
import {
  evaluateSkill,
  evaluateAllSkills,
  computeLetterGrade,
  detectGhostFlag,
  computeStudentGrade,
  LETTER_SCORES,
} from '../src/services/tesseractEngine.js';
import {
  seedBareme,
  seedTesseractModule,
  seedBaremeResult,
} from './helpers/seed.js';

// ---------------------------------------------------------------------------
// Helper: build a simple baremeResultsByScale from a plain object
// { gradingScaleId: { criterionName: { value, validated } } }
// ---------------------------------------------------------------------------
function buildScale(obj) {
  const result = {};
  for (const [gid, criteria] of Object.entries(obj)) {
    const map = new Map();
    for (const [name, score] of Object.entries(criteria)) {
      map.set(name, score);
    }
    result[gid] = map;
  }
  return result;
}

// ---------------------------------------------------------------------------
// evaluateSkill
// ---------------------------------------------------------------------------
describe('evaluateSkill', () => {
  describe('mark_in_range', () => {
    const skill = {
      name: 'Test Skill',
      sources: [{ gradingScaleId: 100, output: { type: 'mark_in_range', min: 5 } }],
      output: { binaryValidation: { min: 1 } },
    };

    it('validates when score meets threshold', () => {
      const scale = buildScale({ 100: { crit_a: { value: 7, validated: true } } });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
      expect(result.sourcesPassed).toBe(1);
      expect(result.points).toBe(1);
    });

    it('does not validate when score is below threshold', () => {
      const scale = buildScale({ 100: { crit_a: { value: 3, validated: false } } });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(false);
      expect(result.sourcesPassed).toBe(0);
      expect(result.points).toBe(0);
    });

    it('validates when at least one criterion meets threshold', () => {
      const scale = buildScale({
        100: {
          crit_a: { value: 2, validated: false },
          crit_b: { value: 5, validated: true },
        },
      });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
    });
  });

  describe('points_for_blocks', () => {
    const skill = {
      name: 'Block Skill',
      sources: [{
        gradingScaleId: 200,
        output: {
          type: 'points_for_blocks',
          blocks: ['Block A/criterion_a', 'Block A/criterion_b'],
        },
      }],
      output: { binaryValidation: { min: 1 } },
    };

    it('validates when sum of block scores > 0', () => {
      const scale = buildScale({
        200: {
          criterion_a: { value: 3, validated: true },
          criterion_b: { value: 0, validated: false },
        },
      });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
      expect(result.sourcesPassed).toBe(1);
    });

    it('does not validate when sum of block scores is 0', () => {
      const scale = buildScale({
        200: {
          criterion_a: { value: 0, validated: false },
          criterion_b: { value: 0, validated: false },
        },
      });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(false);
    });
  });

  describe('points_for_blocks_in_range', () => {
    const skill = {
      name: 'Range Skill',
      sources: [{
        gradingScaleId: 300,
        output: {
          type: 'points_for_blocks_in_range',
          blocks: ['Block B/criterion_c'],
          min: 6,
        },
      }],
      output: { binaryValidation: { min: 1 } },
    };

    it('validates when sum >= min', () => {
      const scale = buildScale({ 300: { criterion_c: { value: 8, validated: true } } });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
    });

    it('validates when sum equals min exactly', () => {
      const scale = buildScale({ 300: { criterion_c: { value: 6, validated: true } } });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
    });

    it('does not validate when sum < min', () => {
      const scale = buildScale({ 300: { criterion_c: { value: 4, validated: false } } });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(false);
    });
  });

  describe('multiple sources with min > 1', () => {
    const skill = {
      name: 'Multi Source',
      sources: [
        { gradingScaleId: 100, output: { type: 'mark_in_range', min: 5 } },
        { gradingScaleId: 200, output: { type: 'mark_in_range', min: 5 } },
      ],
      output: { binaryValidation: { min: 2 } },
    };

    it('does not validate when only one source passes', () => {
      const scale = buildScale({
        100: { crit: { value: 7, validated: true } },
        200: { crit: { value: 2, validated: false } },
      });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(false);
      expect(result.sourcesPassed).toBe(1);
    });

    it('validates when both sources pass', () => {
      const scale = buildScale({
        100: { crit: { value: 7, validated: true } },
        200: { crit: { value: 9, validated: true } },
      });
      const result = evaluateSkill(skill, scale);
      expect(result.validated).toBe(true);
      expect(result.sourcesPassed).toBe(2);
    });
  });

  it('returns not validated when gradingScaleId is missing from results', () => {
    const skill = {
      name: 'Missing Scale',
      sources: [{ gradingScaleId: 999, output: { type: 'mark_in_range', min: 1 } }],
      output: { binaryValidation: { min: 1 } },
    };
    const result = evaluateSkill(skill, {});
    expect(result.validated).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// computeLetterGrade
// ---------------------------------------------------------------------------
describe('computeLetterGrade', () => {
  const gradation = {
    A: { numberOfSkills: { min: 4 }, numberOfSkillsWithTags: [{ tag: 'core', min: 2 }] },
    B: { numberOfSkills: { min: 3 }, numberOfSkillsWithTags: [{ tag: 'core', min: 1 }] },
    C: { numberOfSkills: { min: 2 }, numberOfSkillsWithTags: [] },
    D: { atLeastOneOf: [{ numberOfSkills: { min: 1 } }], numberOfSkillsWithTags: [] },
  };

  function makeSkills(names, opts = {}) {
    return names.map((name) => ({
      name,
      tags: opts.tags || ['core'],
      flagOnly: opts.flagOnly || false,
      validated: opts.validated !== undefined ? opts.validated : true,
      points: 1,
      sourcesPassed: 1,
    }));
  }

  it('returns A when all A conditions are met', () => {
    const skills = [
      ...makeSkills(['S1', 'S2'], { tags: ['core'] }),
      ...makeSkills(['S3', 'S4'], { tags: ['soft'] }),
    ];
    expect(computeLetterGrade(gradation, skills)).toBe('A');
  });

  it('returns B when A not met but B is met', () => {
    const skills = [
      ...makeSkills(['S1'], { tags: ['core'] }),
      ...makeSkills(['S2', 'S3'], { tags: ['soft'] }),
    ];
    // 3 validated, 1 core → meets B
    expect(computeLetterGrade(gradation, skills)).toBe('B');
  });

  it('returns C when only 2 skills validated with no core tags', () => {
    const skills = makeSkills(['S1', 'S2'], { tags: ['soft'] });
    expect(computeLetterGrade(gradation, skills)).toBe('C');
  });

  it('returns D when atLeastOneOf condition is met', () => {
    const skills = makeSkills(['S1'], { tags: ['soft'] });
    expect(computeLetterGrade(gradation, skills)).toBe('D');
  });

  it('returns Echec when no conditions are met', () => {
    const skills = makeSkills(['S1'], { tags: ['soft'], validated: false });
    expect(computeLetterGrade(gradation, skills)).toBe('Echec');
  });

  it('excludes flagOnly skills from counts', () => {
    const skills = [
      ...makeSkills(['S1', 'S2', 'S3', 'S4'], { tags: ['core'] }),
      { name: 'Attendance', tags: ['core'], flagOnly: true, validated: true, points: 1, sourcesPassed: 1 },
    ];
    // 4 countable validated + 1 flagOnly = should still be A (4 countable, 4 core)
    expect(computeLetterGrade(gradation, skills)).toBe('A');
  });

  it('does not count flagOnly towards skill total', () => {
    // 3 countable + 1 flagOnly = NOT 4 total
    const skills = [
      ...makeSkills(['S1', 'S2', 'S3'], { tags: ['core'] }),
      { name: 'Attendance', tags: ['core'], flagOnly: true, validated: true, points: 1, sourcesPassed: 1 },
    ];
    // Only 3 countable, 3 core → B not A (A needs 4)
    expect(computeLetterGrade(gradation, skills)).toBe('B');
  });
});

// ---------------------------------------------------------------------------
// detectGhostFlag
// ---------------------------------------------------------------------------
describe('detectGhostFlag', () => {
  it('returns true when a flagged skill is not validated', () => {
    const flags = { ghost: { skillsFailed: ['Attendance'] } };
    const skills = [
      { name: 'Attendance', validated: false },
      { name: 'Coding', validated: true },
    ];
    expect(detectGhostFlag(flags, skills)).toBe(true);
  });

  it('returns false when all flagged skills are validated', () => {
    const flags = { ghost: { skillsFailed: ['Attendance'] } };
    const skills = [
      { name: 'Attendance', validated: true },
      { name: 'Coding', validated: true },
    ];
    expect(detectGhostFlag(flags, skills)).toBe(false);
  });

  it('returns true when a flagged skill is missing from results', () => {
    const flags = { ghost: { skillsFailed: ['Attendance'] } };
    const skills = [{ name: 'Coding', validated: true }];
    expect(detectGhostFlag(flags, skills)).toBe(true);
  });

  it('returns false when no flags defined', () => {
    expect(detectGhostFlag(null, [])).toBe(false);
    expect(detectGhostFlag({}, [])).toBe(false);
    expect(detectGhostFlag({ ghost: {} }, [])).toBe(false);
    expect(detectGhostFlag({ ghost: { skillsFailed: [] } }, [])).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// LETTER_SCORES
// ---------------------------------------------------------------------------
describe('LETTER_SCORES', () => {
  it('has correct mappings', () => {
    expect(LETTER_SCORES.A).toBe(18);
    expect(LETTER_SCORES.B).toBe(15);
    expect(LETTER_SCORES.C).toBe(12);
    expect(LETTER_SCORES.D).toBe(10);
    expect(LETTER_SCORES.Echec).toBe(0);
  });
});

// ---------------------------------------------------------------------------
// evaluateAllSkills
// ---------------------------------------------------------------------------
describe('evaluateAllSkills', () => {
  it('evaluates all skills and returns enriched results', () => {
    const module = {
      skills: [
        {
          name: 'Skill A',
          tags: ['core'],
          flagOnly: false,
          sources: [{ gradingScaleId: 1, output: { type: 'mark_in_range', min: 5 } }],
          output: { binaryValidation: { min: 1 } },
        },
        {
          name: 'Skill B',
          tags: ['soft'],
          flagOnly: true,
          sources: [{ gradingScaleId: 1, output: { type: 'mark_in_range', min: 10 } }],
          output: { binaryValidation: { min: 1 } },
        },
      ],
    };
    const scale = buildScale({ 1: { crit: { value: 7, validated: true } } });
    const results = evaluateAllSkills(module, scale);

    expect(results).toHaveLength(2);
    expect(results[0]).toMatchObject({ name: 'Skill A', tags: ['core'], flagOnly: false, validated: true });
    expect(results[1]).toMatchObject({ name: 'Skill B', tags: ['soft'], flagOnly: true, validated: false });
  });
});

// ---------------------------------------------------------------------------
// computeStudentGrade — integration test (requires seeded DB)
// ---------------------------------------------------------------------------
describe('computeStudentGrade (integration)', () => {
  it('computes a grade with letterGrade, skillsValidated, and ghost', async () => {
    const moduleCode = 'G-INT-100';
    const academicYear = 2025;
    const studentId = 'student-integration-1';

    // Seed a TesseractModule
    await seedTesseractModule({
      moduleCode,
      academicYear,
      gradation: {
        A: { numberOfSkills: { min: 3 }, numberOfSkillsWithTags: [{ tag: 'core', min: 2 }] },
        B: { numberOfSkills: { min: 2 }, numberOfSkillsWithTags: [{ tag: 'core', min: 1 }] },
        C: { numberOfSkills: { min: 1 }, numberOfSkillsWithTags: [] },
        D: { atLeastOneOf: [{ numberOfSkills: { min: 1 } }], numberOfSkillsWithTags: [] },
      },
      flags: { ghost: { skillsFailed: ['Attendance'] } },
      skills: [
        {
          name: 'Coding',
          tags: ['core'],
          flagOnly: false,
          sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 500, output: { type: 'mark_in_range', min: 5 } }],
          output: { binaryValidation: { outputValue: true, min: 1 } },
        },
        {
          name: 'Design',
          tags: ['core'],
          flagOnly: false,
          sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 500, output: { type: 'points_for_blocks', blocks: ['Block A/design_score'] } }],
          output: { binaryValidation: { outputValue: true, min: 1 } },
        },
        {
          name: 'Teamwork',
          tags: ['soft'],
          flagOnly: false,
          sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 500, output: { type: 'mark_in_range', min: 3 } }],
          output: { binaryValidation: { outputValue: true, min: 1 } },
        },
        {
          name: 'Attendance',
          tags: [],
          flagOnly: true,
          sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 500, output: { type: 'mark_in_range', min: 1 } }],
          output: { binaryValidation: { outputValue: true, min: 1 } },
        },
      ],
    });

    // Seed a Bareme
    const bareme = await seedBareme({
      sauronId: 'bareme-int-1',
      modules: [moduleCode],
      criteria: [
        { name: 'code_quality', category: 'basic', maxValue: 10, weight: 1, block: 'Block A' },
        { name: 'design_score', category: 'intermediate', maxValue: 10, weight: 1, block: 'Block A' },
      ],
      campus: 'ABJ',
      academicYear,
    });

    // Seed BaremeResult with good scores
    await seedBaremeResult({
      studentId,
      baremeId: bareme.sauronId,
      moduleCode,
      academicYear,
      scores: new Map([
        ['code_quality', { value: 8, validated: true }],
        ['design_score', { value: 5, validated: true }],
      ]),
    });

    const grade = await computeStudentGrade(studentId, moduleCode, academicYear);

    expect(grade).toBeDefined();
    expect(grade.studentId).toBe(studentId);
    expect(grade.moduleCode).toBe(moduleCode);
    expect(grade.letterGrade).toBeDefined();
    expect(['A', 'B', 'C', 'D', 'Echec']).toContain(grade.letterGrade);
    expect(typeof grade.skillsValidated).toBe('number');
    expect(typeof grade.ghost).toBe('boolean');
    expect(grade.gradingMode).toBe('epitech_tesseract');
    expect(grade.skillResults).toBeInstanceOf(Array);
    expect(grade.score).toBe(LETTER_SCORES[grade.letterGrade]);
  });

  it('throws when TesseractModule not found', async () => {
    await expect(
      computeStudentGrade('student-x', 'NONEXISTENT', 2025),
    ).rejects.toThrow('TesseractModule not found');
  });
});
