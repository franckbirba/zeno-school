/**
 * Script to split combined cursus file into separate bachelor and master files
 * Input: cursus-with-grading.json or cursus-complete.json
 * Output: bachelor-curriculum.json and master-curriculum.json
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper function to map activity types to valid phase types
const mapActivityType = (activityType) => {
  const typeMap = {
    'Kick-off': 'kickoff',
    'TP': 'tp',
    'Defense': 'defense',
    'Exam': 'exam',
    'Course': 'course',
    'Meeting': 'meeting',
    'Period': 'period',
    'Online': 'online',
    'Bootcamp': 'bootcamp',
    'Masterclass': 'masterclass',
    'Intervention': 'intervention',
  };

  return typeMap[activityType] || 'other';
};

const INPUT_FILE = path.join(__dirname, '../data/cursus-with-grading.json');
const OUTPUT_BACHELOR = path.join(__dirname, '../data/bachelor-curriculum.json');
const OUTPUT_MASTER = path.join(__dirname, '../data/master-curriculum.json');

console.log('📖 Reading combined cursus file...');
const data = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));

// Extract bachelor data
console.log('🎓 Extracting Bachelor curriculum...');
const bachelorData = data.bachelor || {};
const bachelorModules = [];

// Convert bachelor structure to modules array
Object.entries(bachelorData).forEach(([yearKey, yearData]) => {
  if (yearKey === 'metadata' || yearKey === 'statistics') return;

  Object.entries(yearData).forEach(([moduleKey, moduleData]) => {
    if (typeof moduleData === 'object' && moduleData.code) {
      bachelorModules.push({
        id: moduleData.code || moduleKey,
        code: moduleData.code,
        name: moduleData.title || moduleData.code,
        title: moduleData.title || '',
        description: moduleData.description || '',
        credits: moduleData.credits || 5,
        semester: moduleData.semester || 1,
        year: parseInt(yearKey.replace(/\D/g, '')) || 1,
        section: 'bachelor',
        type: moduleData.type || 'core',
        category: moduleData.category || 'programming',
        cursusId: 'bachelor-epitech',
        phases: (moduleData.planning?.activities || []).map(activity => ({
          name: activity.name || 'Activité',
          type: mapActivityType(activity.type),
          startDate: activity.sessions?.[0]?.begin?.split(' ')[0] || undefined,
          hours: activity.totalDuration || 1,
          recurrence: 'once',
          workMode: 'individual',
          location: activity.location || '',
          resources: [],
          description: activity.description || '',
        })),
        planning: moduleData.planning || {},
      });
    }
  });
});

const bachelorCurriculum = {
  cursus: {
    id: 'bachelor-epitech',
    code: 'BACH',
    name: 'Bachelor Epitech',
    description: 'Programme Bachelor Epitech - 3 ans',
    duration: '3 ans',
    level: 'Undergraduate',
    color: 'bg-blue-500',
    icon: 'Code',
  },
  modules: bachelorModules,
};

// Extract master data
console.log('🎓 Extracting Master curriculum...');
const masterData = data.master || {};
const masterModules = [];

// Convert master structure to modules array
Object.entries(masterData).forEach(([yearKey, yearData]) => {
  if (yearKey === 'metadata' || yearKey === 'statistics') return;

  Object.entries(yearData).forEach(([moduleKey, moduleData]) => {
    if (typeof moduleData === 'object' && moduleData.code) {
      masterModules.push({
        id: moduleData.code || moduleKey,
        code: moduleData.code,
        name: moduleData.title || moduleData.code,
        title: moduleData.title || '',
        description: moduleData.description || '',
        credits: moduleData.credits || 5,
        semester: moduleData.semester || 1,
        year: parseInt(yearKey.replace(/\D/g, '')) || 1,
        section: 'master',
        type: moduleData.type || 'core',
        category: moduleData.category || 'programming',
        cursusId: 'master-epitech',
        phases: (moduleData.planning?.activities || []).map(activity => ({
          name: activity.name || 'Activité',
          type: mapActivityType(activity.type),
          startDate: activity.sessions?.[0]?.begin?.split(' ')[0] || undefined,
          hours: activity.totalDuration || 1,
          recurrence: 'once',
          workMode: 'individual',
          location: activity.location || '',
          resources: [],
          description: activity.description || '',
        })),
        planning: moduleData.planning || {},
      });
    }
  });
});

const masterCurriculum = {
  cursus: {
    id: 'master-epitech',
    code: 'MAST',
    name: 'Master Epitech',
    description: 'Programme Master Epitech - 2 ans',
    duration: '2 ans',
    level: 'Graduate',
    color: 'bg-purple-500',
    icon: 'Code',
  },
  modules: masterModules,
};

// Write output files
console.log('💾 Writing bachelor curriculum...');
fs.writeFileSync(OUTPUT_BACHELOR, JSON.stringify(bachelorCurriculum, null, 2), 'utf8');
console.log(`✅ Bachelor curriculum saved: ${bachelorModules.length} modules`);

console.log('💾 Writing master curriculum...');
fs.writeFileSync(OUTPUT_MASTER, JSON.stringify(masterCurriculum, null, 2), 'utf8');
console.log(`✅ Master curriculum saved: ${masterModules.length} modules`);

console.log('\n📊 Summary:');
console.log(`   Bachelor: ${bachelorModules.length} modules`);
console.log(`   Master: ${masterModules.length} modules`);
console.log(`\n✨ Files ready to import in Settings → Import/Export`);
