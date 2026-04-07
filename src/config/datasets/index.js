/**
 * Dataset Configuration Registry
 * Central registry for all dataset configurations
 */

import { studentsConfig } from './students.config';
import { promotionsConfig } from './promotions.config';
import { modulesConfig } from './modules.config';
import { cursusConfig } from './cursus.config';
import { projectsConfig } from './projects.config';
import { pedagogicalTeamConfig } from './pedagogicalTeam.config';
import { teachersConfig } from './teachers.config';
import { tigConfig } from './tig.config';
import { classCouncilsConfig } from './classCouncils.config';
import { disciplinaryCouncilsConfig } from './disciplinaryCouncils.config';
import { paymentsConfig, studentTuitionConfig } from './payments.config';
import { enrollmentsConfig } from './enrollments.config';
import { interviewSlotsConfig } from './interviewSlots.config';
import { quizzesConfig, questionsConfig } from './quizzes.config';
import { messageTemplatesConfig } from './messageTemplates.config';
import { documentTemplatesConfig } from './documentTemplates.config';
import { sentDocumentsConfig } from './sentDocuments.config';
import { jobOffersConfig } from './jobOffers.config';
import { internshipsConfig } from './internships.config';
import { alumniConfig } from './alumni.config';
import { achievementsConfig } from './achievements.config';
import { buildingsConfig } from './buildings.config';
import { roomsConfig } from './rooms.config';
import { inventoryConfig } from './inventory.config';
import { eventsConfig } from './events.config';
import { candidatesConfig } from './candidates.config';
import { gradeModulesConfig } from './gradeModules.config';
import { gradeStudentsConfig } from './gradeStudents.config';
import { planningEventsConfig } from './planningEvents.config';
import { planningTemplatesConfig } from './planningTemplates.config';
import { contactsConfig } from './contacts.config';
import { gradesImportConfig } from './gradesImport.config';
import { attendanceConfig } from './attendance.config';
import { retroProjectsConfig } from './retroProjects.config';
import { retroTasksConfig } from './retroTasks.config';
import { documentValidationsConfig } from './documentValidations.config';
import { fileExplorerConfig } from './fileExplorer.config';
import { meetingSlotsConfig } from './meetingSlots.config';
import { partnersConfig } from './partners.config';
import { campaignsConfig } from './campaigns.config';
import { automationsConfig } from './automations.config';
import { formsConfig } from './forms.config';
import { utmLinksConfig } from './utm-links.config';
import { marketingPipelineConfig } from './marketingPipeline.config';
import {
  instagramPostsConfig,
  linkedinPostsConfig,
  facebookPostsConfig,
  tiktokPostsConfig,
  youtubePostsConfig,
  gbpReviewsConfig,
} from './socialContent.config';

// Registry of all dataset configurations
const DATASET_CONFIGS = {
  students: studentsConfig,
  promotions: promotionsConfig,
  modules: modulesConfig,
  cursus: cursusConfig,
  projects: projectsConfig,
  pedagogicalTeam: pedagogicalTeamConfig,
  teachers: teachersConfig,
  tigs: tigConfig,
  classCouncils: classCouncilsConfig,
  disciplinaryCouncils: disciplinaryCouncilsConfig,
  payments: paymentsConfig,
  studentTuition: studentTuitionConfig,
  enrollments: enrollmentsConfig,
  interviewSlots: interviewSlotsConfig,
  quizzes: quizzesConfig,
  questions: questionsConfig,
  messageTemplates: messageTemplatesConfig,
  documentTemplates: documentTemplatesConfig,
  sentDocuments: sentDocumentsConfig,
  jobOffers: jobOffersConfig,
  internships: internshipsConfig,
  alumni: alumniConfig,
  achievements: achievementsConfig,
  buildings: buildingsConfig,
  rooms: roomsConfig,
  inventory: inventoryConfig,
  events: eventsConfig,
  candidates: candidatesConfig,
  gradeModules: gradeModulesConfig,
  gradeStudents: gradeStudentsConfig,
  planningEvents: planningEventsConfig,
  planningTemplates: planningTemplatesConfig,
  contacts: contactsConfig,
  'grades-import': gradesImportConfig,
  attendance: attendanceConfig,
  retroProjects: retroProjectsConfig,
  retroTasks: retroTasksConfig,
  documentValidations: documentValidationsConfig,
  fileExplorer: fileExplorerConfig,
  meetingSlots: meetingSlotsConfig,
  partners: partnersConfig,
  campaigns: campaignsConfig,
  automations: automationsConfig,
  forms: formsConfig,
  utmLinks: utmLinksConfig,
  marketingPipeline: marketingPipelineConfig,
  instagramPosts: instagramPostsConfig,
  linkedinPosts: linkedinPostsConfig,
  facebookPosts: facebookPostsConfig,
  tiktokPosts: tiktokPostsConfig,
  youtubePosts: youtubePostsConfig,
  gbpReviews: gbpReviewsConfig,
};

/**
 * Get a dataset configuration by ID
 * @param {string} configId - The dataset configuration ID
 * @returns {object} The dataset configuration
 */
export function getDatasetConfig(configId) {
  const config = DATASET_CONFIGS[configId];
  if (!config) {
    return null;
  }
  return config;
}

/**
 * Get all dataset configurations
 * @returns {object[]} Array of all dataset configurations
 */
export function getAllDatasetConfigs() {
  return Object.values(DATASET_CONFIGS);
}

/**
 * Check if a dataset config exists
 * @param {string} configId - The dataset configuration ID
 * @returns {boolean}
 */
export function hasDatasetConfig(configId) {
  return configId in DATASET_CONFIGS;
}

export {
  studentsConfig,
  promotionsConfig,
  modulesConfig,
  cursusConfig,
  projectsConfig,
  pedagogicalTeamConfig,
  teachersConfig,
  tigConfig,
  classCouncilsConfig,
  disciplinaryCouncilsConfig,
  paymentsConfig,
  studentTuitionConfig,
  enrollmentsConfig,
  interviewSlotsConfig,
  quizzesConfig,
  questionsConfig,
  messageTemplatesConfig,
  documentTemplatesConfig,
  sentDocumentsConfig,
  jobOffersConfig,
  internshipsConfig,
  alumniConfig,
  achievementsConfig,
  buildingsConfig,
  roomsConfig,
  inventoryConfig,
  eventsConfig,
  candidatesConfig,
  gradeModulesConfig,
  gradeStudentsConfig,
  planningEventsConfig,
  contactsConfig,
  gradesImportConfig,
  attendanceConfig,
  retroProjectsConfig,
  retroTasksConfig,
  documentValidationsConfig,
  fileExplorerConfig,
  meetingSlotsConfig,
  partnersConfig,
  campaignsConfig,
  automationsConfig,
  formsConfig,
  utmLinksConfig,
  marketingPipelineConfig,
  instagramPostsConfig,
  linkedinPostsConfig,
  facebookPostsConfig,
  tiktokPostsConfig,
  youtubePostsConfig,
  gbpReviewsConfig,
};
