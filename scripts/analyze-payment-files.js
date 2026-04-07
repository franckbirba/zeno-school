/**
 * Script to analyze payment Excel files and understand their structure
 */
import XLSX from 'xlsx';
import fs from 'fs';
import path from 'path';

const FILES = [
  '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de Coding Academy.xlsx',
  '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de Bachelor.xlsx',
  '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de MSC.xlsx',
  '/Users/franckbirba/Documents/AEIG/Etat de paiement des frais de scolarité de PRE MSC.xlsx',
];

function analyzeFile(filePath) {
  console.log('\n' + '='.repeat(80));
  console.log(`FILE: ${path.basename(filePath)}`);
  console.log('='.repeat(80));

  const workbook = XLSX.readFile(filePath);

  console.log(`\nSheets: ${workbook.SheetNames.join(', ')}`);

  workbook.SheetNames.forEach(sheetName => {
    console.log(`\n--- Sheet: ${sheetName} ---`);
    const sheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

    if (data.length === 0) {
      console.log('  (empty sheet)');
      return;
    }

    // Find header row (usually first non-empty row with multiple columns)
    let headerRowIndex = 0;
    for (let i = 0; i < Math.min(10, data.length); i++) {
      const row = data[i];
      const nonEmptyCells = row.filter(cell => cell !== '').length;
      if (nonEmptyCells >= 3) {
        headerRowIndex = i;
        break;
      }
    }

    const headers = data[headerRowIndex];
    console.log(`\nHeaders (row ${headerRowIndex + 1}):`);
    headers.forEach((h, i) => {
      if (h !== '') console.log(`  [${i}] ${h}`);
    });

    // Show first few data rows
    console.log(`\nSample data (first 3 rows after header):`);
    for (let i = headerRowIndex + 1; i < Math.min(headerRowIndex + 4, data.length); i++) {
      const row = data[i];
      console.log(`  Row ${i + 1}:`, JSON.stringify(row.slice(0, 15)));
    }

    // Count total rows
    const dataRows = data.length - headerRowIndex - 1;
    console.log(`\nTotal data rows: ${dataRows}`);
  });
}

// Run analysis
FILES.forEach(file => {
  if (fs.existsSync(file)) {
    try {
      analyzeFile(file);
    } catch (err) {
      console.error(`Error reading ${file}: ${err.message}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
});
