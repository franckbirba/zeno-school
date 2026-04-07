import { useState, useMemo, useCallback } from 'react';

/**
 * Hook to manage dataset filtering and search
 * @param {object[]} data - Raw data array
 * @param {object} config - Dataset configuration
 * @returns {object} Filter state and filtered data
 */
export function useDatasetFilters(data, config) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});

  // Set a specific filter value
  const setFilter = useCallback((filterId, value) => {
    setFilters(prev => ({
      ...prev,
      [filterId]: value,
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilters({});
    setSearchTerm('');
  }, []);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    if (searchTerm) return true;
    return Object.values(filters).some(v => v !== '' && v !== null && v !== undefined);
  }, [searchTerm, filters]);

  // Apply filters and search to data
  const filteredData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    if (!config) return data;

    return data.filter(item => {
      // Apply search
      if (searchTerm && config.search?.fields) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = config.search.fields.some(field => {
          const value = item[field];
          if (value === null || value === undefined) return false;
          return String(value).toLowerCase().includes(searchLower);
        });
        if (!matchesSearch) return false;
      }

      // Apply filters
      if (config.filters) {
        for (const filterConfig of config.filters) {
          const filterValue = filters[filterConfig.id];

          // Skip empty filter values
          if (filterValue === '' || filterValue === null || filterValue === undefined) {
            continue;
          }

          const itemValue = item[filterConfig.field];

          // Handle different filter types
          switch (filterConfig.type) {
            case 'select':
              if (String(itemValue) !== String(filterValue)) {
                return false;
              }
              break;

            case 'multiselect':
              if (!Array.isArray(filterValue) || !filterValue.includes(itemValue)) {
                return false;
              }
              break;

            case 'range': {
              const [min, max] = filterValue;
              if (itemValue < min || itemValue > max) {
                return false;
              }
              break;
            }

            case 'boolean':
              if (Boolean(itemValue) !== Boolean(filterValue)) {
                return false;
              }
              break;

            default:
              // Default to exact match
              if (String(itemValue) !== String(filterValue)) {
                return false;
              }
          }
        }
      }

      return true;
    });
  }, [data, config, searchTerm, filters]);

  // Get active filters for display (chips)
  const activeFilters = useMemo(() => {
    const active = [];

    if (searchTerm) {
      active.push({
        id: 'search',
        label: `Recherche: "${searchTerm}"`,
        value: searchTerm,
      });
    }

    if (config?.filters) {
      for (const filterConfig of config.filters) {
        const filterValue = filters[filterConfig.id];
        if (filterValue !== '' && filterValue !== null && filterValue !== undefined) {
          // Find label for the value
          let label = filterValue;
          if (filterConfig.options) {
            const option = filterConfig.options.find(o => String(o.value) === String(filterValue));
            if (option) label = option.label;
          }

          active.push({
            id: filterConfig.id,
            label: `${filterConfig.label}: ${label}`,
            value: filterValue,
          });
        }
      }
    }

    return active;
  }, [searchTerm, filters, config]);

  // Remove a specific filter
  const removeFilter = useCallback((filterId) => {
    if (filterId === 'search') {
      setSearchTerm('');
    } else {
      setFilters(prev => ({
        ...prev,
        [filterId]: '',
      }));
    }
  }, []);

  return {
    // State
    searchTerm,
    filters,
    filteredData,
    hasActiveFilters,
    activeFilters,

    // Actions
    setSearchTerm,
    setFilter,
    clearFilters,
    removeFilter,
  };
}
