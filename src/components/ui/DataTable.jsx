import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, Download, ArrowUp, ArrowDown, ChevronDown, X } from 'lucide-react';
import { Pagination, FullPagination } from './Pagination';

/**
 * DataTable - Clean data table with search, filter, sort, pagination
 *
 * Supports both controlled and uncontrolled pagination:
 * - Controlled: pass `page` and `onPageChange` props (for URL-synced pagination)
 * - Uncontrolled: component manages its own page state internally
 *
 * Column filters (Excel-like):
 * - columnFilters: Map<columnKey, { filterId, options, value }>
 * - onColumnFilterChange(filterId, value): callback when a column filter changes
 */
export function DataTable({
  columns = [],
  data = [],
  pageSize = 15,
  // Controlled pagination props
  page,
  onPageChange,
  onPageSizeChange,
  totalItems,
  // Column filters (Excel-like)
  columnFilters = {},
  onColumnFilterChange,
  // Initial sort
  initialSort,
  // Other props
  emptyMessage = 'Aucune donnee',
  emptyIcon: EmptyIcon,
  onRowClick,
  striped = false,
  hoverable = true,
  bordered = false,
  title,
  subtitle,
  showToolbar = false,
  searchPlaceholder = 'Rechercher...',
  onSearch,
  onExport,
  className = ''
}) {
  // Determine if pagination is controlled externally
  const isControlled = page !== undefined && onPageChange !== undefined;

  // Internal state for uncontrolled mode
  const [internalPage, setInternalPage] = useState(1);
  const [sortConfig, setSortConfig] = useState(
    initialSort ? { key: initialSort.key, field: initialSort.field || initialSort.key, direction: initialSort.direction || 'asc' }
      : { key: null, field: null, direction: null }
  );
  const [searchValue, setSearchValue] = useState('');
  const [openHeaderMenu, setOpenHeaderMenu] = useState(null);

  // Use controlled or internal page
  const currentPage = isControlled ? page : internalPage;
  const handlePageChange = isControlled ? onPageChange : setInternalPage;

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;

    const sortField = sortConfig.field || sortConfig.key;
    return [...data].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      const comparison = aVal < bVal ? -1 : 1;
      return sortConfig.direction === 'desc' ? -comparison : comparison;
    });
  }, [data, sortConfig]);

  // Pagination calculations
  const effectiveTotalItems = totalItems ?? sortedData.length;
  const totalPages = Math.ceil(effectiveTotalItems / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = sortedData.slice(startIndex, startIndex + pageSize);

  // Reset to page 1 when data changes (uncontrolled mode only)
  useEffect(() => {
    if (!isControlled) {
      setInternalPage(1);
    }
  }, [data.length, isControlled]);

  const handleSort = (key, direction, sortField) => {
    if (direction) {
      setSortConfig({ key, field: sortField || key, direction });
    } else {
      setSortConfig((prev) => {
        if (prev.key !== key) return { key, field: sortField || key, direction: 'asc' };
        if (prev.direction === 'asc') return { key, field: sortField || key, direction: 'desc' };
        return { key: null, field: null, direction: null };
      });
    }
  };

  const getAlignClass = (align) => {
    switch (align) {
      case 'center': return 'text-center';
      case 'right': return 'text-right';
      default: return 'text-left';
    }
  };

  // Get responsive visibility class based on breakpoint
  const getResponsiveClass = (responsive) => {
    switch (responsive) {
      case 'sm': return 'hidden sm:table-cell';
      case 'md': return 'hidden md:table-cell';
      case 'lg': return 'hidden lg:table-cell';
      case 'xl': return 'hidden xl:table-cell';
      default: return '';
    }
  };

  // Close header menu when clicking outside
  useEffect(() => {
    if (!openHeaderMenu) return;
    const handleClick = (e) => {
      if (!e.target.closest('[data-column-menu]')) {
        setOpenHeaderMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [openHeaderMenu]);

  // Check if any column has an active filter
  const hasActiveColumnFilter = (colKey) => {
    const f = columnFilters[colKey];
    if (!f) return false;
    if (f.filterType === 'range') return !!(f.min || f.max);
    return !!f.value;
  };

  return (
    <div className={`bg-white flex flex-col ${bordered ? 'border border-gray-200 rounded-lg' : ''} ${className}`}>
      {/* Header */}
      {(title || subtitle) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-gray-900">{title}</span>
            {subtitle && (
              <span className="text-sm text-gray-500">{subtitle}</span>
            )}
          </div>
        </div>
      )}

      {/* Control bar */}
      {showToolbar && (
        <div className="flex items-center gap-3 px-5 py-3 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2 h-9 px-3 bg-gray-50 border border-gray-200 rounded-lg flex-1 max-w-xs">
            <Search size={16} className="text-gray-400" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                onSearch?.(e.target.value);
              }}
              placeholder={searchPlaceholder}
              className="bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none w-full"
            />
          </div>
          <div className="flex-1" />
          {onExport && (
            <button
              onClick={onExport}
              className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Download size={14} />
              <span>Exporter</span>
            </button>
          )}
        </div>
      )}

      {/* Table - scrollable area */}
      <div className="flex-1 overflow-auto min-h-0">
        <table className="w-full table-fixed min-w-[600px]">
          {/* Headers row */}
          <thead>
            <tr className="border-b border-gray-100">
              {columns.map((col) => {
                // Skip actions column
                const isActionCol = col.key === '_actions';
                const colFilter = columnFilters[col.key];
                const isFilterActive = hasActiveColumnFilter(col.key);
                const isSorted = sortConfig.key === col.key;
                const isMenuOpen = openHeaderMenu === col.key;

                // Compute active filter label
                let filterLabel = null;
                if (isFilterActive && colFilter) {
                  try {
                    if (colFilter.filterType === 'range') {
                      const mn = colFilter.min;
                      const mx = colFilter.max;
                      if (mn && mx) filterLabel = mn + '-' + mx;
                      else if (mn) filterLabel = '>' + mn;
                      else if (mx) filterLabel = '<' + mx;
                    } else if (colFilter.value && Array.isArray(colFilter.options)) {
                      const match = colFilter.options.find(o => String(o.value) === String(colFilter.value));
                      filterLabel = match ? match.label : colFilter.value;
                    }
                  } catch (_) { /* safe fallback */ }
                }

                return (
                  <th
                    key={col.key}
                    className={`py-2.5 px-3 font-medium text-gray-700 relative ${getAlignClass(col.align)} ${getResponsiveClass(col.responsive)}`}
                    style={col.width ? { width: col.width } : undefined}
                  >
                    {isActionCol ? (
                      <span className="text-sm">{col.label}</span>
                    ) : (
                      <div className="inline-flex flex-col group" data-column-menu>
                        {/* Row 1: label + sort + chevron */}
                        <div className="inline-flex items-center gap-1">
                          <button
                            className={`inline-flex items-center gap-1 text-sm select-none transition-colors ${
                              isFilterActive ? 'text-[var(--accent-secondary)]' : 'hover:text-gray-900'
                            }`}
                            onClick={() => handleSort(col.key, undefined, col.sortField)}
                          >
                            <span className="truncate">{col.label}</span>
                            {isSorted && (
                              <span className="text-[var(--accent-secondary)] flex-shrink-0">
                                {sortConfig.direction === 'asc' ? <ArrowUp size={12} strokeWidth={2} /> : <ArrowDown size={12} strokeWidth={2} />}
                              </span>
                            )}
                          </button>

                          {/* Filter/menu trigger */}
                          {colFilter && (
                            <button
                              className={`p-0.5 rounded transition-colors flex-shrink-0 ${
                                isFilterActive || isMenuOpen
                                  ? 'text-[var(--accent-secondary)]'
                                  : 'text-gray-300 hover:text-gray-500'
                              }`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenHeaderMenu(isMenuOpen ? null : col.key);
                              }}
                            >
                              <ChevronDown size={14} strokeWidth={2} />
                            </button>
                          )}
                        </div>

                        {/* Row 2: active filter value */}
                        {filterLabel && (
                          <span className="text-[10px] leading-tight text-[var(--accent-secondary)] opacity-80 truncate">{filterLabel}</span>
                        )}

                        {/* Dropdown menu */}
                        {isMenuOpen && colFilter && (
                          <ColumnHeaderMenu
                            col={col}
                            sortConfig={sortConfig}
                            onSort={(dir) => {
                              handleSort(col.key, dir, col.sortField);
                              setOpenHeaderMenu(null);
                            }}
                            filter={colFilter}
                            onFilterChange={(value) => {
                              if (colFilter && onColumnFilterChange) {
                                if (typeof value === 'object' && value !== null && ('min' in value || 'max' in value)) {
                                  onColumnFilterChange({
                                    [colFilter.filterId + '_min']: value.min || null,
                                    [colFilter.filterId + '_max']: value.max || null,
                                  });
                                } else {
                                  onColumnFilterChange(colFilter.filterId, value);
                                }
                              }
                              setOpenHeaderMenu(null);
                            }}
                          />
                        )}
                      </div>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          {/* Data rows */}
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-12 text-center">
                  {EmptyIcon && <EmptyIcon className="mx-auto text-[var(--text-muted)] mb-4" size={40} strokeWidth={1.5} />}
                  <h3 className="text-sm font-medium text-[var(--text-primary)]">{emptyMessage}</h3>
                </td>
              </tr>
            ) : paginatedData.map((row, rowIndex) => (
              <tr
                key={row.id || row._id || rowIndex}
                className={`
                  group border-b border-gray-50
                  ${onRowClick ? 'cursor-pointer' : ''}
                  ${hoverable ? 'hover:bg-gray-50' : ''}
                  ${striped && rowIndex % 2 === 1 ? 'bg-gray-50' : ''}
                  transition-colors
                `}
                onClick={onRowClick ? (e) => {
                  // Don't trigger row click if clicking on interactive elements
                  const target = e.target;
                  const interactiveElement = target.closest('[role="link"], a, button, [data-clickable]');
                  if (interactiveElement) {
                    return; // Let the interactive element handle the click
                  }
                  onRowClick(row);
                } : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-2.5 px-3 text-sm ${col.key === '_actions' ? 'overflow-visible' : 'overflow-hidden'} ${getAlignClass(col.align)} ${
                      col.muted ? 'text-gray-500' : 'text-gray-900'
                    } ${getResponsiveClass(col.responsive)}`}
                  >
                    <div className={col.truncate !== false ? 'truncate' : ''}>
                      {col.render ? col.render(row[col.key], row, startIndex + rowIndex) : row[col.key]}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>


      {/* Pagination footer */}
      {(totalPages > 1 || onPageSizeChange) && (
        <div className="flex items-center px-4 py-2 border-t border-gray-100 flex-shrink-0 bg-white">
          <FullPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={effectiveTotalItems}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={onPageSizeChange}
          />
        </div>
      )}
    </div>
  );
}

/**
 * DataList - Simple list with pagination (alternative to DataTable for non-tabular data)
 */
export function DataList({
  data = [],
  renderItem,
  pageSize = 20,
  page,
  onPageChange,
  emptyMessage = 'Aucune donnee',
  emptyIcon: EmptyIcon,
  className = ''
}) {
  const isControlled = page !== undefined && onPageChange !== undefined;
  const [internalPage, setInternalPage] = useState(1);

  const currentPage = isControlled ? page : internalPage;
  const handlePageChange = isControlled ? onPageChange : setInternalPage;

  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = data.slice(startIndex, startIndex + pageSize);

  useEffect(() => {
    if (!isControlled) {
      setInternalPage(1);
    }
  }, [data.length, isControlled]);

  if (data.length === 0) {
    return (
      <div className={`py-12 text-center ${className}`}>
        {EmptyIcon && <EmptyIcon className="mx-auto text-[var(--text-muted)] mb-4" size={40} strokeWidth={1.5} />}
        <h3 className="text-sm font-medium text-[var(--text-primary)]">{emptyMessage}</h3>
      </div>
    );
  }

  return (
    <div className={className}>
      <div>
        {paginatedData.map((item, index) => (
          <React.Fragment key={item._id || item.id || startIndex + index}>
            {renderItem(item, startIndex + index)}
          </React.Fragment>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center mt-4 pt-3 border-t border-gray-100">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
            showInput={totalPages > 10}
          />
        </div>
      )}
    </div>
  );
}

/**
 * ColumnHeaderMenu - Excel-like dropdown for sort + filter on a column
 *
 * Filter modes:
 * - select: clickable list for few options (status, type)
 * - search: search input + filtered list for many options (promotion, sector)
 * - range: min/max number inputs for numeric columns (GPA, amount)
 */
function ColumnHeaderMenu({ col, sortConfig, onSort, filter, onFilterChange }) {
  const menuRef = useRef(null);
  const searchRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [rangeMin, setRangeMin] = useState(filter?.min || '');
  const [rangeMax, setRangeMax] = useState(filter?.max || '');

  const isSortedAsc = sortConfig.key === col.key && sortConfig.direction === 'asc';
  const isSortedDesc = sortConfig.key === col.key && sortConfig.direction === 'desc';
  const filterType = filter?.filterType || 'select';

  // Auto-focus search input
  useEffect(() => {
    if (filterType === 'search' && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 50);
    }
  }, [filterType]);

  // Filter options by search query
  const displayOptions = useMemo(() => {
    if (!filter?.options) return [];
    if (!searchQuery) return filter.options;
    return filter.options.filter(opt =>
      opt.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [filter?.options, searchQuery]);

  const handleRangeApply = () => {
    onFilterChange({ min: rangeMin, max: rangeMax });
  };

  const handleRangeKeyDown = (e) => {
    if (e.key === 'Enter') handleRangeApply();
  };

  const hasActiveFilter = filter && (
    (filterType === 'range' && (filter.min || filter.max)) ||
    (filterType !== 'range' && filter.value)
  );

  return (
    <div
      ref={menuRef}
      data-column-menu
      className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Filter section (primary action) */}
      {filter && filterType !== 'range' && filter.options && filter.options.length > 0 && (
        <>
          {/* Search input for search mode */}
          {filterType === 'search' && (
            <div className="px-2 py-1.5">
              <div className="flex items-center gap-2 h-8 px-2.5 bg-gray-50 border border-gray-200 rounded-md">
                <Search size={13} className="text-gray-400 flex-shrink-0" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher..."
                  className="bg-transparent text-sm text-gray-900 placeholder:text-gray-400 outline-none w-full"
                />
              </div>
            </div>
          )}
          {/* Options list */}
          <div className="max-h-48 overflow-y-auto">
            {displayOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => onFilterChange(opt.value)}
                className={`w-full flex items-center gap-2.5 px-3 py-1.5 text-sm transition-colors ${
                  String(filter.value) === String(opt.value)
                    ? 'text-[var(--accent-secondary)] bg-[var(--bg-elevated)] font-medium'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
            {filterType === 'search' && searchQuery && displayOptions.length === 0 && (
              <div className="px-3 py-2 text-sm text-gray-400">Aucun resultat</div>
            )}
          </div>
          <div className="border-t border-gray-100 my-1" />
        </>
      )}

      {/* Range filter */}
      {filter && filterType === 'range' && (
        <>
          <div className="px-3 py-2">
            <div className="text-xs font-medium text-gray-500 mb-2">Filtrer par plage</div>
            <div className="flex items-center gap-2">
              <input
                type="number"
                placeholder="Min"
                value={rangeMin}
                onChange={(e) => setRangeMin(e.target.value)}
                onKeyDown={handleRangeKeyDown}
                className="w-full h-8 px-2.5 text-sm bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-[var(--accent-secondary)] transition-colors"
              />
              <span className="text-gray-400 text-sm flex-shrink-0">–</span>
              <input
                type="number"
                placeholder="Max"
                value={rangeMax}
                onChange={(e) => setRangeMax(e.target.value)}
                onKeyDown={handleRangeKeyDown}
                className="w-full h-8 px-2.5 text-sm bg-gray-50 border border-gray-200 rounded-md outline-none focus:border-[var(--accent-secondary)] transition-colors"
              />
            </div>
            <button
              onClick={handleRangeApply}
              className="mt-2 w-full h-7 text-xs font-medium text-white bg-[var(--accent-secondary)] rounded-md hover:opacity-90 transition-opacity"
            >
              Appliquer
            </button>
          </div>
          <div className="border-t border-gray-100 my-1" />
        </>
      )}

      {/* Sort section (compact) */}
      <div className="px-1">
        <button
          onClick={() => onSort('asc')}
          className={`w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded transition-colors ${
            isSortedAsc ? 'text-[var(--accent-secondary)] bg-[var(--bg-elevated)]' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <ArrowUp size={13} strokeWidth={1.5} />
          Croissant
        </button>
        <button
          onClick={() => onSort('desc')}
          className={`w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded transition-colors ${
            isSortedDesc ? 'text-[var(--accent-secondary)] bg-[var(--bg-elevated)]' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <ArrowDown size={13} strokeWidth={1.5} />
          Decroissant
        </button>
      </div>

      {/* Reset button */}
      {hasActiveFilter && (
        <>
          <div className="border-t border-gray-100 my-1" />
          <button
            onClick={() => {
              if (filterType === 'range') {
                setRangeMin('');
                setRangeMax('');
                onFilterChange({ min: '', max: '' });
              } else {
                onFilterChange('');
              }
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-[var(--accent-error)] hover:bg-gray-50 transition-colors"
          >
            <X size={13} strokeWidth={1.5} />
            Reinitialiser
          </button>
        </>
      )}
    </div>
  );
}
