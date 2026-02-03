import { create } from 'zustand';

/**
 * Store for managing navigation between modules with parameters
 * Used when one module needs to navigate to another with context (e.g., open a specific event)
 */
const useNavigationStore = create((set, get) => ({
  // Target module to navigate to
  targetModule: null,
  // Parameters to pass to the target module
  params: {},
  // Callback to set the active module (set by App.jsx)
  setActiveModuleCallback: null,

  // Initialize the store with the setActiveModule callback from App.jsx
  initialize: (setActiveModule) => {
    set({ setActiveModuleCallback: setActiveModule });
  },

  // Navigate to a module with optional parameters
  navigateTo: (module, params = {}) => {
    const { setActiveModuleCallback } = get();
    set({ targetModule: module, params });

    // If callback is available, navigate immediately
    if (setActiveModuleCallback) {
      setActiveModuleCallback(module);
    }
  },

  // Get and clear the navigation params (should be called by the target module on mount)
  consumeParams: () => {
    const { params, targetModule } = get();
    // Clear params after consuming
    set({ params: {}, targetModule: null });
    return params;
  },

  // Check if there are pending params for a specific module
  hasPendingParams: (module) => {
    const { targetModule, params } = get();
    return targetModule === module && Object.keys(params).length > 0;
  },

  // Get params without consuming them (for checking)
  getParams: () => get().params,

  // Clear all navigation state
  clear: () => set({ targetModule: null, params: {} }),
}));

export default useNavigationStore;
