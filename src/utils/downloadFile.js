/**
 * Centralized file download utilities
 * Replaces 9+ copy-pasted Blob/URL/anchor patterns across the codebase
 */

/**
 * Download text content as a file
 * @param {string} content - Raw text content
 * @param {string} filename - Download filename
 * @param {string} [mimeType='text/csv;charset=utf-8;'] - MIME type
 */
export function downloadTextFile(content, filename, mimeType = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Download CSV content with UTF-8 BOM (for Excel compatibility)
 * @param {string} content - CSV string (BOM added automatically if missing)
 * @param {string} filename - Download filename
 */
export function downloadCSV(content, filename) {
  const withBom = content.startsWith('\uFEFF') ? content : `\uFEFF${content}`;
  downloadTextFile(withBom, filename, 'text/csv;charset=utf-8;');
}

/**
 * Download JSON data as a file
 * @param {string|object} data - JSON string or object (auto-stringified)
 * @param {string} filename - Download filename
 */
export function downloadJSON(data, filename) {
  const content = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
  downloadTextFile(content, filename, 'application/json;charset=utf-8;');
}
