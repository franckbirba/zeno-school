/**
 * Escapes special RegExp characters in a string to prevent ReDoS attacks.
 * Use this whenever building a RegExp from user input.
 *
 * @param {string} string - The raw user input
 * @returns {string} The escaped string safe for use in new RegExp()
 */
export function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export default escapeRegex;
