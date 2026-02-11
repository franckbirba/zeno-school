import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * useURLState - Hook for syncing state with URL search params
 *
 * Usage:
 *   const [tab, setTab] = useURLState('tab', 'overview');
 *   const [page, setPage] = useURLState('page', 1, { parse: Number });
 *
 * @param {string} key - URL param key
 * @param {any} defaultValue - Default value when param is not in URL
 * @param {object} options - Options for parsing/serializing
 * @param {function} options.parse - Function to parse URL value (default: identity)
 * @param {function} options.serialize - Function to serialize value to URL (default: String)
 * @returns {[any, function]} - [value, setValue] tuple
 */
export function useURLState(key, defaultValue, options = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { parse = (v) => v, serialize = String } = options;

  // Get current value from URL or use default
  const value = useMemo(() => {
    const urlValue = searchParams.get(key);
    if (urlValue === null) return defaultValue;
    return parse(urlValue);
  }, [searchParams, key, defaultValue, parse]);

  // Set value in URL
  const setValue = useCallback((newValue) => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);

      // If setting to default value, remove from URL to keep it clean
      const serialized = serialize(newValue);
      if (newValue === defaultValue || serialized === serialize(defaultValue)) {
        newParams.delete(key);
      } else {
        newParams.set(key, serialized);
      }

      return newParams;
    }, { replace: true });
  }, [setSearchParams, key, defaultValue, serialize]);

  return [value, setValue];
}

/**
 * useURLTab - Specialized hook for tab navigation
 *
 * @param {string} defaultTab - Default tab value
 * @param {string} paramName - URL param name (default: 'tab')
 */
export function useURLTab(defaultTab, paramName = 'tab') {
  return useURLState(paramName, defaultTab);
}

/**
 * useURLPage - Specialized hook for pagination
 *
 * @param {number} defaultPage - Default page (default: 1)
 * @param {string} paramName - URL param name (default: 'page')
 */
export function useURLPage(defaultPage = 1, paramName = 'page') {
  return useURLState(paramName, defaultPage, {
    parse: (v) => Math.max(1, parseInt(v, 10) || 1),
    serialize: (v) => v === 1 ? '' : String(v),
  });
}

/**
 * useURLSearch - Specialized hook for search input
 *
 * @param {string} paramName - URL param name (default: 'q')
 */
export function useURLSearch(paramName = 'q') {
  return useURLState(paramName, '');
}

/**
 * useURLFilter - Specialized hook for filter dropdowns
 *
 * @param {string} filterKey - Filter param name
 * @param {string} defaultValue - Default filter value (default: '')
 */
export function useURLFilter(filterKey, defaultValue = '') {
  return useURLState(filterKey, defaultValue);
}

export default useURLState;
