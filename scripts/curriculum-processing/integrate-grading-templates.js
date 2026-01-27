#!/usr/bin/env node

/**
 * Script pour intégrer les barèmes dans cursus-complete.json
 * Usage: node scripts/integrate-grading-templates.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CURSUS_PATH = path.join(__dirname, '../data/cursus-complete.json');
const TEMPLATES_PATH = path.join(__dirname, '../data/grading-templates.json');
const OUTPUT_PATH = path.join(__dirname, '../data/cursus-with-grading.json');

/**
 * Convertit un code module en pattern (G-PSU-100 → G-PSU-1XX)
 */
function getModulePattern(moduleCode) {
  const match = moduleCode.match(/([A-Z])-([A-Z]+)-(\d)(\d\d)/);
  if (!match) return null;

  return `${match[1]}-${match[2]}-${match[3]}XX`;
}

/**
 * Trouve le template le plus approprié pour un module
 */
function findBestTemplate(moduleCode, templates) {
  const pattern = getModulePattern(moduleCode);

  if (!pattern) {
    console.log(`   ⚠️  Could not extract pattern from ${moduleCode}`);
    return null;
  }

  // Recherche exacte par pattern
  for (const [templateName, template] of Object.entries(templates)) {
    if (template.applicableTo.modulePattern === pattern) {
      return { templateName, template, matchType: 'exact' };
    }
  }

  // Recherche par similarité (même domaine)
  const domain = moduleCode.match(/[A-Z]-([A-Z]+)-/)?.[1];

  if (domain) {
    for (const [templateName, template] of Object.entries(templates)) {
      const templateDomain = template.applicableTo.modulePattern.match(/[A-Z]-([A-Z]+)-/)?.[1];
      if (templateDomain === domain) {
        return { templateName, template, matchType: 'domain' };
      }
    }
  }

  // Fallback: premier template générique ou unix_programming
  const fallback = templates['unix_programming_2025'] || Object.values(templates)[0];
  return {
    templateName: Object.keys(templates)[0],
    template: fallback,
    matchType: 'fallback'
  };
}

/**
 * Vérifie si un type d'activité est compatible avec un template
 */
function isActivityTypeApplicable(activityType, template) {
  if (!activityType || !template.applicableTo.activityTypes) {
    return false;
  }

  // Normalisation des types
  const normalizedType = activityType.toLowerCase();
  const applicableTypes = template.applicableTo.activityTypes.map(t => t.toLowerCase());

  // Vérification directe
  if (applicableTypes.includes(normalizedType)) {
    return true;
  }

  // Vérification partielle (ex: "Mini-project" contient "project")
  return applicableTypes.some(t => normalizedType.includes(t) || t.includes(normalizedType));
}

/**
 * Détecte si une activité utilise la moulinette (notation automatique)
 * @param {Object} gradingSchema - Schema de notation à analyser
 * @returns {boolean} - True si moulinette détectée
 */
function detectMoulinette(gradingSchema) {
  if (!gradingSchema?.criteria) return false;

  // Mots-clés typiques de la moulinette Epitech
  const moulinetteKeywords = [
    'coding style',
    'style error',
    'stable',
    'ghost',
    'perfect project',
    'delivered',
    'compilation',
    'segfault',
    'memory leak',
    'valgrind',
    'norm',
  ];

  // Vérifier si au moins un critère correspond à la moulinette
  return gradingSchema.criteria.some(criterion =>
    moulinetteKeywords.some(keyword =>
      criterion.name.toLowerCase().includes(keyword)
    )
  );
}

/**
 * Crée une copie allégée du template (sans métadonnées inutiles)
 */
function createGradingSchema(template, templateName) {
  const schema = {
    templateName,
    sourceModule: template.sourceModule,
    sourceYear: template.sourceYear,
    criteria: template.criteria,
    skills: template.skills,
    gradingSystem: {
      type: 'epitech_tesseract',
      letterGrades: ['A', 'B', 'C', 'D', 'Échec'],
      hasCriteriaValidation: template.criteria.some(c => c.requiresValidation),
      hasNumericScores: template.criteria.some(c => c.requiresValue),
      hasSkillsTracking: template.skills.length > 0,
    },
  };

  // Détecter si moulinette (notation automatique)
  const hasMoulinette = detectMoulinette(schema);
  schema.gradingSystem.hasMoulinette = hasMoulinette;

  if (hasMoulinette) {
    // Identifier les critères spécifiques à la moulinette
    schema.gradingSystem.moulinetteCriteria = schema.criteria
      .filter(c => {
        const name = c.name.toLowerCase();
        return name.includes('coding style') ||
               name.includes('stable') ||
               name.includes('ghost') ||
               name.includes('norm') ||
               name.includes('compilation');
      })
      .map(c => c.name);
  }

  return schema;
}

/**
 * Intègre les barèmes dans le cursus
 */
function integrateCursusWithTemplates(cursusData, templatesData) {
  const templates = templatesData.templates;
  const stats = {
    totalModules: 0,
    modulesWithTemplate: 0,
    activitiesWithGrading: 0,
    activitiesWithMoulinette: 0,
    matchTypes: {
      exact: 0,
      domain: 0,
      fallback: 0,
    },
  };

  console.log('📊 INTEGRATING GRADING TEMPLATES\n');
  console.log('─'.repeat(60) + '\n');

  // Traiter chaque section (bachelor/master)
  for (const [section, sectionData] of Object.entries(cursusData)) {
    // Ignorer metadata et statistics
    if (!['bachelor', 'master'].includes(section)) continue;

    console.log(`\n📚 ${section.toUpperCase()}:\n`);

    // Bachelor/Master ont une structure { year1: [], year2: [], ... }
    for (const [yearKey, modules] of Object.entries(sectionData)) {
      if (!Array.isArray(modules)) continue;

      console.log(`   ${yearKey.toUpperCase()} (${modules.length} modules):\n`);

      for (const module of modules) {
        stats.totalModules++;

        // Trouver le meilleur template
        const match = findBestTemplate(module.code, templates);

        if (!match) {
          console.log(`      ❌ ${module.code}: No template found`);
          continue;
        }

        stats.modulesWithTemplate++;
        stats.matchTypes[match.matchType]++;

        console.log(`      ✅ ${module.code}: ${match.templateName} (${match.matchType})`);

        // Ajouter le template au module
        module.defaultGradingTemplate = match.templateName;

        // Intégrer le barème dans chaque activité applicable
        if (module.planning && module.planning.activities) {
          let activitiesUpdated = 0;

          for (const activity of module.planning.activities) {
            // Vérifier si le type d'activité est applicable
            if (isActivityTypeApplicable(activity.type, match.template)) {
              activity.gradingSchema = createGradingSchema(match.template, match.templateName);
              activitiesUpdated++;
              stats.activitiesWithGrading++;

              // Compter les moulinettes
              if (activity.gradingSchema.gradingSystem.hasMoulinette) {
                stats.activitiesWithMoulinette++;
              }
            }
          }

          if (activitiesUpdated > 0) {
            console.log(`         → ${activitiesUpdated} activities with grading schema`);
          }
        }
      }

      console.log(''); // Ligne vide entre les années
    }
  }

  return stats;
}

/**
 * Main
 */
async function main() {
  console.log('🔧 INTEGRATE GRADING TEMPLATES INTO CURSUS\n');
  console.log('─'.repeat(60) + '\n');

  // Charger les fichiers
  console.log('📂 Loading files...\n');

  if (!fs.existsSync(CURSUS_PATH)) {
    console.error(`❌ Cursus file not found: ${CURSUS_PATH}`);
    process.exit(1);
  }

  if (!fs.existsSync(TEMPLATES_PATH)) {
    console.error(`❌ Templates file not found: ${TEMPLATES_PATH}`);
    process.exit(1);
  }

  const cursusData = JSON.parse(fs.readFileSync(CURSUS_PATH, 'utf-8'));
  const templatesData = JSON.parse(fs.readFileSync(TEMPLATES_PATH, 'utf-8'));

  console.log(`   ✅ Loaded ${CURSUS_PATH}`);
  console.log(`   ✅ Loaded ${TEMPLATES_PATH}`);
  console.log(`   📊 ${templatesData.metadata.totalTemplates} templates available\n`);

  // Intégrer les barèmes
  const stats = integrateCursusWithTemplates(cursusData, templatesData);

  // Sauvegarder le résultat
  console.log('\n💾 Saving integrated cursus...\n');

  const output = {
    ...cursusData,
    _metadata: {
      integratedAt: new Date().toISOString(),
      gradingTemplatesSource: path.basename(TEMPLATES_PATH),
      integration: stats,
    },
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(output, null, 2), 'utf-8');

  const fileStats = fs.statSync(OUTPUT_PATH);
  const sizeKB = Math.round(fileStats.size / 1024);

  console.log(`✅ Integrated cursus saved to: ${OUTPUT_PATH}`);
  console.log(`   File size: ${sizeKB}KB\n`);

  // Statistiques finales
  console.log('📊 INTEGRATION STATISTICS:\n');
  console.log(`   Total modules: ${stats.totalModules}`);
  console.log(`   Modules with template: ${stats.modulesWithTemplate} (${Math.round(stats.modulesWithTemplate / stats.totalModules * 100)}%)`);
  console.log(`   Activities with grading: ${stats.activitiesWithGrading}`);
  console.log(`   Activities with moulinette: ${stats.activitiesWithMoulinette} (${Math.round(stats.activitiesWithMoulinette / stats.activitiesWithGrading * 100)}%)`);
  console.log(`\n   Match types:`);
  console.log(`     - Exact pattern match: ${stats.matchTypes.exact}`);
  console.log(`     - Domain similarity: ${stats.matchTypes.domain}`);
  console.log(`     - Fallback: ${stats.matchTypes.fallback}\n`);

  console.log('💡 NEXT STEPS:');
  console.log('   1. Review cursus-with-grading.json');
  console.log('   2. Update import system to handle gradingSchema');
  console.log('   3. Add UI for barème modification and upload');
  console.log('   4. Test with actual Tesseract imports\n');
}

main().catch(console.error);
