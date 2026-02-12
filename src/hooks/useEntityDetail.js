import { useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

/**
 * useEntityDetail — shared hook for detail pages.
 *
 * Handles the common boilerplate:
 *  - reading `id` from URL params
 *  - fetching store data if empty
 *  - finding the entity by `_id` / `id`
 *  - exposing `loading` state (derived from data availability)
 *
 * @param {Object}   options
 * @param {Function} options.store        Zustand hook (e.g. useApiStore)
 * @param {string}   options.dataKey      Key in store for the array (e.g. 'students')
 * @param {string}   options.fetchAction  Store action name to fetch data (e.g. 'fetchStudents')
 * @param {string}   [options.paramName]  URL param name — defaults to 'id'
 *
 * @returns {{ entity: Object|null, loading: boolean, id: string, navigate: Function, storeData: Object }}
 */
export function useEntityDetail({ store, dataKey, fetchAction, paramName = 'id' }) {
  const params = useParams();
  const navigate = useNavigate();
  const storeData = store();
  const items = storeData[dataKey] || [];
  const fetchFn = storeData[fetchAction];

  const id = params[paramName];

  // Fetch data if not already loaded
  useEffect(() => {
    if (items.length === 0 && fetchFn) {
      fetchFn();
    }
  }, [items.length, fetchFn]);

  // Find entity by _id or id
  const entity = useMemo(() => {
    if (items.length === 0 || !id) return null;
    return items.find(item =>
      String(item._id || item.id) === String(id)
    ) || null;
  }, [items, id]);

  // Derive loading from data availability — no useState needed
  const loading = items.length === 0;

  return { entity, loading, id, navigate, storeData };
}
