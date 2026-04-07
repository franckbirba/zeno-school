#!/usr/bin/env node

/**
 * Script pour parser les exports ICS et reconstituer les cursus Bachelor
 * Usage: node scripts/parse-ics-cursus.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dossier contenant les exports ICS
const ICS_DIRECTORY = '/Users/franckbirba/Downloads';

/**
 * Scanne le dossier et retourne tous les fichiers ICS d'export
 */
function getICSFiles() {
  const files = fs.readdirSync(ICS_DIRECTORY);

  // Filtre les fichiers qui commencent par "Export du" et finissent par ".ics"
  const icsFiles = files
    .filter(file => file.startsWith('Export du') && file.endsWith('.ics'))
    .map(file => path.join(ICS_DIRECTORY, file))
    .sort(); // Tri alphabétique pour ordre chronologique

  return icsFiles;
}

/**
 * Parse une ligne de date ICS (DTSTART/DTEND)
 */
function parseICSDate(line) {
  // Format: DTSTART;TZID=Europe/Paris:20260112T100000
  const match = line.match(/:(\d{8}T\d{6})/);
  if (!match) return null;

  const dateStr = match[1];
  const year = dateStr.substring(0, 4);
  const month = dateStr.substring(4, 6);
  const day = dateStr.substring(6, 8);
  const hour = dateStr.substring(9, 11);
  const minute = dateStr.substring(11, 13);

  return new Date(`${year}-${month}-${day}T${hour}:${minute}:00`);
}

/**
 * Parse un fichier ICS et retourne les événements
 */
function parseICSFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const events = [];

  const lines = content.split('\n');
  let currentEvent = null;

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === 'BEGIN:VEVENT') {
      currentEvent = {};
    } else if (trimmed === 'END:VEVENT' && currentEvent) {
      if (currentEvent.summary && currentEvent.dtstart && currentEvent.dtend) {
        events.push(currentEvent);
      }
      currentEvent = null;
    } else if (currentEvent) {
      if (trimmed.startsWith('DTSTART')) {
        currentEvent.dtstart = parseICSDate(trimmed);
      } else if (trimmed.startsWith('DTEND')) {
        currentEvent.dtend = parseICSDate(trimmed);
      } else if (trimmed.startsWith('SUMMARY:')) {
        currentEvent.summary = trimmed.substring(8);
      } else if (trimmed.startsWith('CATEGORIES:')) {
        currentEvent.category = trimmed.substring(11);
      } else if (trimmed.startsWith('DESCRIPTION:')) {
        currentEvent.description = trimmed.substring(12);
      }
    }
  }

  return events;
}

/**
 * Extrait le code module et l'activité depuis le SUMMARY
 * Format: "G-CPE-110 >> Kick-off - Secured"
 */
function parseSummary(summary) {
  const match = summary.match(/^(G-[A-Z]+-\d+)\s*>>\s*(.+)$/);
  if (!match) return null;

  const moduleCode = match[1];
  const rest = match[2];

  // Extraire type de session et nom d'activité
  // Ex: "Kick-off - Secured" ou "SUSIE" ou "Defense - MyRadar"
  let sessionType = rest;
  let activityName = rest;

  const dashIndex = rest.indexOf(' - ');
  if (dashIndex > 0) {
    sessionType = rest.substring(0, dashIndex);
    activityName = rest.substring(dashIndex + 3);
  }

  return { moduleCode, sessionType, activityName };
}

/**
 * Détermine l'année du cursus depuis le code module
 */
function getYearFromModuleCode(moduleCode) {
  const match = moduleCode.match(/G-[A-Z]+-(\d)(\d{2})/);
  if (!match) return 0;

  const hundreds = parseInt(match[1]);

  if (hundreds === 0) return 1; // G-ENG-000, G-PCP-000
  if (hundreds === 1) return 1; // G-CPE-110, G-MAT-100
  if (hundreds === 2) return 2; // G-ENG-200, G-CPE-210
  if (hundreds === 3) return 3; // G-EPI-300, G-PDG-300
  if (hundreds === 5) return 5; // Master

  return 0;
}

/**
 * Calcule la durée en heures
 */
function getDurationHours(dtstart, dtend) {
  const diffMs = dtend - dtstart;
  return diffMs / (1000 * 60 * 60);
}

/**
 * Organise les événements par module → activité → sessions
 */
function organizeEvents(events) {
  const modules = new Map();

  for (const event of events) {
    const parsed = parseSummary(event.summary);
    if (!parsed) continue;

    const { moduleCode, sessionType, activityName } = parsed;

    if (!modules.has(moduleCode)) {
      modules.set(moduleCode, {
        code: moduleCode,
        year: getYearFromModuleCode(moduleCode),
        activities: new Map(),
        totalDuration: 0,
      });
    }

    const module = modules.get(moduleCode);

    if (!module.activities.has(activityName)) {
      module.activities.set(activityName, {
        name: activityName,
        sessions: [],
        totalDuration: 0,
      });
    }

    const activity = module.activities.get(activityName);
    const duration = getDurationHours(event.dtstart, event.dtend);

    activity.sessions.push({
      type: sessionType,
      category: event.category,
      date: event.dtstart.toISOString(),
      duration,
      description: event.description,
    });

    activity.totalDuration += duration;
    module.totalDuration += duration;
  }

  return modules;
}

/**
 * Analyse les séquences et récurrences pour chaque activité
 */
function analyzeActivityPatterns(activity) {
  const sessions = activity.sessions.sort((a, b) =>
    new Date(a.date) - new Date(b.date)
  );

  // Compter les occurrences par type
  const typeCounts = {};
  const typesByDate = [];

  for (const session of sessions) {
    typeCounts[session.type] = (typeCounts[session.type] || 0) + 1;
    typesByDate.push(session.type);
  }

  // Déterminer la séquence (ordre unique des types)
  const sequence = [];
  const seen = new Set();
  for (const type of typesByDate) {
    if (!seen.has(type)) {
      sequence.push({
        type,
        occurrences: typeCounts[type],
      });
      seen.add(type);
    }
  }

  // Détecter si récurrent (même type répété plusieurs fois)
  const isRecurring = Object.values(typeCounts).some(count => count > 3);

  // Calculer les gaps entre sessions (en jours)
  const gaps = [];
  for (let i = 1; i < sessions.length; i++) {
    const gap = (new Date(sessions[i].date) - new Date(sessions[i-1].date)) / (1000 * 60 * 60 * 24);
    gaps.push(Math.round(gap));
  }

  // Calculer la durée moyenne entre sessions
  const avgGap = gaps.length > 0 ? gaps.reduce((a, b) => a + b, 0) / gaps.length : 0;

  return {
    sequence,
    isRecurring,
    sessionCount: sessions.length,
    avgGapDays: Math.round(avgGap),
    minGapDays: gaps.length > 0 ? Math.min(...gaps) : 0,
    maxGapDays: gaps.length > 0 ? Math.max(...gaps) : 0,
    totalWeeks: sessions.length > 0 ?
      Math.ceil((new Date(sessions[sessions.length - 1].date) - new Date(sessions[0].date)) / (1000 * 60 * 60 * 24 * 7)) : 0,
  };
}

/**
 * Génère la structure finale des cursus
 */
function generateCursusStructure(modules) {
  const cursus = {
    bachelor: {
      year1: [],
      year2: [],
      year3: [],
    },
  };

  for (const [moduleCode, module] of modules) {
    const year = module.year;
    if (year < 1 || year > 3) continue; // Ignore non-bachelor

    const activities = [];
    for (const [activityName, activity] of module.activities) {
      const patterns = analyzeActivityPatterns(activity);

      activities.push({
        name: activityName,
        totalDuration: Math.round(activity.totalDuration * 10) / 10,
        ...patterns,
        sessions: activity.sessions,
      });
    }

    const moduleData = {
      code: moduleCode,
      totalDuration: Math.round(module.totalDuration * 10) / 10,
      activitiesCount: activities.length,
      activities,
    };

    if (year === 1) cursus.bachelor.year1.push(moduleData);
    if (year === 2) cursus.bachelor.year2.push(moduleData);
    if (year === 3) cursus.bachelor.year3.push(moduleData);
  }

  // Trier par code module
  cursus.bachelor.year1.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year2.sort((a, b) => a.code.localeCompare(b.code));
  cursus.bachelor.year3.sort((a, b) => a.code.localeCompare(b.code));

  return cursus;
}

/**
 * Main
 */
async function main() {
  console.log('🔍 Scanning for ICS files...\n');

  const icsFiles = getICSFiles();

  if (icsFiles.length === 0) {
    console.error(`❌ No ICS files found in ${ICS_DIRECTORY}`);
    console.log('\nMake sure you have exported ICS files with names like:');
    console.log('  "Export du 2025-01-27 au 2025-03-09.ics"');
    process.exit(1);
  }

  console.log(`Found ${icsFiles.length} ICS file(s):\n`);

  let allEvents = [];

  for (const filePath of icsFiles) {
    console.log(`📄 Reading: ${path.basename(filePath)}`);
    const events = parseICSFile(filePath);
    console.log(`   → ${events.length} events found`);
    allEvents = allEvents.concat(events);
  }

  console.log(`\n✅ Total events: ${allEvents.length}\n`);

  console.log('🔄 Organizing by modules and activities...\n');
  const modules = organizeEvents(allEvents);
  console.log(`✅ ${modules.size} modules found\n`);

  console.log('📊 Generating cursus structure...\n');
  const cursus = generateCursusStructure(modules);

  // Afficher résumé
  console.log('📋 BACHELOR STRUCTURE:\n');
  console.log(`Year 1: ${cursus.bachelor.year1.length} modules`);
  cursus.bachelor.year1.forEach(m => {
    console.log(`  - ${m.code}: ${m.totalDuration}h (${m.activitiesCount} activities)`);
  });

  console.log(`\nYear 2: ${cursus.bachelor.year2.length} modules`);
  cursus.bachelor.year2.forEach(m => {
    console.log(`  - ${m.code}: ${m.totalDuration}h (${m.activitiesCount} activities)`);
  });

  console.log(`\nYear 3: ${cursus.bachelor.year3.length} modules`);
  cursus.bachelor.year3.forEach(m => {
    console.log(`  - ${m.code}: ${m.totalDuration}h (${m.activitiesCount} activities)`);
  });

  // Afficher la période couverte
  const allDates = [];
  for (const year of [cursus.bachelor.year1, cursus.bachelor.year2, cursus.bachelor.year3]) {
    for (const module of year) {
      for (const activity of module.activities) {
        for (const session of activity.sessions) {
          allDates.push(new Date(session.date));
        }
      }
    }
  }

  if (allDates.length > 0) {
    allDates.sort((a, b) => a - b);
    const minDate = allDates[0].toISOString().split('T')[0];
    const maxDate = allDates[allDates.length - 1].toISOString().split('T')[0];
    const durationMonths = Math.round((allDates[allDates.length - 1] - allDates[0]) / (1000 * 60 * 60 * 24 * 30));

    console.log(`\n📅 PERIOD COVERED:`);
    console.log(`   From: ${minDate}`);
    console.log(`   To:   ${maxDate}`);
    console.log(`   Duration: ~${durationMonths} months`);

    // Recommandation
    if (durationMonths < 30) {
      console.log(`\n⚠️  RECOMMENDATION: For a complete 3-year Bachelor, export data covering ~36 months`);
      console.log(`   Missing: ~${36 - durationMonths} months of data`);
    } else {
      console.log(`\n✅ Good coverage for Bachelor program!`);
    }
  }

  // Sauvegarder le JSON
  const outputPath = path.join(__dirname, '../data/cursus-bachelor-parsed.json');
  fs.writeFileSync(outputPath, JSON.stringify(cursus, null, 2), 'utf-8');

  console.log(`\n✅ Saved to: ${outputPath}`);

  // Générer aussi un fichier détaillé avec toutes les sessions
  const detailedOutputPath = path.join(__dirname, '../data/cursus-bachelor-detailed.json');
  fs.writeFileSync(detailedOutputPath, JSON.stringify(cursus, null, 2), 'utf-8');
  console.log(`✅ Detailed saved to: ${detailedOutputPath}\n`);
}

main().catch(console.error);
