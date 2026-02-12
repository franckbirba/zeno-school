// Roles are fetched from the API via apiStore.fetchRoles()
// This module provides helpers that read from the store.

import { useApiStore } from '../store/apiStore';

// Get the current roles array from the store
export function getRoles() {
  return useApiStore.getState().roles;
}

// Get roleInfo (label + color) for a given role id
export function getRoleInfo(roleId) {
  return useApiStore.getState().getRoleInfo(roleId);
}
