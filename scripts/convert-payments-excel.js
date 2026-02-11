/**
 * Convert Excel payment files to standardized CSV format
 *
 * Usage:
 *   node scripts/convert-payments-excel.js [--output=./output]
 *
 * Output:
 *   - payment-balances.csv  (summary of all student balances)
 *   - payment-transactions.csv (individual payments with estimated dates)
 */
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

// Configuration
const FILES = [
  {
    path: '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de Coding Academy.xlsx',
    program: 'coding',
  },
  {
    path: '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de Bachelor.xlsx',
    program: 'bachelor',
  },
  {
    path: '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de MSC.xlsx',
    program: 'msc',
  },
  {
    path: '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de PRE MSC.xlsx',
    program: 'premsc',
  },
];

// Scholarship status mapping
const SCHOLARSHIP_MAP = {
  'non boursier': 'non_boursier',
  'non-boursier': 'non_boursier',
  inscrit: 'non_boursier',
  'boursier sèmè city 100%': 'boursier_100',
  'boursier sèmè city 75%': 'boursier_75',
  'boursier sèmè city 50%': 'boursier_50',
  'boursier epitech bénin 100%': 'boursier_100',
  'boursier epitech bénin 75%': 'boursier_75',
  'boursier epitech bénin 50%': 'boursier_50',
  'boursier 100%': 'boursier_100',
  'boursier 75%': 'boursier_75',
  'boursier 50%': 'boursier_50',
  boursier: 'boursier_100',
  alternant: 'alternant',
  abandon: 'abandoned',
};

// Extract academic year from promotion/sheet name
function extractAcademicYear(sheetName, program) {
  // Patterns like "PROMO 2025", "Master 2024", "OCTOBRE 2020"
  const yearMatch = sheetName.match(/(\d{4})/);
  if (!yearMatch) return null;

  const year = parseInt(yearMatch[1]);

  // For Bachelor promos, the year is graduation year
  // Academic year is typically year-1 to year
  if (sheetName.includes('PROMO') || sheetName.includes('Master')) {
    // Current academic year calculation
    const gradYear = year;
    // Assuming 3-year bachelor or 2-year master
    return `${gradYear - 1}-${gradYear}`;
  }

  // For date-based sheets (OCTOBRE 2020, JUIN 2023)
  const months = ['JANVIER', 'FEVRIER', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUILLET', 'AOUT', 'SEPTEMBRE', 'OCTOBRE', 'NOVEMBRE', 'DECEMBRE'];
  const monthMatch = months.find(m => sheetName.toUpperCase().includes(m));
  if (monthMatch) {
    const monthIndex = months.indexOf(monthMatch);
    // Academic year starts in September
    if (monthIndex >= 8) { // Sept-Dec
      return `${year}-${year + 1}`;
    } else { // Jan-Aug
      return `${year - 1}-${year}`;
    }
  }

  return `${year - 1}-${year}`;
}

// Normalize scholarship status
function normalizeScholarshipStatus(status) {
  if (!status) return 'non_boursier';
  if (typeof status !== 'string') return 'non_boursier';
  const normalized = status.toLowerCase().trim();

  // Check direct mapping
  if (SCHOLARSHIP_MAP[normalized]) {
    return SCHOLARSHIP_MAP[normalized];
  }

  // Check partial matches
  for (const [key, value] of Object.entries(SCHOLARSHIP_MAP)) {
    if (normalized.includes(key)) {
      return value;
    }
  }

  // Check for sponsored
  if (normalized.includes('financé par') || normalized.includes('finance par')) {
    return 'sponsored';
  }

  return 'non_boursier';
}

// Extract scholarship provider
function extractScholarshipProvider(status) {
  if (!status || typeof status !== 'string') return null;
  const lower = status.toLowerCase();

  if (lower.includes('sèmè city') || lower.includes('seme city')) {
    return 'Sèmè City';
  }
  if (lower.includes('epitech bénin') || lower.includes('epitech benin')) {
    return 'Epitech Bénin';
  }
  if (lower.includes('financé par')) {
    const match = status.match(/financé par (.+)/i);
    if (match) return match[1].trim();
  }
  return null;
}

// Clean student name
function cleanStudentName(name) {
  if (!name || typeof name !== 'string') return null;
  return name.trim().replace(/\s+/g, ' ');
}

// Parse a number value (handles strings, numbers, empty)
function parseNumber(value) {
  if (value === null || value === undefined || value === '') return 0;
  if (typeof value === 'number') return value;
  const parsed = parseFloat(String(value).replace(/[^\d.-]/g, ''));
  return isNaN(parsed) ? 0 : parsed;
}

// Find the header row and column indices
function findHeaders(data) {
  for (let rowIdx = 0; rowIdx < Math.min(10, data.length); rowIdx++) {
    const row = data[rowIdx];
    if (!row) continue;

    const rowStr = row.map(c => String(c || '').toLowerCase()).join('|');

    // Look for student name column
    if (rowStr.includes('nom') && (rowStr.includes('prénom') || rowStr.includes('prenom') || rowStr.includes('étudiant'))) {
      const headers = {};
      row.forEach((cell, colIdx) => {
        const cellStr = String(cell || '').toLowerCase();
        if (cellStr.includes('nom') && (cellStr.includes('prénom') || cellStr.includes('prenom') || cellStr.includes('étudiant'))) {
          headers.nameCol = colIdx;
        }
        if (cellStr === 'statut' || cellStr === 'modalité' || cellStr === 'modalite') {
          headers.statusCol = colIdx;
        }
        if (cellStr.includes('classe')) {
          headers.classCol = colIdx;
        }
        if (cellStr === 'pc') {
          headers.pcCol = colIdx;
        }
        if (cellStr.includes('total') && cellStr.includes('pay')) {
          headers.totalPaidCol = colIdx;
        }
        if (cellStr.includes('reste') && cellStr.includes('pay')) {
          headers.balanceCol = colIdx;
        }
        // Detect versement columns
        if (cellStr.includes('versement')) {
          const num = cellStr.match(/\d+/);
          if (num) {
            if (!headers.versementCols) headers.versementCols = {};
            headers.versementCols[parseInt(num[0])] = colIdx;
          }
        }
      });
      headers.rowIdx = rowIdx;
      return headers;
    }
  }
  return null;
}

// Extract total due from headers or data
function extractTotalDue(data, headers) {
  // Look for a column header that is just a number (like "2650000")
  const headerRow = data[headers.rowIdx];
  for (let i = 0; i < headerRow.length; i++) {
    const val = headerRow[i];
    if (typeof val === 'number' && val > 100000) {
      return val;
    }
  }
  return null;
}

// Process a single sheet
function processSheet(workbook, sheetName, program) {
  const sheet = workbook.Sheets[sheetName];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  // Skip certain sheets
  const skipSheets = ['statut', 'feuil', 'sheet', 'recapitulatif', 'rappel', 'liste des', 'bourses', 'tek 1 aj', 'tek naj', 'abandons'];
  if (skipSheets.some(s => sheetName.toLowerCase().includes(s))) {
    return { balances: [], transactions: [] };
  }

  // Skip NAJ sheets (these are summary/follow-up sheets)
  if (sheetName.toLowerCase().includes('naj')) {
    return { balances: [], transactions: [] };
  }

  const headers = findHeaders(data);
  if (!headers || headers.nameCol === undefined) {
    console.log(`  Skipping ${sheetName}: No valid headers found`);
    return { balances: [], transactions: [] };
  }

  const academicYear = extractAcademicYear(sheetName, program);
  const defaultTotalDue = extractTotalDue(data, headers);

  const balances = [];
  const transactions = [];

  // Process data rows
  for (let rowIdx = headers.rowIdx + 1; rowIdx < data.length; rowIdx++) {
    const row = data[rowIdx];
    const studentName = cleanStudentName(row[headers.nameCol]);

    if (!studentName) continue;

    // Skip total/summary rows
    if (studentName.toLowerCase().includes('total')) continue;

    const status = headers.statusCol !== undefined ? row[headers.statusCol] : '';
    const scholarshipStatus = normalizeScholarshipStatus(status);
    const scholarshipProvider = extractScholarshipProvider(status);
    const totalPaid = headers.totalPaidCol !== undefined ? parseNumber(row[headers.totalPaidCol]) : 0;
    const balance = headers.balanceCol !== undefined ? parseNumber(row[headers.balanceCol]) : 0;
    const pcOption = headers.pcCol !== undefined ? row[headers.pcCol] : '';
    const studentClass = headers.classCol !== undefined ? row[headers.classCol] : '';

    // Calculate total due
    let totalDue = defaultTotalDue || 0;
    if (balance !== 0 || totalPaid !== 0) {
      // If we have balance and totalPaid, calculate totalDue
      if (balance >= 0) {
        totalDue = totalPaid + balance;
      } else {
        // Negative balance means overpayment
        totalDue = totalPaid + balance; // balance is negative
      }
    }

    // For boursiers with 0 paid, total due is 0
    if (scholarshipStatus === 'boursier_100' && totalPaid === 0) {
      totalDue = 0;
    }

    // Build balance record
    const balanceRecord = {
      studentName,
      program,
      promotion: sheetName,
      academicYear,
      scholarshipStatus,
      scholarshipProvider: scholarshipProvider || '',
      totalDue,
      totalPaid,
      balance,
      pcOption: pcOption || '',
      studentClass: studentClass || '',
      notes: status || '',
    };
    balances.push(balanceRecord);

    // Extract individual payments (versements)
    if (headers.versementCols) {
      Object.entries(headers.versementCols)
        .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
        .forEach(([num, colIdx]) => {
          const amount = parseNumber(row[colIdx]);
          if (amount > 0) {
            // Estimate payment date based on versement number and academic year
            let paymentDate = '';
            if (academicYear) {
              const [startYear] = academicYear.split('-').map(Number);
              // Estimate: V1=Sept, V2=Dec, V3=Feb, etc.
              const monthOffsets = [8, 11, 1, 3, 5, 7, 9, 11, 1, 3]; // 0-indexed months
              const monthOffset = monthOffsets[parseInt(num) - 1] || 0;
              const year = monthOffset < 8 ? startYear + 1 : startYear;
              const month = String(monthOffset + 1).padStart(2, '0');
              paymentDate = `${year}-${month}-15`; // Estimate mid-month
            }

            transactions.push({
              studentName,
              program,
              promotion: sheetName,
              academicYear,
              paymentDate,
              amount,
              paymentNumber: parseInt(num),
              paymentMethod: 'inconnu',
              reference: '',
              notes: `Versement ${num}`,
            });
          }
        });
    }
  }

  console.log(`  ${sheetName}: ${balances.length} students, ${transactions.length} payments`);
  return { balances, transactions };
}

// Convert array of objects to CSV string
function toCSV(data, columns) {
  if (data.length === 0) return '';

  const header = columns.join(',');
  const rows = data.map(row =>
    columns.map(col => {
      const val = row[col];
      if (val === null || val === undefined) return '';
      const str = String(val);
      // Quote if contains comma, newline, or quotes
      if (str.includes(',') || str.includes('\n') || str.includes('"')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    }).join(',')
  );

  return [header, ...rows].join('\n');
}

// Main function
async function main() {
  const outputDir = process.argv.find(a => a.startsWith('--output='))?.split('=')[1] || './output';

  // Create output directory
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const allBalances = [];
  const allTransactions = [];

  console.log('Processing payment files...\n');

  for (const fileConfig of FILES) {
    if (!fs.existsSync(fileConfig.path)) {
      console.log(`File not found: ${fileConfig.path}`);
      continue;
    }

    console.log(`\nProcessing: ${path.basename(fileConfig.path)}`);
    console.log(`Program: ${fileConfig.program}`);

    const workbook = XLSX.readFile(fileConfig.path);

    for (const sheetName of workbook.SheetNames) {
      const { balances, transactions } = processSheet(workbook, sheetName, fileConfig.program);
      allBalances.push(...balances);
      allTransactions.push(...transactions);
    }
  }

  // Remove duplicates from balances (keep latest for same student+promotion)
  const balanceMap = new Map();
  allBalances.forEach(b => {
    const key = `${b.studentName}|${b.program}|${b.promotion}`;
    // Keep if new or if this one has more data
    if (!balanceMap.has(key) || b.totalPaid > (balanceMap.get(key)?.totalPaid || 0)) {
      balanceMap.set(key, b);
    }
  });
  const uniqueBalances = Array.from(balanceMap.values());

  // Write balance CSV
  const balanceColumns = [
    'studentName', 'program', 'promotion', 'academicYear',
    'scholarshipStatus', 'scholarshipProvider', 'totalDue', 'totalPaid',
    'balance', 'pcOption', 'studentClass', 'notes'
  ];
  const balanceCSV = toCSV(uniqueBalances, balanceColumns);
  const balancePath = path.join(outputDir, 'payment-balances.csv');
  fs.writeFileSync(balancePath, balanceCSV, 'utf8');
  console.log(`\nWrote ${uniqueBalances.length} balance records to ${balancePath}`);

  // Write transactions CSV
  const transactionColumns = [
    'studentName', 'program', 'promotion', 'academicYear',
    'paymentDate', 'amount', 'paymentNumber', 'paymentMethod',
    'reference', 'notes'
  ];
  const transactionCSV = toCSV(allTransactions, transactionColumns);
  const transactionPath = path.join(outputDir, 'payment-transactions.csv');
  fs.writeFileSync(transactionPath, transactionCSV, 'utf8');
  console.log(`Wrote ${allTransactions.length} transaction records to ${transactionPath}`);

  // Print summary
  console.log('\n=== SUMMARY ===');
  console.log(`Total students: ${uniqueBalances.length}`);
  console.log(`Total payments: ${allTransactions.length}`);

  // By program
  const byProgram = {};
  uniqueBalances.forEach(b => {
    if (!byProgram[b.program]) byProgram[b.program] = { students: 0, totalPaid: 0, balance: 0 };
    byProgram[b.program].students++;
    byProgram[b.program].totalPaid += b.totalPaid;
    byProgram[b.program].balance += b.balance;
  });

  console.log('\nBy program:');
  Object.entries(byProgram).forEach(([prog, stats]) => {
    console.log(`  ${prog}: ${stats.students} students, ${stats.totalPaid.toLocaleString()} FCFA paid, ${stats.balance.toLocaleString()} FCFA due`);
  });

  // Scholarship breakdown
  const byScholarship = {};
  uniqueBalances.forEach(b => {
    if (!byScholarship[b.scholarshipStatus]) byScholarship[b.scholarshipStatus] = 0;
    byScholarship[b.scholarshipStatus]++;
  });

  console.log('\nBy scholarship status:');
  Object.entries(byScholarship).forEach(([status, count]) => {
    console.log(`  ${status}: ${count} students`);
  });
}

main().catch(err => {
  console.error('Error:', err);
  process.exit(1);
});
