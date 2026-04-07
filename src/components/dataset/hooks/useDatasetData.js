import { useEffect, useMemo, useRef, useCallback } from 'react';
import { useApiStore } from '../../../store/apiStore';
import { useAppStore } from '../../../store/appStore';
import { useCrmStore } from '../../../store/crmStore';
import { useShallow } from 'zustand/react/shallow';

// Global cache to track which datasets have been fetched in this session
// This prevents multiple Dataset components from triggering the same fetch
const fetchedDatasets = new Set();

// Stable empty references to avoid creating new objects/arrays each render
const EMPTY_OBJ = {};
const EMPTY_ARR = [];

/**
 * Clear the fetch cache for a given dataKey so the next mount triggers a refetch.
 * Call this after imports or mutations that bypass the store's own fetch guards.
 */
export function clearDatasetCache(dataKey) {
  // Remove all cache entries that start with this dataKey
  for (const key of [...fetchedDatasets]) {
    if (key === dataKey || key.startsWith(dataKey + '{') || key.startsWith(dataKey + '"')) {
      fetchedDatasets.delete(key);
    }
  }
}

// Map of dataKey to fetch action name in apiStore
const FETCH_ACTION_MAP = {
  students: 'fetchStudents',
  promotions: 'fetchPromotions',
  payments: 'fetchPayments',
  modules: 'fetchModules',
  cursus: 'fetchCursus',
  candidates: 'fetchCandidates',
  attendance: 'fetchAttendance',
  grades: 'fetchGrades',
  installments: 'fetchInstallments',
  events: 'fetchEvents',
  academicRecords: 'fetchAcademicRecords',
  tigs: 'fetchTIGs',
  classCouncils: 'fetchClassCouncils',
  disciplinaryCouncils: 'fetchDisciplinaryCouncils',
  rooms: 'fetchRooms',
  inventory: 'fetchInventory',
  buildings: 'fetchBuildings',
  alumni: 'fetchAlumni',
  jobOffers: 'fetchJobOffers',
  badges: 'fetchBadges',
  achievements: 'fetchAchievements',
  pedagogicalTeam: 'fetchPedagogicalTeam',
  planningEvents: 'fetchPlanningEvents',
  planningTemplates: 'fetchPlanningTemplates',
  retroProjects: 'fetchRetroProjects',
  retroTasks: 'fetchRetroTasks',
  messageTemplates: 'fetchMessageTemplates',
  interviewSlots: 'fetchInterviewSlots',
  quizzes: 'fetchQuizzes',
  questions: 'fetchQuestions',
  enrollments: 'fetchEnrollments',
  pendingDocuments: 'fetchPendingDocuments',
  folders: 'fetchFolders',
  explorerDocuments: 'fetchExplorerDocuments',
  instagramPosts: 'fetchInstagramPosts',
  linkedinPosts: 'fetchLinkedinPosts',
  facebookPosts: 'fetchFacebookPosts',
  tiktokPosts: 'fetchTiktokPosts',
  youtubePosts: 'fetchYoutubePosts',
  gbpReviews: 'fetchGbpReviews',
  forms: 'fetchForms',
  utmLinks: 'fetchUTMLinks',
  teachers: 'fetchTeachers',
  contacts: 'fetchContacts',
  partners: 'fetchPartners',
  campaigns: 'fetchCampaigns',
  meetingSlots: 'fetchMeetingSlots',
  automations: 'fetchAutomations',
  internships: 'fetchInternships',
  dropoutAlerts: 'fetchDropoutAlerts',
  personas: 'fetchPersonas',
  tasks: 'fetchTasks',
  notifications: 'fetchNotifications',
};

/**
 * Hook to fetch and manage dataset data
 * Uses Zustand selectors to prevent unnecessary re-renders
 *
 * @param {object} config - Dataset configuration
 * @param {object} options - Additional options
 * @param {string} options.parentId - Parent entity ID for nested datasets
 * @param {string} options.parentField - Field name linking to parent
 * @param {object} options.context - Additional context to pass to fetch actions
 * @returns {object} Data, loading state, error, and refetch function
 */
export function useDatasetData(config, options = {}) {
  const { parentId, parentField, context = {} } = options;

  const dataKey = config?.dataSource?.dataKey;
  const enricher = config?.dataSource?.enricher;
  const storeType = config?.dataSource?.store || 'apiStore';
  const configId = config?.id;

  // ---- Targeted store subscriptions ----
  // Only reactive for the store type that matches this dataset's config.
  // Non-matching selectors return `undefined` (stable ref → no re-render).
  const apiRawData = useApiStore(s => storeType === 'apiStore' && dataKey ? s[dataKey] : undefined);
  const appRawData = useAppStore(s => storeType === 'appStore' && dataKey ? s[dataKey] : undefined);
  const crmRawData = useCrmStore(s => storeType === 'crmStore' && dataKey ? s[dataKey] : undefined);
  const rawData = apiRawData ?? appRawData ?? crmRawData ?? EMPTY_ARR;

  // Loading and error: always from apiStore, targeted by dataKey
  const loading = useApiStore(s => dataKey ? (s.loading?.[dataKey] || false) : false);
  const error = useApiStore(s => dataKey ? (s.errors?.[dataKey] || null) : null);

  // Memoize dependencies to prevent unnecessary re-renders
  const dependenciesRef = useRef([]);
  const prevConfigIdRef = useRef(null);

  if (prevConfigIdRef.current !== configId) {
    prevConfigIdRef.current = configId;
    dependenciesRef.current = config?.dataSource?.dependencies || [];
  }
  const dependencies = dependenciesRef.current;

  // Dependency data: shallow-compared subscriptions picking only needed keys.
  // When dependencies is empty (most datasets), returns EMPTY_OBJ (stable → no re-render).
  const depDataFromApi = useApiStore(useShallow(s => {
    const deps = dependencies.filter(d => !d.store || d.store === 'apiStore');
    if (!deps.length) return EMPTY_OBJ;
    const r = {};
    for (const d of deps) r[d.dataKey] = s[d.dataKey] || EMPTY_ARR;
    return r;
  }));
  const depDataFromApp = useAppStore(useShallow(s => {
    const deps = dependencies.filter(d => d.store === 'appStore');
    if (!deps.length) return EMPTY_OBJ;
    const r = {};
    for (const d of deps) r[d.dataKey] = s[d.dataKey] || EMPTY_ARR;
    return r;
  }));
  const depDataFromCrm = useCrmStore(useShallow(s => {
    const deps = dependencies.filter(d => d.store === 'crmStore');
    if (!deps.length) return EMPTY_OBJ;
    const r = {};
    for (const d of deps) r[d.dataKey] = s[d.dataKey] || EMPTY_ARR;
    return r;
  }));

  // Track previous cache key to detect context changes
  const prevCacheKeyRef = useRef(null);

  // Fetch data on mount or when context changes
  useEffect(() => {
    // Use global cache to prevent multiple fetches of the same dataKey
    if (!dataKey) return;

    // Build fetch params from context (e.g., { currentFolder: 'xyz' } -> { folderId: 'xyz' })
    const fetchParams = {};
    if (context.currentFolder !== undefined) {
      fetchParams.folderId = context.currentFolder;
    }
    // Add any other context properties as-is
    Object.keys(context).forEach(key => {
      if (key !== 'currentFolder' && context[key] !== undefined) {
        fetchParams[key] = context[key];
      }
    });

    // Create a unique cache key including params
    const cacheKey = dataKey + JSON.stringify(fetchParams);

    // Detect mount vs context change within a living component
    const isFirstMount = prevCacheKeyRef.current === null;
    const contextChanged = !isFirstMount && prevCacheKeyRef.current !== cacheKey;
    prevCacheKeyRef.current = cacheKey;

    // Context-dependent datasets (e.g. file explorer with folderId) must re-fetch on
    // every mount because route changes remount the component and the store may hold
    // stale data from a different context (e.g. a different folder).
    const hasContext = Object.keys(context).length > 0;
    const needsForceFetch = contextChanged || (isFirstMount && hasContext);

    // Use getState() for fetch actions — they are stable functions
    // that don't need reactive subscriptions
    const apiState = useApiStore.getState();

    if (!fetchedDatasets.has(cacheKey) || needsForceFetch) {
      fetchedDatasets.add(cacheKey);
      const actionName = FETCH_ACTION_MAP[dataKey];
      const mainFetchFn = actionName ? apiState[actionName] : null;
      if (mainFetchFn) {
        mainFetchFn(fetchParams, needsForceFetch ? { force: true } : undefined);
      }
    }

    // Also fetch dependencies for enrichment (only once)
    dependencies.forEach(dep => {
      if (!fetchedDatasets.has(dep.dataKey)) {
        fetchedDatasets.add(dep.dataKey);
        const depActionName = FETCH_ACTION_MAP[dep.dataKey];
        const depFetchFn = depActionName ? apiState[depActionName] : null;
        if (depFetchFn) depFetchFn();
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataKey, context]);

  // Filter by parent if nested dataset
  const filteredData = useMemo(() => {
    if (!rawData) return EMPTY_ARR;

    if (parentId && parentField) {
      return rawData.filter(item => {
        const itemParentId = item[parentField];
        return String(itemParentId) === String(parentId);
      });
    }

    return rawData;
  }, [rawData, parentId, parentField]);

  // Build merged store data for enricher
  const mergedStoreData = useMemo(() => {
    if (!enricher || !dependencies.length) return { [dataKey]: rawData };
    return { [dataKey]: rawData, ...depDataFromApi, ...depDataFromApp, ...depDataFromCrm };
  }, [dataKey, rawData, enricher, dependencies.length, depDataFromApi, depDataFromApp, depDataFromCrm]);

  // Enrich data with computed fields
  const data = useMemo(() => {
    if (!filteredData || !enricher) return filteredData;
    return filteredData.map(item => enricher(item, mergedStoreData));
  }, [filteredData, enricher, mergedStoreData]);

  // Refetch function (bypasses store-level "already loaded" guards)
  const refetch = useCallback(() => {
    // Build fetch params from context
    const fetchParams = {};
    if (context.currentFolder !== undefined) {
      fetchParams.folderId = context.currentFolder;
    }
    Object.keys(context).forEach(key => {
      if (key !== 'currentFolder' && context[key] !== undefined) {
        fetchParams[key] = context[key];
      }
    });

    const apiState = useApiStore.getState();
    const actionName = FETCH_ACTION_MAP[dataKey];
    const fetchFn = actionName ? apiState[actionName] : null;
    if (fetchFn) fetchFn(fetchParams, { force: true });
  }, [dataKey, context]);

  // Minimal store object for Dataset.jsx modal save/delete handlers
  const storeActions = useMemo(() => {
    const state = useApiStore.getState();
    const actions = {};
    const { fetchAction: fa, updateAction, createAction, deleteAction } = config?.dataSource || {};
    if (fa) actions[fa] = state[fa];
    if (updateAction) actions[updateAction] = state[updateAction];
    if (createAction) actions[createAction] = state[createAction];
    if (deleteAction) actions[deleteAction] = state[deleteAction];
    return {
      [dataKey]: rawData,
      loading: { [dataKey]: loading },
      errors: { [dataKey]: error },
      ...actions,
    };
  }, [dataKey, rawData, loading, error, config?.dataSource]);

  return {
    data,
    loading,
    error,
    refetch,
    store: storeActions,
  };
}

/**
 * Hook to get options for a filter from store
 * Uses targeted selectors to prevent unnecessary re-renders
 *
 * @param {object} optionsSource - Options source configuration
 * @returns {object[]} Array of options
 */
export function useFilterOptions(optionsSource) {
  const storeType = optionsSource?.store || 'apiStore';
  const dataKey = optionsSource?.dataKey;
  const valueField = optionsSource?.valueField || '_id';
  const labelField = optionsSource?.labelField || 'name';

  // Only subscribe to the specific data key from the relevant store
  const apiData = useApiStore(s => storeType === 'apiStore' && dataKey ? s[dataKey] : undefined);
  const appData = useAppStore(s => storeType === 'appStore' && dataKey ? s[dataKey] : undefined);
  const crmData = useCrmStore(s => storeType === 'crmStore' && dataKey ? s[dataKey] : undefined);
  const data = (apiData ?? appData ?? crmData) || EMPTY_ARR;

  // Memoize the options array to prevent unnecessary re-renders
  const options = useMemo(() => {
    // Early return for no options source
    if (!optionsSource) return EMPTY_ARR;

    // Handle static options
    if (optionsSource.type === 'years') {
      const { range } = optionsSource;
      return Array.from(
        { length: range[1] - range[0] + 1 },
        (_, i) => ({
          value: String(range[0] + i),
          label: String(range[0] + i),
        })
      );
    }

    // Return options from data, deduplicated by value
    // Always stringify values to ensure consistent comparison with URL params
    const seen = new Set();
    const uniqueOptions = [];
    for (const item of data) {
      const raw = item[valueField] || item._id || item.id;
      if (raw == null) continue;
      const value = String(raw);
      if (!seen.has(value)) {
        seen.add(value);
        uniqueOptions.push({
          value,
          label: typeof labelField === 'function'
            ? labelField(item)
            : item[labelField] || item.name || value,
        });
      }
    }
    return uniqueOptions;
  }, [optionsSource, data, valueField, labelField]);

  return options;
}

/**
 * Extract unique options from data for a specific field
 * @param {object[]} data - Dataset array
 * @param {string} field - Field name to extract values from
 * @param {object} labelMap - Optional map of value -> label for display
 * @param {string} allLabel - Label for the "all" option
 * @returns {object[]} Array of options with value and label
 */
export function extractUniqueOptions(data, field, labelMap = {}, allLabel = 'Tous') {
  if (!data || !Array.isArray(data) || !field) return [];

  // Extract unique non-null values (handle both arrays and single values)
  const allValues = new Set();
  data.forEach(item => {
    const value = item[field];
    if (Array.isArray(value)) {
      // If field is an array, add each element
      value.forEach(v => {
        if (v !== null && v !== undefined && v !== '') {
          allValues.add(v);
        }
      });
    } else if (value !== null && value !== undefined && value !== '') {
      // If field is a single value
      allValues.add(value);
    }
  });

  const uniqueValues = [...allValues].sort();

  // Build options array
  return [
    { value: '', label: allLabel },
    ...uniqueValues.map(value => ({
      value: String(value),
      label: labelMap[value] || formatLabel(value),
    })),
  ];
}

/**
 * Format a value as a readable label (capitalize, handle kebab-case, etc.)
 * @param {string} value - Raw value
 * @returns {string} Formatted label
 */
function formatLabel(value) {
  if (typeof value !== 'string') return String(value);

  // Handle kebab-case and snake_case
  return value
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase());
}
