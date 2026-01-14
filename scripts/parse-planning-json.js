#!/usr/bin/env node

/**
 * Script pour parser le planning annuel JSON exporté depuis l'Intranet
 * Usage: node scripts/parse-planning-json.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PLANNING_JSON_PATH = '/Users/franckbirba/Documents/AEIG/planning-annuel-2023.json';
const HTML_DATA_PATH = path.join(__dirname, '../data/cursus-from-html.json');
const OUTPUT_PATH = path.join(__dirname, '../data/cursus-complete.json');

/**
 * Détermine l'année du cursus depuis le code module
 */
function getYearFromModuleCode(code) {
  const match = code.match(/[GC]-[A-Z]+-(\d)(\d{2})/);
  if (!match) return 0;

  const hundreds = parseInt(match[1]);

  if (hundreds === 0) return 1; // G-XXX-000
  if (hundreds === 1) return 1; // G-XXX-100
  if (hundreds === 2) return 2; // G-XXX-200
  if (hundreds === 3) return 3; // G-XXX-300
  if (hundreds === 4) return 4; // Master year 4
  if (hundreds === 5) return 5; // Master year 5

  return 0;
}

/**
 * Convertit durée "HH:MM:SS" en heures décimales
 */
function parseDuration(duration) {
  if (!duration) return 0;
  const parts = duration.split(':');
  const hours = parseInt(parts[0]) || 0;
  const minutes = parseInt(parts[1]) || 0;
  const seconds = parseInt(parts[2]) || 0;
  return hours + minutes / 60 + seconds / 3600;
}

/**
 * Parse le planning JSON et organise par module
 */
function parsePlanningJSON() {
  console.log('📂 Loading planning JSON...\n');

  if (!fs.existsSync(PLANNING_JSON_PATH)) {
    console.error(`❌ Planning JSON not found: ${PLANNING_JSON_PATH}`);
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(PLANNING_JSON_PATH, 'utf-8'));
  const planning = data.planning;

  console.log(`✅ Planning loaded for year ${data.scolaryear}, city: ${data.city}\n`);

  const modules = new Map();

  // Parcourir tous les modules dans le planning
  for (const [moduleKey, activities] of Object.entries(planning)) {
    // moduleKey format: "G-ENG-010|COT-0-1"
    const [codemodule] = moduleKey.split('|');

    if (!modules.has(codemodule)) {
      modules.set(codemodule, {
        code: codemodule,
        title: activities[0]?.module_title || '',
        year: getYearFromModuleCode(codemodule),
        activities: new Map(),
        totalDuration: 0,
        totalSessions: 0,
      });
    }

    const module = modules.get(codemodule);

    // Organiser les activités
    for (const activity of activities) {
      const activityName = activity.acti_title;
      const activityType = activity.type_title;
      const duration = parseDuration(activity.nb_hours) * parseInt(activity.nb_sessions || 1);

      if (!module.activities.has(activityName)) {
        module.activities.set(activityName, {
          name: activityName,
          type: activityType,
          typeCode: activity.type_code,
          categoryId: activity.id_category,
          sessions: [],
          totalDuration: 0,
          totalSessions: 0,
        });
      }

      const activityData = module.activities.get(activityName);

      activityData.sessions.push({
        num: activity.num,
        begin: activity.begin,
        end: activity.end,
        beginWeek: activity.begin_week,
        endWeek: activity.end_week,
        duration: parseDuration(activity.nb_hours),
        nbSessions: parseInt(activity.nb_sessions || 1),
        deadline: activity.deadline,
        endRegister: activity.end_register,
        codeinstance: activity.codeinstance,
        codeacti: activity.codeacti,
      });

      activityData.totalDuration += duration;
      activityData.totalSessions += parseInt(activity.nb_sessions || 1);
      module.totalDuration += duration;
      module.totalSessions += parseInt(activity.nb_sessions || 1);
    }
  }

  // Convertir Map en Array pour chaque module
  for (const module of modules.values()) {
    module.activities = Array.from(module.activities.values());
    module.totalDuration = Math.round(module.totalDuration * 10) / 10;
  }

  console.log(`✅ Parsed ${modules.size} unique modules\n`);

  return modules;
}

/**
 * Charge les données HTML si disponibles
 */
function loadHTMLData() {
  if (!fs.existsSync(HTML_DATA_PATH)) {
    console.log('⚠️  No HTML data found, using planning data only\n');
    return null;
  }

  const htmlData = JSON.parse(fs.readFileSync(HTML_DATA_PATH, 'utf-8'));
  console.log(`✅ Loaded HTML metadata\n`);
  return htmlData;
}

/**
 * Crée un index des modules HTML par code
 */
function createHTMLIndex(htmlData) {
  if (!htmlData) return new Map();

  const index = new Map();
  const allYears = [
    ...(htmlData.bachelor?.year1 || []),
    ...(htmlData.bachelor?.year2 || []),
    ...(htmlData.bachelor?.year3 || []),
    ...(htmlData.master?.year4 || []),
    ...(htmlData.master?.year5 || []),
  ];

  for (const module of allYears) {
    index.set(module.code, module);
  }

  return index;
}

/**
 * Fusionne les données planning avec HTML
 */
function mergeData(planningModules, htmlData) {
  console.log('🔄 Merging planning data with HTML metadata...\n');

  const htmlIndex = createHTMLIndex(htmlData);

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
    metadata: {
      generatedAt: new Date().toISOString(),
      sources: {
        planning: {
          description: 'Complete planning from Epitech Intranet annual view',
          file: 'planning-annuel-2023.json',
          year: 2023,
        },
        html: htmlData
          ? {
              description: 'Module catalog metadata',
              file: 'cursus-from-html.json',
            }
          : null,
      },
    },
  };

  let totalModules = 0;
  let modulesWithHTMLData = 0;
  let modulesWithoutHTMLData = 0;

  for (const [code, planningModule] of planningModules) {
    const htmlModule = htmlIndex.get(code);

    const merged = {
      code: planningModule.code,
      title: htmlModule?.title || planningModule.title,
      year: planningModule.year,

      // Planning data (always present)
      planning: {
        totalDuration: planningModule.totalDuration,
        totalSessions: planningModule.totalSessions,
        activitiesCount: planningModule.activities.length,
        activities: planningModule.activities,
      },

      // HTML metadata (if available)
      metadata: htmlModule
        ? {
            totalCredits: htmlModule.totalCredits,
            period: htmlModule.period,
            instancesCount: htmlModule.instances?.length || 0,
            instances: htmlModule.instances || [],
          }
        : null,

      hasHTMLMetadata: !!htmlModule,
    };

    // Organiser par année
    const year = planningModule.year;
    if (year === 1) cursus.bachelor.year1.push(merged);
    else if (year === 2) cursus.bachelor.year2.push(merged);
    else if (year === 3) cursus.bachelor.year3.push(merged);
    else if (year === 4) cursus.master.year4.push(merged);
    else if (year === 5) cursus.master.year5.push(merged);

    totalModules++;
    if (htmlModule) modulesWithHTMLData++;
    else modulesWithoutHTMLData++;
  }

  // Trier par code
  cursus.bachelor.year1.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year2.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year3.sort((a, b) => a.code.localeCompare(b.code));
  cursus.master.year4.sort((a, b) => a.code.localeCompare(b.code));
  cursus.master.year5.sort((a, b) => a.code.localeCompare(b.code));

  // Statistiques
  cursus.statistics = {
    totalModules,
    modulesWithHTMLData,
    modulesWithoutHTMLData,
    bachelor: {
      year1: cursus.bachelor.year1.length,
      year2: cursus.bachelor.year2.length,
      year3: cursus.bachelor.year3.length,
      total:
        cursus.bachelor.year1.length +
        cursus.bachelor.year2.length +
        cursus.bachelor.year3.length,
    },
    master: {
      year4: cursus.master.year4.length,
      year5: cursus.master.year5.length,
      total: cursus.master.year4.length + cursus.master.year5.length,
    },
  };

  console.log(`✅ Merged ${totalModules} modules`);
  console.log(`   - ${modulesWithHTMLData} with HTML metadata`);
  console.log(`   - ${modulesWithoutHTMLData} with planning data only\n`);

  return cursus;
}

/**
 * Affiche un résumé de la structure complète
 */
function displaySummary(cursus) {
  console.log('📋 COMPLETE CURSUS STRUCTURE:\n');

  console.log('BACHELOR:');
  console.log(`  Year 1: ${cursus.bachelor.year1.length} modules`);
  cursus.bachelor.year1.slice(0, 5).forEach((m) => {
    const credits = m.metadata ? `${m.metadata.totalCredits} ECTS` : 'no ECTS data';
    console.log(`    - ${m.code}: ${m.title}`);
    console.log(`      ${m.planning.totalDuration}h, ${m.planning.activitiesCount} activities (${credits})`);
  });
  if (cursus.bachelor.year1.length > 5) {
    console.log(`    ... and ${cursus.bachelor.year1.length - 5} more`);
  }

  console.log(`\n  Year 2: ${cursus.bachelor.year2.length} modules`);
  cursus.bachelor.year2.slice(0, 3).forEach((m) => {
    const credits = m.metadata ? `${m.metadata.totalCredits} ECTS` : 'no ECTS data';
    console.log(`    - ${m.code}: ${m.title}`);
    console.log(`      ${m.planning.totalDuration}h, ${m.planning.activitiesCount} activities (${credits})`);
  });
  if (cursus.bachelor.year2.length > 3) {
    console.log(`    ... and ${cursus.bachelor.year2.length - 3} more`);
  }

  console.log(`\n  Year 3: ${cursus.bachelor.year3.length} modules`);
  cursus.bachelor.year3.forEach((m) => {
    const credits = m.metadata ? `${m.metadata.totalCredits} ECTS` : 'no ECTS data';
    console.log(`    - ${m.code}: ${m.title}`);
    console.log(`      ${m.planning.totalDuration}h, ${m.planning.activitiesCount} activities (${credits})`);
  });

  if (cursus.master.year4.length > 0 || cursus.master.year5.length > 0) {
    console.log('\nMASTER:');
    if (cursus.master.year4.length > 0) {
      console.log(`  Year 4: ${cursus.master.year4.length} modules`);
    }
    if (cursus.master.year5.length > 0) {
      console.log(`  Year 5: ${cursus.master.year5.length} modules`);
    }
  }

  console.log('\n📊 STATISTICS:');
  console.log(`   Total modules: ${cursus.statistics.totalModules}`);
  console.log(`   Bachelor: ${cursus.statistics.bachelor.total} modules`);
  if (cursus.statistics.master.total > 0) {
    console.log(`   Master: ${cursus.statistics.master.total} modules`);
  }
  console.log(`   With HTML metadata: ${cursus.statistics.modulesWithHTMLData}`);
  console.log(`   Planning data only: ${cursus.statistics.modulesWithoutHTMLData}`);
}

/**
 * Main
 */
async function main() {
  console.log('🔀 CURSUS DATA COMPILATION\n');
  console.log('Combining Planning JSON + HTML metadata\n');
  console.log('─'.repeat(60) + '\n');

  // Parser le planning JSON
  const planningModules = parsePlanningJSON();

  // Charger les données HTML
  const htmlData = loadHTMLData();

  // Fusionner
  const completeCursus = mergeData(planningModules, htmlData);

  // Afficher résumé
  displaySummary(completeCursus);

  // Sauvegarder
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(completeCursus, null, 2), 'utf-8');

  console.log(`\n✅ Complete cursus saved to: ${OUTPUT_PATH}`);

  // Calculer la taille du fichier
  const stats = fs.statSync(OUTPUT_PATH);
  const sizeKB = Math.round(stats.size / 1024);
  console.log(`   File size: ${sizeKB}KB\n`);

  console.log('💡 NEXT STEPS:');
  console.log('   1. Review cursus-complete.json');
  console.log('   2. Import into application via Cursus management UI');
  console.log('   3. If you have planning-annuel-2024.json, run this script again with that file\n');
}

main().catch(console.error);
