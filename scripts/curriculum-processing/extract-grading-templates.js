#!/usr/bin/env node

/**
 * Script pour extraire les templates de barèmes depuis les exports Tesseract
 * Usage: node scripts/extract-grading-templates.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TESSERACT_FILES = [
  '/Users/franckbirba/Downloads/tesseract_2025_G-PSU-100_14_01_2026.csv',
  '/Users/franckbirba/Downloads/tesseract_2022_B-CPE-300_14_01_2026.csv',
  '/Users/franckbirba/Downloads/tesseract_2022_B-PSU-400_14_01_2026.csv',
  '/Users/franckbirba/Downloads/tesseract_2023_G-DEV-500_14_01_2026.csv',
  '/Users/franckbirba/Downloads/tesseract_2023_G-SEC-500_14_01_2026.csv',
];

const OUTPUT_PATH = path.join(__dirname, '../data/grading-templates.json');

/**
 * Parse un fichier CSV Tesseract et extrait le barème
 */
function parseTesseractCSV(filePath) {
  const filename = path.basename(filePath);
  const match = filename.match(/tesseract_(\d+)_([A-Z]-[A-Z]+-\d+)_/);

  if (!match) {
    console.log(`⚠️  Could not parse filename: ${filename}`);
    return null;
  }

  const year = match[1];
  const moduleCode = match[2];

  console.log(`📄 Parsing: ${moduleCode} (${year})`);

  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');

  if (lines.length === 0) {
    console.log(`   ⚠️  Empty file`);
    return null;
  }

  // Ligne d'en-tête
  const header = lines[0].split(';');

  // Extraire les critères et compétences
  const criteria = [];
  const skills = [];

  for (let i = 0; i < header.length; i++) {
    const col = header[i].trim();

    // Ignorer les colonnes système
    if (['login', 'instance', 'grade', 'delivery', 'bttf', 'provisional',
         'uploaded', 'medal', 'remarkable', 'difficulty', 'ghost'].includes(col)) {
      continue;
    }

    // Critères (paires validated/value)
    if (col.endsWith(' - validated')) {
      const criterionName = col.replace(' - validated', '');
      const valueCol = header[i + 1];

      criteria.push({
        name: criterionName,
        type: 'criterion',
        hasValidated: true,
        hasValue: valueCol && valueCol.trim() === `${criterionName} - value`,
        validatedIndex: i,
        valueIndex: valueCol ? i + 1 : null,
      });
    }
    // Critères avec seulement value (comme "ghost projects - value")
    else if (col.endsWith(' - value') && !header[i - 1]?.endsWith(' - validated')) {
      const criterionName = col.replace(' - value', '');

      criteria.push({
        name: criterionName,
        type: 'criterion',
        hasValidated: false,
        hasValue: true,
        validatedIndex: null,
        valueIndex: i,
      });
    }
    // Compétences (skills validated)
    else if (col.endsWith(' - skills validated')) {
      const skillName = col.replace(' - skills validated', '');

      skills.push({
        name: skillName,
        type: 'skill',
        index: i,
      });
    }
  }

  console.log(`   ✅ ${criteria.length} critères, ${skills.length} compétences\n`);

  return {
    moduleCode,
    year: parseInt(year),
    filename,
    criteria,
    skills,
    totalColumns: header.length,
  };
}

/**
 * Génère des templates de barèmes réutilisables
 */
function generateTemplates(parsedFiles) {
  const templates = {};

  for (const parsed of parsedFiles) {
    if (!parsed) continue;

    // Catégoriser le type de barème
    let templateType = 'default';

    if (parsed.moduleCode.includes('PSU')) {
      templateType = 'unix_programming';
    } else if (parsed.moduleCode.includes('CPE')) {
      templateType = 'c_programming';
    } else if (parsed.moduleCode.includes('DEV')) {
      templateType = 'development';
    } else if (parsed.moduleCode.includes('SEC')) {
      templateType = 'security';
    }

    const template = {
      name: `${templateType}_${parsed.year}`,
      description: `Grading template for ${parsed.moduleCode} (${parsed.year})`,
      sourceModule: parsed.moduleCode,
      sourceYear: parsed.year,

      // Structure du barème
      structure: {
        hasCriteria: parsed.criteria.length > 0,
        hasSkills: parsed.skills.length > 0,
        criteriaCount: parsed.criteria.length,
        skillsCount: parsed.skills.length,
      },

      // Critères d'évaluation
      criteria: parsed.criteria.map(c => ({
        name: c.name,
        requiresValidation: c.hasValidated,
        requiresValue: c.hasValue,
        category: categoryCriterion(c.name),
      })),

      // Compétences évaluées
      skills: parsed.skills.map(s => ({
        name: s.name,
        category: 'technical', // À personnaliser
      })),

      // Métadonnées pour matching automatique
      applicableTo: {
        modulePattern: getModulePattern(parsed.moduleCode),
        activityTypes: getApplicableActivityTypes(templateType),
      },
    };

    templates[template.name] = template;
  }

  return templates;
}

/**
 * Catégorise un critère
 */
function categoryCriterion(criterionName) {
  const name = criterionName.toLowerCase();

  if (name.includes('basic') || name.includes('simple')) return 'basic';
  if (name.includes('intermediate') || name.includes('medium')) return 'intermediate';
  if (name.includes('advanced') || name.includes('hard')) return 'advanced';
  if (name.includes('bonus')) return 'bonus';
  if (name.includes('defense') || name.includes('defense')) return 'defense';
  if (name.includes('style') || name.includes('coding style')) return 'code_quality';
  if (name.includes('test') || name.includes('error')) return 'robustness';

  return 'functional';
}

/**
 * Extrait un pattern de module pour matching
 */
function getModulePattern(moduleCode) {
  const match = moduleCode.match(/([A-Z])-([A-Z]+)-(\d)/);
  if (!match) return moduleCode;

  return `${match[1]}-${match[2]}-${match[3]}XX`; // Ex: G-PSU-1XX
}

/**
 * Détermine les types d'activités applicables
 */
function getApplicableActivityTypes(templateType) {
  const typeMap = {
    unix_programming: ['Project', 'Mini-project', 'BTTF', 'Defense'],
    c_programming: ['Project', 'Mini-project', 'Defense', 'TP'],
    development: ['Project', 'Workshop', 'TP', 'Defense'],
    security: ['Project', 'Workshop', 'Defense'],
    default: ['Project', 'Defense'],
  };

  return typeMap[templateType] || typeMap.default;
}

/**
 * Main
 */
async function main() {
  console.log('📊 EXTRACT GRADING TEMPLATES FROM TESSERACT\n');
  console.log('─'.repeat(60) + '\n');

  const parsedFiles = [];

  // Parser tous les fichiers
  for (const file of TESSERACT_FILES) {
    if (!fs.existsSync(file)) {
      console.log(`⚠️  File not found: ${path.basename(file)}\n`);
      continue;
    }

    const parsed = parseTesseractCSV(file);
    if (parsed) {
      parsedFiles.push(parsed);
    }
  }

  if (parsedFiles.length === 0) {
    console.error('❌ No Tesseract files could be parsed');
    process.exit(1);
  }

  // Générer les templates
  console.log('🔧 Generating reusable grading templates...\n');
  const templates = generateTemplates(parsedFiles);

  // Statistiques
  console.log('📋 TEMPLATES GENERATED:\n');
  for (const [name, template] of Object.entries(templates)) {
    console.log(`   ✅ ${name}`);
    console.log(`      Source: ${template.sourceModule} (${template.sourceYear})`);
    console.log(`      Criteria: ${template.structure.criteriaCount}, Skills: ${template.structure.skillsCount}`);
    console.log(`      Applicable to: ${template.applicableTo.activityTypes.join(', ')}\n`);
  }

  // Sauvegarder
  const output = {
    generatedAt: new Date().toISOString(),
    sourceFiles: TESSERACT_FILES.map(f => path.basename(f)),
    templates,
    metadata: {
      totalTemplates: Object.keys(templates).length,
      totalSourceModules: parsedFiles.length,
    },
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf-8');

  const stats = fs.statSync(OUTPUT_PATH);
  const sizeKB = Math.round(stats.size / 1024);

  console.log(`✅ Grading templates saved to: ${OUTPUT_PATH}`);
  console.log(`   File size: ${sizeKB}KB\n`);

  console.log('💡 NEXT STEPS:');
  console.log('   1. Review grading-templates.json');
  console.log('   2. Use templates when creating new modules in the UI');
  console.log('   3. Customize templates per activity type\n');
}

main().catch(console.error);
