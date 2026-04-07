/**
 * skillMatch — Shared skill matching logic.
 *
 * Matches skills using case-insensitive exact match, not substring.
 * "Go" should NOT match "MongoDB".
 * "React" should match "react" and "React.js" should match "React".
 *
 * Strategy: normalize both strings, then check if either equals the other
 * OR if one is a prefix of the other followed by a non-alphanumeric char
 * (e.g. "React" matches "React.js" but "Go" does NOT match "MongoDB").
 */

/**
 * Check if two skill strings are a meaningful match.
 * @param {string} a - First skill (lowercase)
 * @param {string} b - Second skill (lowercase)
 * @returns {boolean}
 */
export function skillsMatch(a, b) {
  if (!a || !b) return false;
  // Exact match
  if (a === b) return true;
  // One is a word-boundary prefix of the other
  // e.g. "react" matches "react.js", "node" matches "node.js"
  // but "go" does NOT match "mongodb"
  if (a.length < 2 || b.length < 2) return a === b; // very short strings → exact only
  const longer = a.length >= b.length ? a : b;
  const shorter = a.length < b.length ? a : b;
  if (!longer.startsWith(shorter)) return false;
  // The char after the shorter must be non-alphanumeric (word boundary)
  const nextChar = longer[shorter.length];
  return !nextChar || /[^a-z0-9]/.test(nextChar);
}

/**
 * Score how many of the required skills match the candidate's skills.
 * @param {string[]} requirements - Required skills (from job offer)
 * @param {string[]} candidateSkills - Candidate's skills
 * @returns {{ matched: string[], score: number }}
 */
export function scoreSkillMatch(requirements, candidateSkills) {
  const normReqs = requirements.map(r => r.toLowerCase().trim()).filter(Boolean);
  const normSkills = candidateSkills.map(s => s.toLowerCase().trim()).filter(Boolean);

  if (normReqs.length === 0) return { matched: [], score: 0 };

  const matched = normReqs.filter(req =>
    normSkills.some(sk => skillsMatch(req, sk))
  );

  return {
    matched,
    score: Math.round((matched.length / normReqs.length) * 100),
  };
}
