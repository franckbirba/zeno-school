import { create } from 'zustand';

/**
 * datasetUIStore - Bridge between Dataset component and Header
 *
 * When a Dataset page mounts, it registers its config (search, filters, views, actions)
 * and keeps counts updated. The Header reads this store to render contextual controls.
 * When the Dataset unmounts, it unregisters and the Header reverts to default.
 */
export const useDatasetUIStore = create((set, get) => ({
  // Dataset config (null = no dataset page active)
  config: null,

  // Filter configs with computed options: [{ id, label, field, options, ... }]
  filterConfigs: [],

  // Counts
  totalCount: 0,
  filteredCount: 0,

  // Extra JSX to render in the header (e.g. tab switchers)
  headerExtra: null,

  // Extra breadcrumb items appended to the route-based breadcrumb (e.g., folder path)
  // Array of { label, path } objects
  breadcrumbSuffix: null,

  // Action handler ref - Dataset registers its handleAction callback
  _actionHandler: null,

  // Register a dataset (called on mount)
  register: ({ config, filterConfigs, totalCount, filteredCount, onAction, headerExtra, breadcrumbSuffix }) =>
    set({ config, filterConfigs, totalCount, filteredCount, _actionHandler: onAction || null, headerExtra: headerExtra || null, breadcrumbSuffix: breadcrumbSuffix || null }),

  // Update counts and filter options (called on data/filter change)
  update: (data) => set((state) => ({ ...state, ...data })),

  // Dispatch an action from Header to Dataset
  dispatchAction: (action, payload) => {
    const handler = get()._actionHandler;
    if (handler) handler(action, payload);
  },

  // Unregister (called on unmount)
  unregister: () =>
    set({ config: null, filterConfigs: [], totalCount: 0, filteredCount: 0, _actionHandler: null, headerExtra: null, breadcrumbSuffix: null }),
}));
