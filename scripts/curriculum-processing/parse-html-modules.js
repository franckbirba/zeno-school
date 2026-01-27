#!/usr/bin/env node

/**
 * Script pour parser le HTML Intranet et extraire tous les modules
 * Usage: node scripts/parse-html-modules.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HTML_FILE = '/Users/franckbirba/Documents/AEIG/Résumé des modules - Epitech Intra.html';

/**
 * Extrait le JSON items depuis le HTML
 */
function extractModulesFromHTML(htmlContent) {
  // Extraire la ligne contenant items:[...]
  const lines = htmlContent.split('\n');
  const itemsLine = lines.find(line => line.includes('items:[{'));

  if (!itemsLine) {
    console.error('❌ Could not find items array in HTML');
    return [];
  }

  try {
    // Trouver le début et la fin du JSON
    const startIdx = itemsLine.indexOf('items:[');
    if (startIdx === -1) {
      console.error('❌ Could not find items:[ in line');
      return [];
    }

    // Extraire à partir de items:[
    const jsonStart = startIdx + 6; // longueur de 'items:'
    let jsonStr = itemsLine.substring(jsonStart);

    // Trouver la fin de l'array en comptant les crochets
    let depth = 0;
    let endIdx = -1;

    for (let i = 0; i < jsonStr.length; i++) {
      if (jsonStr[i] === '[') depth++;
      else if (jsonStr[i] === ']') {
        depth--;
        if (depth === 0) {
          endIdx = i + 1;
          break;
        }
      }
    }

    if (endIdx === -1) {
      console.error('❌ Could not find end of JSON array');
      return [];
    }

    jsonStr = jsonStr.substring(0, endIdx);
    console.log(`📐 JSON string length: ${jsonStr.length} characters`);

    const modules = JSON.parse(jsonStr);
    return modules;
  } catch (error) {
    console.error('❌ Failed to parse JSON:', error.message);
    return [];
  }
}

/**
 * Détermine l'année du cursus depuis le code module
 */
function getYearFromModuleCode(code) {
  const match = code.match(/[A-Z]-[A-Z]+-(\d)(\d{2})/);
  if (!match) return 0;

  const hundreds = parseInt(match[1]);

  if (hundreds === 0) return 1; // G-XXX-000
  if (hundreds === 1) return 1; // G-XXX-100
  if (hundreds === 2) return 2; // G-XXX-200
  if (hundreds === 3) return 3; // G-XXX-300
  if (hundreds === 4) return 4; // G-XXX-400
  if (hundreds === 5) return 5; // Master

  return 0;
}

/**
 * Filtre et organise les modules par année
 */
function organizeModulesByYear(modules) {
  const cursus = {
    bachelor: {
      year1: [],
      year2: [],
      year3: [],
    },
    master: {
      year4: [],
      year5: [],
    },
  };

  // Grouper par code pour éviter les doublons
  const modulesByCode = new Map();

  for (const module of modules) {
    const year = getYearFromModuleCode(module.code);

    // Filtrer seulement Cotonou et les modules actifs
    if (!module.instance_location?.includes('COT')) continue;
    if (!module.code.startsWith('G-') && !module.code.startsWith('C-')) continue;

    const key = module.code;

    if (!modulesByCode.has(key)) {
      modulesByCode.set(key, {
        code: module.code,
        title: module.title,
        year,
        instances: [],
      });
    }

    modulesByCode.get(key).instances.push({
      id: module.id,
      codeinstance: module.codeinstance,
      begin: module.begin,
      end: module.end,
      credits: parseInt(module.credits) || 0,
      semester: module.semester,
      scolaryear: module.scolaryear,
      waiting_grades: module.waiting_grades,
      open: module.open === '1',
    });
  }

  // Organiser par année
  for (const [code, moduleData] of modulesByCode) {
    const { year, ...data } = moduleData;

    // Calculer les crédits totaux
    data.totalCredits = data.instances.reduce((sum, i) => sum + i.credits, 0);

    // Période couverte
    const dates = data.instances.map(i => ({
      begin: new Date(i.begin),
      end: new Date(i.end),
    }));

    if (dates.length > 0) {
      dates.sort((a, b) => a.begin - b.begin);
      data.period = {
        begin: dates[0].begin.toISOString().split('T')[0],
        end: dates[dates.length - 1].end.toISOString().split('T')[0],
      };
    }

    if (year === 1) cursus.bachelor.year1.push(data);
    if (year === 2) cursus.bachelor.year2.push(data);
    if (year === 3) cursus.bachelor.year3.push(data);
    if (year === 4) cursus.master.year4.push(data);
    if (year === 5) cursus.master.year5.push(data);
  }

  // Trier par code
  cursus.bachelor.year1.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year2.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year3.sort((a, b) => a.code.localeCompare(b.code));
  cursus.master.year4.sort((a, b) => a.code.localeCompare(b.code));
  cursus.master.year5.sort((a, b) => a.code.localeCompare(b.code));

  return cursus;
}

/**
 * Main
 */
async function main() {
  console.log('🔍 Parsing HTML module list...\n');

  if (!fs.existsSync(HTML_FILE)) {
    console.error(`❌ File not found: ${HTML_FILE}`);
    process.exit(1);
  }

  const htmlContent = fs.readFileSync(HTML_FILE, 'utf-8');
  console.log(`📄 Read HTML file (${Math.round(htmlContent.length / 1024)}KB)\n`);

  const modules = extractModulesFromHTML(htmlContent);
  console.log(`✅ Extracted ${modules.length} module entries\n`);

  const cursus = organizeModulesByYear(modules);

  // Afficher résumé
  console.log('📋 BACHELOR STRUCTURE:\n');

  console.log(`Year 1: ${cursus.bachelor.year1.length} unique modules`);
  cursus.bachelor.year1.forEach(m => {
    console.log(`  - ${m.code}: ${m.title} (${m.totalCredits} credits, ${m.instances.length} instances)`);
  });

  console.log(`\nYear 2: ${cursus.bachelor.year2.length} unique modules`);
  cursus.bachelor.year2.forEach(m => {
    console.log(`  - ${m.code}: ${m.title} (${m.totalCredits} credits, ${m.instances.length} instances)`);
  });

  console.log(`\nYear 3: ${cursus.bachelor.year3.length} unique modules`);
  cursus.bachelor.year3.forEach(m => {
    console.log(`  - ${m.code}: ${m.title} (${m.totalCredits} credits, ${m.instances.length} instances)`);
  });

  console.log(`\n📋 MASTER STRUCTURE:\n`);

  console.log(`Year 4: ${cursus.master.year4.length} unique modules`);
  cursus.master.year4.forEach(m => {
    console.log(`  - ${m.code}: ${m.title} (${m.totalCredits} credits, ${m.instances.length} instances)`);
  });

  console.log(`\nYear 5: ${cursus.master.year5.length} unique modules`);
  cursus.master.year5.forEach(m => {
    console.log(`  - ${m.code}: ${m.title} (${m.totalCredits} credits, ${m.instances.length} instances)`);
  });

  // Statistiques globales
  const totalBachelorModules = cursus.bachelor.year1.length + cursus.bachelor.year2.length + cursus.bachelor.year3.length;
  const totalBachelorCredits = [
    ...cursus.bachelor.year1,
    ...cursus.bachelor.year2,
    ...cursus.bachelor.year3,
  ].reduce((sum, m) => sum + m.totalCredits, 0);

  console.log(`\n📊 STATISTICS:`);
  console.log(`   Total Bachelor modules: ${totalBachelorModules}`);
  console.log(`   Total Bachelor credits: ${totalBachelorCredits}`);

  // Sauvegarder
  const outputPath = path.join(__dirname, '../data/cursus-from-html.json');
  fs.writeFileSync(outputPath, JSON.stringify(cursus, null, 2), 'utf-8');

  console.log(`\n✅ Saved to: ${outputPath}\n`);
}

main().catch(console.error);
