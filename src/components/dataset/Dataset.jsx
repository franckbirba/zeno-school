import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Page,
  FilterSelect,
  ResultsCount,
  TabList,
  TabItem,
  Button,
  Flex,
  LoadingState,
} from '../ui';
import { useDatasetData, useFilterOptions, extractUniqueOptions } from './hooks';
import { TableView, GridView, VIEWS } from './views';
import DatasetEmptyState from './DatasetEmptyState';
import { getDatasetConfig } from '../../config/datasets';
import { useDatasetUIStore } from '../../store/datasetUIStore';
import { useApiStore } from '../../store/apiStore';
import { useAppStore } from '../../store/appStore';
import { useAuthStore } from '../../store/authStore';
import { useShallow } from 'zustand/react/shallow';
import * as Icons from 'lucide-react';
import { VIEW_ICONS } from './constants';
import { exportDataToExcel } from '../../utils/exportUtils';

/**
 * Dataset - Generic dataset component that renders any dataset from config
 *
 * Features:
 * - URL-synced pagination, search, and filters
 * - Multiple view modes (table, grid, calendar)
 * - Configurable actions and modals
 *
 * URL params:
 * - page: current page number
 * - q: search term
 * - view: active view mode
 * - [filterId]: filter values
 *
 * @param {object} props
 * @param {string} props.configId - Dataset configuration ID
 * @param {string} props.parentId - Parent entity ID for nested datasets
 * @param {string} props.parentField - Field name linking to parent
 * @param {function} props.onAction - Callback for actions (modals, custom handlers)
 * @param {object} props.modals - Map of modal components { modalId: Component }
 * @param {boolean} props.embedded - If true, skip Page wrapper and PageHeader (for embedding in other pages)
 * @param {number} props.pageSize - Items per page (default: 15, can be overridden by config.pageSize)
 * @param {object} props.context - Additional context to pass to fetch actions (e.g., { currentFolder: 'xyz' })
 * @param {Array} props.breadcrumbSuffix - Extra breadcrumb items appended to the main breadcrumb (e.g., folder path)
 */
export function Dataset({
  configId,
  parentId,
  parentField,
  onAction,
  modals = {},
  embedded = false,
  pageSize: propPageSize,
  customViews = {},
  headerExtra,
  breadcrumbSuffix,
  context = {},
}) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // Reactive: re-renders when user/rights change (e.g., via RoleSwitcher)
  const canImportExport = useAuthStore(s => {
    const user = s.user;
    if (!user) return false;
    if (user.role === 'director' || user.role === 'admin') return true;
    return user.rights?.includes('import_export') || false;
  });

  // Get configuration
  const config = useMemo(() => getDatasetConfig(configId), [configId]);

  // Determine default view
  const defaultView = config?.views?.find(v => v.default)?.id ||
                      config?.views?.[0]?.id ||
                      'table';

  // Default page size: config > prop > default (15)
  const defaultPageSize = config?.pageSize || propPageSize || 15;

  // ============================================================
  // URL-synced state
  // ============================================================

  // Page size from URL (or use default)
  const pageSize = useMemo(() => {
    const sizeParam = searchParams.get('size');
    return sizeParam ? Math.max(1, parseInt(sizeParam, 10)) : defaultPageSize;
  }, [searchParams, defaultPageSize]);

  // Page from URL (default to 1)
  const currentPage = useMemo(() => {
    const pageParam = searchParams.get('page');
    return pageParam ? Math.max(1, parseInt(pageParam, 10)) : 1;
  }, [searchParams]);

  // Search term from URL
  const searchTerm = useMemo(() => {
    return searchParams.get('q') || '';
  }, [searchParams]);

  // Active view from URL
  const activeView = useMemo(() => {
    return searchParams.get('view') || defaultView;
  }, [searchParams, defaultView]);

  // Filters from URL
  const filters = useMemo(() => {
    const filterValues = {};
    if (config?.filters) {
      for (const filterConfig of config.filters) {
        if (filterConfig.filterType === 'range') {
          // Range filters use _min and _max suffixed params
          const min = searchParams.get(filterConfig.id + '_min');
          const max = searchParams.get(filterConfig.id + '_max');
          if (min) filterValues[filterConfig.id + '_min'] = min;
          if (max) filterValues[filterConfig.id + '_max'] = max;
        } else {
          const value = searchParams.get(filterConfig.id);
          if (value) {
            filterValues[filterConfig.id] = value;
          }
        }
      }
    }
    return filterValues;
  }, [searchParams, config]);

  // Modal state (not URL-synced)
  const [activeModal, setActiveModal] = useState(null);
  const [modalData, setModalData] = useState(null);

  // ============================================================
  // URL update helpers
  // ============================================================

  const updateSearchParams = useCallback((updates, options = {}) => {
    const newParams = new URLSearchParams(searchParams);

    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, String(value));
      }
    }

    // Reset page to 1 when filters/search change (unless explicitly set)
    if (options.resetPage && !updates.page) {
      newParams.delete('page');
    }

    setSearchParams(newParams, { replace: true });
  }, [searchParams, setSearchParams]);

  // Page change handler
  const handlePageChange = useCallback((page) => {
    updateSearchParams({ page: page === 1 ? null : page });
  }, [updateSearchParams]);

  // Search change handler
  const handleSearchChange = useCallback((value) => {
    updateSearchParams({ q: value || null, page: null }, { resetPage: true });
  }, [updateSearchParams]);

  // Filter change handler - supports single filter or batch { key: value } for range
  const handleFilterChange = useCallback((filterIdOrBatch, value) => {
    if (typeof filterIdOrBatch === 'object' && filterIdOrBatch !== null) {
      // Batch update (e.g. range filter: { amount_min: '100', amount_max: '500' })
      updateSearchParams({ ...filterIdOrBatch, page: null }, { resetPage: true });
    } else {
      updateSearchParams({ [filterIdOrBatch]: value || null, page: null }, { resetPage: true });
    }
  }, [updateSearchParams]);

  // Page size change handler
  const handlePageSizeChange = useCallback((size) => {
    // Reset to page 1 when changing page size
    updateSearchParams({ size: size === defaultPageSize ? null : size, page: null });
  }, [updateSearchParams, defaultPageSize]);

  // View change handler
  const handleViewChange = useCallback((viewId) => {
    updateSearchParams({ view: viewId === defaultView ? null : viewId });
  }, [updateSearchParams, defaultView]);

  // ============================================================
  // Data fetching and filtering
  // ============================================================

  // Fetch data
  const { data, loading, error, refetch, store } = useDatasetData(config, {
    parentId,
    parentField,
    context,
  });

  // Apply search and filters to data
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
          // Handle range filters
          if (filterConfig.filterType === 'range') {
            const min = filters[filterConfig.id + '_min'];
            const max = filters[filterConfig.id + '_max'];
            if (min || max) {
              const numValue = parseFloat(item[filterConfig.field]);
              if (isNaN(numValue)) return false;
              if (min && numValue < parseFloat(min)) return false;
              if (max && numValue > parseFloat(max)) return false;
            }
            continue;
          }

          const filterValue = filters[filterConfig.id];

          // Skip empty filter values
          if (filterValue === '' || filterValue === null || filterValue === undefined) {
            continue;
          }

          const itemValue = item[filterConfig.field];

          // Handle arrayIncludes filter (filter arrays to see if they contain a value)
          if (filterConfig.filterType === 'arrayIncludes') {
            if (Array.isArray(itemValue)) {
              if (!itemValue.includes(filterValue)) {
                return false;
              }
            } else {
              return false;
            }
            continue;
          }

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

  // Calculate total pages
  const totalPages = Math.ceil(filteredData.length / pageSize);

  // Ensure current page is valid when filtered data changes
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      handlePageChange(1);
    }
  }, [currentPage, totalPages, handlePageChange]);

  // Check if any filters are active
  const hasActiveFilters = useMemo(() => {
    if (searchTerm) return true;
    return Object.values(filters).some(v => v !== '' && v !== null && v !== undefined);
  }, [searchTerm, filters]);

  // ============================================================
  // Register dataset UI in store (for Header to consume)
  // ============================================================
  const { register, update, unregister } = useDatasetUIStore();
  const registeredConfigId = useRef(null);

  // Build filter configs with resolved options for the store and column headers
  // Resolves optionsFromData (from current data) and optionsSource (from another store)

  // Collect all unique optionsSource keys needed by filters (stable from config)
  const filterSourceKeys = useMemo(() => {
    if (!config?.filters) return { api: [], app: [] };
    const apiKeys = [];
    const appKeys = [];
    for (const fc of config.filters) {
      if (fc.optionsSource?.dataKey) {
        if (fc.optionsSource.store === 'appStore') {
          if (!appKeys.includes(fc.optionsSource.dataKey)) appKeys.push(fc.optionsSource.dataKey);
        } else {
          if (!apiKeys.includes(fc.optionsSource.dataKey)) apiKeys.push(fc.optionsSource.dataKey);
        }
      }
    }
    return { api: apiKeys, app: appKeys };
  }, [config]);

  // Subscribe only to the specific store keys needed for filter options
  const filterApiData = useApiStore(useShallow(s => {
    if (!filterSourceKeys.api.length) return {};
    const r = {};
    for (const key of filterSourceKeys.api) r[key] = s[key] || [];
    return r;
  }));
  const filterAppData = useAppStore(useShallow(s => {
    if (!filterSourceKeys.app.length) return {};
    const r = {};
    for (const key of filterSourceKeys.app) r[key] = s[key] || [];
    return r;
  }));

  const resolvedFilterConfigs = useMemo(() => {
    if (!config?.filters) return [];
    return config.filters.map(fc => {
      // Range filters don't need options
      if (fc.filterType === 'range') return { ...fc };

      // Compute options from current data
      if (fc.optionsFromData && data?.length > 0) {
        const allLabel = fc.allLabel || `Tous les ${fc.label?.toLowerCase() || 'elements'}`;
        const resolved = extractUniqueOptions(data, fc.field, fc.labelMap || {}, allLabel);
        return { ...fc, resolvedOptions: resolved };
      }

      // Resolve options from another store (e.g. promotions, cursus)
      if (fc.optionsSource) {
        const sourceData = fc.optionsSource.store === 'appStore'
          ? (filterAppData[fc.optionsSource.dataKey] || [])
          : (filterApiData[fc.optionsSource.dataKey] || []);
        const valueField = fc.optionsSource.valueField || '_id';
        const labelField = fc.optionsSource.labelField || 'name';
        const seen = new Set();
        const uniqueOptions = [];
        for (const item of sourceData) {
          const value = String(item[valueField] || item._id || item.id);
          if (!seen.has(value)) {
            seen.add(value);
            uniqueOptions.push({
              value,
              label: typeof labelField === 'function' ? labelField(item) : (item[labelField] || item.name || ''),
            });
          }
        }
        const resolved = [{ value: '', label: 'Tous' }, ...uniqueOptions];
        return { ...fc, resolvedOptions: resolved };
      }

      return { ...fc };
    });
  }, [config, data, filterApiData, filterAppData]);

  // Register on mount / config change
  useEffect(() => {
    if (!config || embedded) return;
    registeredConfigId.current = configId;
    register({
      config,
      filterConfigs: resolvedFilterConfigs,
      totalCount: data?.length || 0,
      filteredCount: filteredData.length,
      onAction: handleAction,
      headerExtra,
      breadcrumbSuffix,
    });
    return () => {
      if (registeredConfigId.current === configId) {
        unregister();
        registeredConfigId.current = null;
      }
    };
  }, [configId, embedded]); // Only on mount/unmount or configId change

  // Update counts, filter options, and headerExtra when data/context changes
  useEffect(() => {
    if (!config || embedded || registeredConfigId.current !== configId) return;
    update({
      totalCount: data?.length || 0,
      filteredCount: filteredData.length,
      filterConfigs: resolvedFilterConfigs,
      headerExtra,
      breadcrumbSuffix,
    });
  }, [data, filteredData.length, resolvedFilterConfigs, headerExtra, breadcrumbSuffix]);

  // ============================================================
  // Action handlers
  // ============================================================

  // Handle row click -> open modal or navigate to detail
  const handleRowClick = useCallback((row) => {
    // If detailModal is configured, open modal instead of navigating
    if (config?.detailModal) {
      setActiveModal(config.detailModal);
      setModalData(row);
    } else if (config?.detailPath) {
      // Replace any :xxxId or :id parameter with the row's ID
      const rowId = row._id || row.id;
      const detailPath = config.detailPath.replace(/:(\w*[Ii]d)/, rowId);
      navigate(detailPath);
    } else {
      // No built-in detail handling — delegate to parent
      onAction?.('openDetail', row);
    }
  }, [config, navigate, onAction]);

  // Handle actions from views
  const handleAction = useCallback((action, payload) => {
    switch (action) {
      case 'openModal':
        if (modals?.[payload.modalId]) {
          setActiveModal(payload.modalId);
          setModalData(payload.data);
        } else {
          onAction?.(action, payload);
        }
        break;

      case 'closeModal':
        setActiveModal(null);
        setModalData(null);
        onAction?.(action, payload);
        break;

      case 'delete':
        if (config?.dataSource?.deleteAction && store[config.dataSource.deleteAction]) {
          const id = payload.data._id || payload.data.id;
          store[config.dataSource.deleteAction](id);
        }
        break;

      case 'refetch':
        refetch();
        break;

      case 'exportToExcel':
        if (config?.exportConfig) {
          exportDataToExcel(filteredData, config.exportConfig);
        }
        break;

      default:
        // Pass to parent handler
        onAction?.(action, payload);
    }
  }, [config, store, refetch, onAction, modals, filteredData]);

  // ============================================================
  // Render helpers
  // ============================================================

  // Render header actions
  const renderHeaderActions = () => {
    if (!config?.actions?.header) return null;

    // Filter out import/export actions if user lacks permission
    const visibleActions = config.actions.header.filter(action => {
      if (action.id === 'import' || action.id === 'export') {
        return canImportExport;
      }
      return true;
    });

    return (
      <Flex gap={2}>
        {visibleActions.map(action => {
          const Icon = Icons[action.icon];

          const handleClick = () => {
            if (action.navigateTo) {
              navigate(action.navigateTo);
            } else if (action.modal) {
              setActiveModal(action.modal);
              setModalData(null);
            } else if (action.handler) {
              handleAction(action.handler, {});
            } else {
              // Default: call onAction with action.id
              handleAction(action.id, {});
            }
          };

          return (
            <Button
              key={action.id}
              variant={action.variant || 'secondary'}
              icon={Icon}
              onClick={handleClick}
            >
              {action.label}
            </Button>
          );
        })}
      </Flex>
    );
  };

  // Render filters
  const renderFilters = () => {
    if (!config?.filters) return null;

    return config.filters.map(filterConfig => (
      <FilterSelectWithOptions
        key={filterConfig.id}
        filterConfig={filterConfig}
        value={filters[filterConfig.id] || ''}
        onChange={(value) => handleFilterChange(filterConfig.id, value)}
        data={data}
      />
    ));
  };

  // Get current view component (check customViews first, then global registry)
  const viewConfig = config?.views?.find(v => v.id === activeView);
  const ViewComponent = customViews[viewConfig?.component] || VIEWS[viewConfig?.component] || VIEWS[activeView] || TableView;

  // ============================================================
  // Render
  // ============================================================

  // Loading state
  if (loading && data.length === 0) {
    const loadingContent = <LoadingState message="Chargement..." />;
    return embedded ? loadingContent : <Page>{loadingContent}</Page>;
  }

  // Config not found
  if (!config) {
    const errorContent = (
      <div className="py-12 text-center">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Configuration non trouvee</h1>
        <p className="text-sm text-gray-500">La configuration "{configId}" n'existe pas.</p>
      </div>
    );
    return embedded ? errorContent : <Page>{errorContent}</Page>;
  }

  // Empty dataset — onboarding state (only when truly empty, not filtered)
  if (!loading && data.length === 0) {
    const emptyContent = <DatasetEmptyState config={config} />;
    return embedded ? emptyContent : <Page fillHeight>{emptyContent}</Page>;
  }

  // Main content - uses flex column to fill available height
  const content = (
    <div className="flex flex-col h-full gap-4">
      {/* Embedded mode: show inline filter bar since Header won't render it */}
      {embedded && (
        <div className="flex-shrink-0">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 h-9 px-3 bg-gray-50 border border-gray-200 rounded-lg min-w-[180px] flex-1 max-w-xs">
              <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder={config.search?.placeholder || 'Rechercher...'}
                className="bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none w-full"
              />
            </div>
            {renderFilters()}
            <Flex gap={3} align="center" className="flex-shrink-0 ml-auto">
              <ResultsCount
                count={filteredData.length}
                total={data.length}
                label={config.label?.toLowerCase() || 'element'}
              />
              {config.views && config.views.length > 1 && (
                <TabList value={activeView} onChange={handleViewChange}>
                  {config.views.map(view => (
                    <TabItem
                      key={view.id}
                      value={view.id}
                      icon={VIEW_ICONS[view.id]}
                      title={view.label}
                    />
                  ))}
                </TabList>
              )}
              {renderHeaderActions()}
            </Flex>
          </div>
        </div>
      )}

      <div className="flex-1 min-h-0 flex flex-col">
        <ViewComponent
          config={config}
          data={filteredData}
          onRowClick={(config?.detailPath || config?.detailModal || onAction) ? handleRowClick : undefined}
          loading={loading}
          error={error}
          onAction={handleAction}
          fillHeight
          // Controlled pagination from URL
          page={currentPage}
          pageSize={pageSize}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          // Column filters (for Excel-like table headers)
          filterConfigs={resolvedFilterConfigs}
          filters={filters}
          onFilterChange={handleFilterChange}
        />
      </div>

      {/* Render active modal */}
      {activeModal && modals[activeModal] && (
        React.createElement(modals[activeModal], {
          isOpen: true,
          data: modalData,
          onClose: () => handleAction('closeModal'),
          // For detail modals (view-only), provide onRefresh
          onRefresh: refetch,
          // For form modals (create/edit), provide onSave
          onSave: async (formData) => {
            try {
              if (modalData) {
                // Edit mode
                if (config.dataSource?.updateAction && store[config.dataSource.updateAction]) {
                  await store[config.dataSource.updateAction](modalData._id || modalData.id, formData);
                }
              } else {
                // Create mode
                if (config.dataSource?.createAction && store[config.dataSource.createAction]) {
                  await store[config.dataSource.createAction](formData);
                }
              }
              handleAction('closeModal');
              refetch();
            } catch (err) {
              console.error('Save error:', err);
              alert(`Erreur: ${err.message}`);
            }
          },
        })
      )}
    </div>
  );

  // Return with or without Page wrapper
  // Use fillHeight for full-page datasets to enable scrollable tables with fixed pagination
  return embedded ? content : <Page fillHeight>{content}</Page>;
}

/**
 * FilterSelect with automatic options loading
 * Supports:
 * - Static options (filterConfig.options)
 * - Options from another store dataset (filterConfig.optionsSource)
 * - Dynamic options from current data (filterConfig.optionsFromData)
 */
function FilterSelectWithOptions({ filterConfig, value, onChange, data }) {
  // Use hook to get options from another store if optionsSource is configured
  const storeOptions = useFilterOptions(filterConfig.optionsSource);

  // Memoize options extracted from data to prevent unnecessary re-renders
  const dataOptions = useMemo(() => {
    if (!filterConfig.optionsFromData) return null;
    const allLabel = filterConfig.allLabel || `Tous les ${filterConfig.label?.toLowerCase() || 'elements'}`;
    return extractUniqueOptions(
      data,
      filterConfig.field,
      filterConfig.labelMap || {},
      allLabel
    );
  }, [data, filterConfig]);

  // Determine which options to use
  const options = useMemo(() => {
    if (filterConfig.options) {
      return filterConfig.options;
    } else if (filterConfig.optionsFromData) {
      return dataOptions || [];
    } else if (filterConfig.optionsSource) {
      return storeOptions;
    }
    return [];
  }, [filterConfig, dataOptions, storeOptions]);

  return (
    <FilterSelect
      value={value}
      onChange={onChange}
      options={options}
      placeholder={filterConfig.label}
    />
  );
}

export default Dataset;
