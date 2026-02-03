/**
 * API-based curriculum import/export utilities
 * Uses MongoDB API instead of localStorage
 */

import { getApiUrl } from '../config/api';
import apiService from '../services/apiService';

const API_URL = getApiUrl();

/**
 * Get JWT token from localStorage
 */
const getAuthToken = () => {
  const authStorage = localStorage.getItem('auth-storage');
  if (!authStorage) return null;

  try {
    const authData = JSON.parse(authStorage);
    return authData.state?.token || null;
  } catch (error) {
    console.error('Error parsing auth-storage:', error);
    return null;
  }
};

/**
 * Get headers with authentication
 */
const getAuthHeaders = () => {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  return headers;
};

/**
 * Import a curriculum to MongoDB via API
 * @param {Object} validatedData - Validated curriculum data from validateCurriculumData()
 * @returns {Object} - Import result summary
 * @throws {Error} - If API calls fail
 */
export const importCurriculumToAPI = async (validatedData) => {
  const { cursus, modules } = validatedData;

  try {
    // 1. Create the cursus
    const cursusResponse = await fetch(`${API_URL}/cursus`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({
        name: cursus.name,
        description: cursus.description || '',
        duration: cursus.duration || 'N/A',
        level: cursus.level || 'Undergraduate',
        color: cursus.color || 'bg-blue-500',
        icon: cursus.icon || 'Code',
        status: 'active',
        structure: cursus.structure || {},
        importedFrom: 'json',
        importedAt: new Date(),
      }),
    });

    if (!cursusResponse.ok) {
      const error = await cursusResponse.json();
      throw new Error(`Erreur création cursus: ${error.error || cursusResponse.statusText}`);
    }

    const createdCursus = await cursusResponse.json();

    // 2. Create modules with cursus reference
    const createdModules = [];
    const errors = [];

    for (const module of modules) {
      try {
        const moduleResponse = await fetch(`${API_URL}/modules`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            code: module.code,
            name: module.name,
            title: module.title || '',
            description: module.description || '',
            credits: module.credits || 5,
            semester: module.semester,
            year: module.year,
            section: module.section || 'bachelor',
            type: module.type || 'core',
            hours: module.hours || { lecture: 0, practical: 0, project: 0 },
            prerequisites: module.prerequisites || [],
            objectives: module.objectives || [],
            syllabus: module.syllabus || '',
            cursusId: createdCursus._id, // Link to created cursus
            defaultGradingTemplate: module.defaultGradingTemplate || '',
            phases: module.phases || [],
            planning: module.planning || {},
          }),
        });

        if (!moduleResponse.ok) {
          const error = await moduleResponse.json();
          errors.push(`${module.code}: ${error.error || moduleResponse.statusText}`);
        } else {
          const createdModule = await moduleResponse.json();
          createdModules.push(createdModule);
        }
      } catch (err) {
        errors.push(`${module.code}: ${err.message}`);
      }
    }

    // Check if there were any errors
    if (errors.length > 0 && createdModules.length === 0) {
      throw new Error(`Échec de l'import des modules:\n${errors.join('\n')}`);
    }

    return {
      success: true,
      cursus: createdCursus,
      modulesCount: createdModules.length,
      errors: errors.length > 0 ? errors : null,
      summary: {
        cursusId: createdCursus._id,
        cursusName: createdCursus.name,
        modulesImported: createdModules.map(m => ({
          code: m.code,
          name: m.name,
          phasesCount: m.phases?.length || 0,
        })),
      },
    };
  } catch (error) {
    throw new Error(`Erreur d'import: ${error.message}`);
  }
};

/**
 * Export a curriculum from MongoDB via API
 * @param {string} cursusId - MongoDB _id of the cursus to export
 * @returns {Object} - Curriculum data in JSON format
 * @throws {Error} - If API calls fail
 */
export const exportCurriculumFromAPI = async (cursusId) => {
  try {
    // 1. Fetch the cursus
    const cursusResponse = await fetch(`${API_URL}/cursus/${cursusId}`, {
      headers: getAuthHeaders(),
    });
    if (!cursusResponse.ok) {
      throw new Error('Cursus introuvable');
    }
    const cursus = await cursusResponse.json();

    // 2. Fetch modules for this cursus
    const modulesResponse = await fetch(`${API_URL}/modules?cursusId=${cursusId}`, {
      headers: getAuthHeaders(),
    });
    if (!modulesResponse.ok) {
      throw new Error('Erreur lors de la récupération des modules');
    }
    const modules = await modulesResponse.json();

    // 3. Clean the data for export (remove MongoDB-specific fields)
    const cleanModules = modules.map(m => {
      const { _id, __v, createdAt, updatedAt, ...rest } = m;
      return rest;
    });

    const { _id, __v, createdAt, updatedAt, ...cleanCursus } = cursus;

    return {
      cursus: cleanCursus,
      modules: cleanModules,
    };
  } catch (error) {
    throw new Error(`Erreur d'export: ${error.message}`);
  }
};

/**
 * Fetch all cursus from API for export dropdown
 * @returns {Array} - List of cursus
 */
export const fetchAllCursus = async () => {
  try {
    return await apiService.getCursus();
  } catch (error) {
    console.error('Erreur fetchAllCursus:', error);
    return [];
  }
};
