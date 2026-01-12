/**
 * Formbricks API Integration Service
 * Handles form submissions retrieval and analytics
 */

const API_BASE_URL = 'http://localhost:3002/api/v1';

/**
 * Get API key from integration store
 */
const getApiKey = () => {
  // Will be retrieved from store in actual implementation
  return localStorage.getItem('formbricks_api_key') || '';
};

/**
 * Fetch all responses for a specific survey
 * @param {string} surveyId - The survey ID
 * @returns {Promise<Array>} Survey responses
 */
export const getSurveyResponses = async (surveyId) => {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error('Formbricks API key not configured');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/responses?surveyId=${surveyId}`, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch responses: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching Formbricks responses:', error);
    throw error;
  }
};

/**
 * Fetch a specific response by ID
 * @param {string} responseId - The response ID
 * @returns {Promise<Object>} Response details
 */
export const getResponse = async (responseId) => {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error('Formbricks API key not configured');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/responses/${responseId}`, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch response: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error('Error fetching Formbricks response:', error);
    throw error;
  }
};

/**
 * Fetch all surveys
 * @returns {Promise<Array>} List of surveys
 */
export const getSurveys = async () => {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error('Formbricks API key not configured');
  }

  try {
    const response = await fetch(`${API_BASE_URL}/surveys`, {
      method: 'GET',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch surveys: ${response.statusText}`);
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching Formbricks surveys:', error);
    throw error;
  }
};

/**
 * Fetch survey statistics
 * @param {string} surveyId - The survey ID
 * @returns {Promise<Object>} Survey statistics
 */
export const getSurveyStats = async (surveyId) => {
  const apiKey = getApiKey();

  if (!apiKey) {
    throw new Error('Formbricks API key not configured');
  }

  try {
    const responses = await getSurveyResponses(surveyId);

    // Calculate basic stats
    const totalResponses = responses.length;
    const completedResponses = responses.filter(r => r.finished).length;
    const completionRate = totalResponses > 0
      ? ((completedResponses / totalResponses) * 100).toFixed(1)
      : 0;

    return {
      totalResponses,
      completedResponses,
      completionRate: parseFloat(completionRate),
      responses,
    };
  } catch (error) {
    console.error('Error calculating survey stats:', error);
    throw error;
  }
};

/**
 * Transform Formbricks response to admission candidate format
 * @param {Object} response - Formbricks response object
 * @returns {Object} Candidate data
 */
export const transformResponseToCandidate = (response) => {
  const data = response.data || {};

  return {
    id: response.id,
    externalId: response.id,
    source: 'formbricks',
    submittedAt: response.createdAt,
    completed: response.finished,
    // Map common fields (adjust based on your form structure)
    firstName: data.firstName || data.prenom || '',
    lastName: data.lastName || data.nom || '',
    email: data.email || '',
    phone: data.phone || data.telephone || '',
    // Additional fields
    rawData: data,
  };
};

/**
 * Sync Formbricks responses to admission candidates
 * @param {string} surveyId - The survey ID for admission forms
 * @param {Function} addCandidateCallback - Callback to add candidate to store
 * @returns {Promise<Object>} Sync results
 */
export const syncResponsesToCandidates = async (surveyId, addCandidateCallback) => {
  try {
    const responses = await getSurveyResponses(surveyId);

    const results = {
      total: responses.length,
      synced: 0,
      errors: [],
    };

    for (const response of responses) {
      try {
        const candidate = transformResponseToCandidate(response);
        await addCandidateCallback(candidate);
        results.synced++;
      } catch (error) {
        results.errors.push({
          responseId: response.id,
          error: error.message,
        });
      }
    }

    return results;
  } catch (error) {
    console.error('Error syncing Formbricks responses:', error);
    throw error;
  }
};

export default {
  getSurveyResponses,
  getResponse,
  getSurveys,
  getSurveyStats,
  transformResponseToCandidate,
  syncResponsesToCandidates,
};
