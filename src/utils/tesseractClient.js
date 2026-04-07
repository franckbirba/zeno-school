// src/utils/tesseractClient.js

function resolveCriterionName(blockPath) {
  const parts = blockPath.split('/');
  return parts[parts.length - 1];
}

export function evaluateSkill(skill, scoresByScaleId) {
  let sourcesPassed = 0;

  for (const source of (skill.sources || [])) {
    const scores = scoresByScaleId[source.gradingScaleId];
    if (!scores) continue;

    const outputType = source.output?.type;

    if (outputType === 'mark_in_range') {
      const maxScore = Math.max(0, ...Object.values(scores).map(s => s.value || 0));
      if (maxScore >= (source.output.min || 0)) sourcesPassed++;
    } else if (outputType === 'points_for_blocks') {
      const sum = (source.output.blocks || []).reduce((acc, bp) => {
        const name = resolveCriterionName(bp);
        return acc + (scores[name]?.value || 0);
      }, 0);
      if (sum > 0) sourcesPassed++;
    } else if (outputType === 'points_for_blocks_in_range') {
      const sum = (source.output.blocks || []).reduce((acc, bp) => {
        const name = resolveCriterionName(bp);
        return acc + (scores[name]?.value || 0);
      }, 0);
      if (sum >= (source.output.min || 0)) sourcesPassed++;
    }
  }

  return sourcesPassed >= (skill.output?.binaryValidation?.min || 1);
}

export function computeGradePreview(tesseractModule, scoresByScaleId) {
  const skillResults = (tesseractModule.skills || []).map(skill => ({
    name: skill.name,
    tags: skill.tags || [],
    flagOnly: skill.flagOnly || false,
    validated: evaluateSkill(skill, scoresByScaleId),
  }));

  const validatedSkills = skillResults.filter(s => s.validated && !s.flagOnly);
  const totalValidated = validatedSkills.length;

  const tagCounts = {};
  for (const skill of validatedSkills) {
    for (const tag of skill.tags) {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    }
  }

  function meetsRequirements(req) {
    if (!req) return false;
    if (req.numberOfSkills?.min && totalValidated < req.numberOfSkills.min) return false;
    if (req.numberOfSkillsWithTags?.length) {
      for (const t of req.numberOfSkillsWithTags) {
        if ((tagCounts[t.tag] || 0) < t.min) return false;
      }
    }
    return true;
  }

  let letterGrade = 'Echec';
  const gradation = tesseractModule.gradation || {};
  for (const letter of ['A', 'B', 'C', 'D']) {
    const req = gradation[letter];
    if (!req) continue;
    if (req.atLeastOneOf?.length) {
      if (req.atLeastOneOf.some(sub => meetsRequirements(sub)) || meetsRequirements(req)) {
        letterGrade = letter;
        break;
      }
      continue;
    }
    if (meetsRequirements(req)) {
      letterGrade = letter;
      break;
    }
  }

  const ghostSkills = tesseractModule.flags?.ghost?.skillsFailed || [];
  const ghost = ghostSkills.some(name => {
    const sr = skillResults.find(s => s.name === name);
    return sr && !sr.validated;
  });

  return {
    letterGrade,
    skillsValidated: totalValidated,
    totalSkills: skillResults.filter(s => !s.flagOnly).length,
    ghost,
    skillResults,
  };
}
