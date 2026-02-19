/**
 * Parse import field label to extract metadata about field type and allowed values.
 *
 * Detected patterns from label text:
 * - "Label : val1, val2, val3"      → enum (pick one)
 * - "Label (val1, val2, val3)"      → enum (pick one)
 * - "Label (oui/non)"              → boolean
 * - "Label (separees par virgules)" → array (comma-separated)
 * - "Label (separes par |)"        → array (pipe-separated)
 * - "Label (YYYY-MM-DD)"           → date format hint
 * - "Label (HH:MM)"               → time format hint
 *
 * Also respects explicit `fieldType` from the config field object:
 * - fieldType: 'enum'   → with field.options array
 * - fieldType: 'array'  → multiple values (comma-separated by default)
 * - fieldType: 'chips'  → free-text tags (InputChips in forms)
 * - fieldType: 'boolean' → oui/non
 */
export function parseFieldMeta(field) {
  const label = field.label || '';

  // Explicit fieldType takes priority
  if (field.fieldType) {
    // For enum with explicit fieldType, still try to extract clean description
    if (field.fieldType === 'enum') {
      const cleanDesc = extractDescription(label);
      return {
        type: 'enum',
        description: cleanDesc || label,
        options: field.options || extractEnumOptions(label) || [],
      };
    }
    return {
      type: field.fieldType,
      description: label,
      options: field.options || [],
      separator: field.separator || ',',
    };
  }

  // Pattern: "Label : val1, val2, val3"
  const colonMatch = label.match(/^(.+?)\s*:\s*(.+)$/);
  if (colonMatch) {
    const desc = colonMatch[1].trim();
    const values = colonMatch[2].split(',').map(v => v.trim()).filter(Boolean);
    if (values.length >= 2) {
      return { type: 'enum', description: desc, options: values };
    }
  }

  // Pattern: "Label (content)"
  const parenMatch = label.match(/^(.+?)\s*\((.+?)\)\s*$/);
  if (parenMatch) {
    const desc = parenMatch[1].trim();
    const content = parenMatch[2].trim();

    // Boolean: (oui/non)
    if (/^oui\s*\/\s*non$/i.test(content)) {
      return { type: 'boolean', description: desc, options: ['oui', 'non'] };
    }

    // Array separator: (separees par virgules) / (separes par |)
    if (/separ[eé]e?s?\s+par\s+/i.test(content)) {
      const sepMatch = content.match(/separ[eé]e?s?\s+par\s+(.+)/i);
      const sep = sepMatch ? sepMatch[1].trim() : ',';
      const separator = sep === 'virgules' || sep === 'virgule' ? ',' : sep;
      return { type: 'array', description: desc, separator };
    }

    // Date/time format: (YYYY-MM-DD) or (HH:MM)
    if (/^[YMDHhymd\-\/:]+$/.test(content)) {
      return { type: 'text', description: desc, format: content };
    }

    // Enum values: (val1, val2, val3) — at least 2 values
    const values = content.split(',').map(v => v.trim()).filter(Boolean);
    if (values.length >= 2) {
      return { type: 'enum', description: desc, options: values };
    }
  }

  // Default: plain text
  return { type: 'text', description: label, options: [] };
}

/** Try to extract a clean description from a label with embedded enum values */
function extractDescription(label) {
  const colonMatch = label.match(/^(.+?)\s*:\s*.+$/);
  if (colonMatch) return colonMatch[1].trim();
  const parenMatch = label.match(/^(.+?)\s*\(.+?\)\s*$/);
  if (parenMatch) return parenMatch[1].trim();
  return null;
}

/** Try to extract enum options from a label */
function extractEnumOptions(label) {
  const colonMatch = label.match(/^.+?\s*:\s*(.+)$/);
  if (colonMatch) {
    const vals = colonMatch[1].split(',').map(v => v.trim()).filter(Boolean);
    if (vals.length >= 2) return vals;
  }
  const parenMatch = label.match(/^.+?\s*\((.+?)\)\s*$/);
  if (parenMatch) {
    const vals = parenMatch[1].split(',').map(v => v.trim()).filter(Boolean);
    if (vals.length >= 2) return vals;
  }
  return null;
}
