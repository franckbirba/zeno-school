/**
 * Convert campus events Excel file → CSV for Zeno import
 *
 * Parses the "GRAND PLANNING" sheet which is a calendar grid:
 *   - Each month has a column block: day#, day-name, then event columns
 *   - Rows 3-34 represent days 1-31 of each month
 *   - Multi-day events use merged cells spanning multiple rows
 *
 * Usage: node scripts/convert-events-xlsx-to-csv.cjs
 *
 * Reads:   "Agenda des évènements  du Campus 2025-2026.xlsx"
 * Outputs: "output/events-import.csv"
 */

const XLSX = require('xlsx');
const fs = require('fs');
const path = require('path');

// ── Month definitions ────────────────────────────────────────────────────
// Each month: { name, year, dayCol, nextMonthCol }
// dayCol = column index for day numbers; event data cols go from dayCol+2 to nextMonthCol-1
const MONTHS = [
  { name: 'AOÛT',     year: 2025, month: 8,  dayCol: 2,  nextCol: 8 },
  { name: 'SEPTEMBRE',year: 2025, month: 9,  dayCol: 8,  nextCol: 14 },
  { name: 'OCTOBRE',  year: 2025, month: 10, dayCol: 14, nextCol: 20 },
  { name: 'NOVEMBRE', year: 2025, month: 11, dayCol: 20, nextCol: 29 },
  { name: 'DECEMBRE', year: 2025, month: 12, dayCol: 29, nextCol: 37 },
  { name: 'JANVIER',  year: 2026, month: 1,  dayCol: 37, nextCol: 45 },
  { name: 'FEVRIER',  year: 2026, month: 2,  dayCol: 45, nextCol: 52 },
  { name: 'MARS',     year: 2026, month: 3,  dayCol: 52, nextCol: 60 },
  { name: 'AVRIL',    year: 2026, month: 4,  dayCol: 60, nextCol: 67 },
  { name: 'MAI',      year: 2026, month: 5,  dayCol: 67, nextCol: 73 },
  { name: 'JUIN',     year: 2026, month: 6,  dayCol: 73, nextCol: 79 },
  { name: 'JUILLET',  year: 2026, month: 7,  dayCol: 79, nextCol: 87 },
  { name: 'AOUT',     year: 2026, month: 8,  dayCol: 87, nextCol: 93 },
];

// Row offset: row 3 = day 1, row 4 = day 2, etc.
const DAY_ROW_OFFSET = 3; // dayNumber = rowIndex - 2; rowIndex = dayNumber + 2

// ── Helpers ──────────────────────────────────────────────────────────────

function formatDate(year, month, day) {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function isValidDay(year, month, day) {
  if (day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCMonth() === month - 1;
}

function cleanEventName(raw) {
  if (!raw) return '';
  return String(raw)
    .replace(/\r?\n/g, ' ')   // newlines → spaces
    .replace(/\s+/g, ' ')      // collapse whitespace
    .trim();
}

// Guess event type from name keywords
function guessType(name) {
  const lower = name.toLowerCase();
  if (lower.includes('piscine') || lower.includes('petit bain') || lower.includes('bootcamp') || lower.includes('boot camp'))
    return 'workshop';
  if (lower.includes('hackathon')) return 'hackathon';
  if (lower.includes('job fair') || lower.includes('career') || lower.includes('jobfair'))
    return 'career';
  if (lower.includes('wei') || lower.includes('afterwork') || lower.includes('barbecue') ||
      lower.includes('soirée') || lower.includes('team building') || lower.includes('teambuilding') ||
      lower.includes('i love epitech') || lower.includes('sortie') || lower.includes('chill') ||
      lower.includes('vacances') || lower.includes('voyage'))
    return 'social';
  if (lower.includes('talk') || lower.includes('conférence') || lower.includes('conference') ||
      lower.includes('masterclass') || lower.includes('restitution') || lower.includes('amphi') ||
      lower.includes('présentation') || lower.includes('presentation'))
    return 'conference';
  if (lower.includes('atelier') || lower.includes('workshop') || lower.includes('formation') ||
      lower.includes('english') || lower.includes('coding') || lower.includes('maker week') ||
      lower.includes('discovery week'))
    return 'workshop';
  if (lower.includes('réunion') || lower.includes('reunion') || lower.includes('délégué') ||
      lower.includes('kick-off') || lower.includes('kick off') || lower.includes('kickoff'))
    return 'meeting';
  if (lower.includes('foire') || lower.includes('jpo') || lower.includes('salon'))
    return 'career';
  if (lower.includes('visite')) return 'conference';
  if (lower.includes('stage') || lower.includes('eip') || lower.includes('ecp') ||
      lower.includes('soutenance'))
    return 'workshop';
  if (lower.includes('élection') || lower.includes('election') || lower.includes('don de sang'))
    return 'social';
  if (lower.includes('summer camp') || lower.includes('camp')) return 'workshop';
  return 'meeting';
}

function computeStatus(year, month, day) {
  const eventDate = new Date(Date.UTC(year, month - 1, day));
  return eventDate < new Date() ? 'completed' : 'published';
}

function escapeCSV(val) {
  if (val == null) return '';
  const str = String(val).replace(/\r?\n/g, ' ').trim();
  if (str.includes(';') || str.includes('"')) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

// ── Main: Parse GRAND PLANNING grid ──────────────────────────────────────

const wb = XLSX.readFile(path.join(__dirname, '..', 'Agenda des évènements  du Campus 2025-2026.xlsx'));
const sheet = wb.Sheets['GRAND PLANNING'];

// Build merge map: for each cell address → { startRow, endRow, startCol, endCol, value }
const mergeMap = new Map(); // key = "r,c" → merge info
if (sheet['!merges']) {
  for (const m of sheet['!merges']) {
    const startCell = sheet[XLSX.utils.encode_cell(m.s)];
    const value = startCell ? startCell.v : null;
    if (!value) continue; // Skip empty merges
    // Register the merge for all cells in range
    for (let r = m.s.r; r <= m.e.r; r++) {
      for (let c = m.s.c; c <= m.e.c; c++) {
        mergeMap.set(`${r},${c}`, {
          startRow: m.s.r,
          endRow: m.e.r,
          startCol: m.s.c,
          endCol: m.e.c,
          value: value,
        });
      }
    }
  }
}

// Get cell value, considering merges
function getCellValue(r, c) {
  // First check direct cell
  const addr = XLSX.utils.encode_cell({ r, c });
  const cell = sheet[addr];
  if (cell && cell.v != null && cell.v !== '') return cell.v;
  // Then check merges
  const merge = mergeMap.get(`${r},${c}`);
  if (merge) return merge.value;
  return null;
}

// Get merge range for a cell (if it's part of a merge)
function getMergeRange(r, c) {
  return mergeMap.get(`${r},${c}`) || null;
}

// Collect all events
// Use a dedup set to avoid duplicate events from merged cells
const eventSet = new Map(); // key = "name|startDate|endDate" → event obj

for (const monthDef of MONTHS) {
  const { year, month, dayCol, nextCol } = monthDef;
  const eventColStart = dayCol + 2; // Skip day# and day-name columns
  const eventColEnd = nextCol - 1;

  // Also check row 2 (banner row) for long-running events
  for (let col = dayCol; col <= eventColEnd; col++) {
    const bannerMerge = getMergeRange(2, col);
    if (bannerMerge && bannerMerge.startCol === col) {
      // This is the start of a banner event — spans entire month
      const name = cleanEventName(bannerMerge.value);
      if (name) {
        const startDay = 1;
        const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
        const endDay = daysInMonth;
        const key = `${name}|${formatDate(year, month, startDay)}|${formatDate(year, month, endDay)}`;
        if (!eventSet.has(key)) {
          eventSet.set(key, {
            name,
            startDate: formatDate(year, month, startDay),
            endDate: formatDate(year, month, endDay),
            type: guessType(name),
            status: computeStatus(year, month, endDay),
          });
        }
      }
    }
  }

  // Scan event data columns for each day (rows 3-34 = days 1-32)
  for (let row = DAY_ROW_OFFSET; row <= 34; row++) {
    const day = row - DAY_ROW_OFFSET + 1;
    if (!isValidDay(year, month, day)) continue;

    for (let col = eventColStart; col <= eventColEnd; col++) {
      const merge = getMergeRange(row, col);
      const directCell = sheet[XLSX.utils.encode_cell({ r: row, c: col })];
      const hasDirectValue = directCell && directCell.v != null && String(directCell.v).trim() !== '';

      if (merge) {
        // This cell is part of a merged range
        const name = cleanEventName(merge.value);
        if (!name) continue;

        // Calculate start/end days from merge row range
        const startDay = merge.startRow - DAY_ROW_OFFSET + 1;
        const endDay = merge.endRow - DAY_ROW_OFFSET + 1;

        // Validate days
        const validStart = isValidDay(year, month, startDay) ? startDay : 1;
        const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
        const validEnd = isValidDay(year, month, endDay) ? endDay : daysInMonth;

        const key = `${name}|${formatDate(year, month, validStart)}|${formatDate(year, month, validEnd)}`;
        if (!eventSet.has(key)) {
          eventSet.set(key, {
            name,
            startDate: formatDate(year, month, validStart),
            endDate: formatDate(year, month, validEnd),
            type: guessType(name),
            status: computeStatus(year, month, validEnd),
          });
        }
      } else if (hasDirectValue) {
        // Single-day event (no merge)
        const raw = directCell.v;
        // Skip if it's a number (day number) or single letter (day name)
        if (typeof raw === 'number') continue;
        if (typeof raw === 'string' && raw.trim().length <= 2) continue;

        const name = cleanEventName(raw);
        if (!name) continue;

        const key = `${name}|${formatDate(year, month, day)}|${formatDate(year, month, day)}`;
        if (!eventSet.has(key)) {
          eventSet.set(key, {
            name,
            startDate: formatDate(year, month, day),
            endDate: formatDate(year, month, day),
            type: guessType(name),
            status: computeStatus(year, month, day),
          });
        }
      }
    }
  }
}

// ── Intelligent hour mapping ─────────────────────────────────────────────
// Rules (from user):
//   Multi-day events:              08:00 - 18:00
//   Single-day workshop/atelier:   09:00 - 12:00
//   Single-day meeting/reunion:    10:00 - 12:00
//   Career full-day (Job Fair/JPO/Foire): 09:00 - 17:00
//   Conference/Talk/Visite:        14:00 - 16:00
//   Afterwork (always):            18:00 - 20:00
//   Social single-day:             18:00 - 20:00
//   Hackathon:                     09:00 - 18:00

function getHours(event) {
  const isMultiDay = event.startDate !== event.endDate;
  const lower = event.name.toLowerCase();

  // Afterwork is always evening, regardless of type
  if (lower.includes('afterwork')) return { start: '18:00', end: '20:00' };

  // Multi-day events → full working day
  if (isMultiDay) return { start: '08:00', end: '18:00' };

  // Single-day — by type + name keywords
  switch (event.type) {
    case 'workshop':
      return { start: '09:00', end: '12:00' };

    case 'meeting':
      return { start: '10:00', end: '12:00' };

    case 'career':
      // Job Fair, JPO, Foire = full day
      if (lower.includes('job fair') || lower.includes('jobfair') ||
          lower.includes('jpo') || lower.includes('foire') || lower.includes('salon'))
        return { start: '09:00', end: '17:00' };
      // Career talk etc = afternoon
      return { start: '14:00', end: '16:00' };

    case 'conference':
      // Masterclass, Talk, Visite, Présentation = afternoon
      return { start: '14:00', end: '16:00' };

    case 'social':
      // Soirée, barbecue, chill = evening
      return { start: '18:00', end: '20:00' };

    case 'hackathon':
      return { start: '09:00', end: '18:00' };

    default:
      return { start: '18:00', end: '20:00' };
  }
}

// Sort events by start date
const events = [...eventSet.values()].sort((a, b) => a.startDate.localeCompare(b.startDate));

// Build CSV
const HEADERS = ['Nom', 'Description', 'Type', 'Date Debut', 'Date Fin', 'Heure Debut', 'Heure Fin', 'Lieu', 'Capacite', 'Organisateur', 'Statut'];

const csvRows = events.map(e => {
  const hours = getHours(e);
  return [
    escapeCSV(e.name),
    '',                       // No description in calendar grid
    escapeCSV(e.type),
    e.startDate,
    e.endDate,
    hours.start,
    hours.end,
    'EPITECH',                // Default location
    '',                       // No capacity in grid
    '',                       // No organizer in grid
    escapeCSV(e.status),
  ].join(';');
});

const csv = '\uFEFF' + HEADERS.join(';') + '\n' + csvRows.join('\n') + '\n';

// Output
const outDir = path.join(__dirname, '..', 'output');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'events-import.csv');
fs.writeFileSync(outPath, csv, 'utf-8');

console.log(`Done! ${events.length} events extracted from GRAND PLANNING.`);
console.log(`Output: ${outPath}`);

// Stats
console.log('\nType distribution:');
const typeCounts = {};
events.forEach(e => { typeCounts[e.type] = (typeCounts[e.type] || 0) + 1; });
Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`  ${type}: ${count}`);
});

console.log('\nStatus distribution:');
const statusCounts = {};
events.forEach(e => { statusCounts[e.status] = (statusCounts[e.status] || 0) + 1; });
Object.entries(statusCounts).sort((a, b) => b[1] - a[1]).forEach(([st, count]) => {
  console.log(`  ${st}: ${count}`);
});

console.log('\nDate range:');
console.log(`  First: ${events[0]?.startDate}`);
console.log(`  Last:  ${events[events.length - 1]?.startDate}`);

// Hour distribution
console.log('\nHour slots:');
const hourCounts = {};
events.forEach(e => {
  const h = getHours(e);
  const slot = `${h.start} - ${h.end}`;
  hourCounts[slot] = (hourCounts[slot] || 0) + 1;
});
Object.entries(hourCounts).sort((a, b) => b[1] - a[1]).forEach(([slot, count]) => {
  console.log(`  ${slot}: ${count}`);
});

// Show sample events per hour slot
console.log('\nSample events per hour slot:');
const slotSamples = {};
events.forEach(e => {
  const h = getHours(e);
  const slot = `${h.start} - ${h.end}`;
  if (!slotSamples[slot]) slotSamples[slot] = [];
  if (slotSamples[slot].length < 3) slotSamples[slot].push(e.name);
});
Object.entries(slotSamples).forEach(([slot, names]) => {
  console.log(`  ${slot}:`);
  names.forEach(n => console.log(`    - ${n}`));
});
