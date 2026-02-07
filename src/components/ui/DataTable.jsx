import React, { useState, useMemo } from 'react';
import { Search, Download, Filter, ArrowUpDown } from 'lucide-react';

/**
 * DataTable - Terminal-style rich data table (matches Pencil rich_data_table)
 * Includes search, filter, sort, pagination
 */
export function DataTable({
  columns = [],
  data = [],
  pageSize = 20,
  emptyMessage = 'Aucune donnee',
  emptyIcon: EmptyIcon,
  onRowClick,
  striped = false,
  hoverable = true,
  title,
  subtitle,
  showToolbar = false,
  searchPlaceholder = 'search...',
  onSearch,
  onExport,
  className = ''
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [searchValue, setSearchValue] = useState('');

  // Sorting
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];

      if (aVal === bVal) return 0;
      if (aVal === null || aVal === undefined) return 1;
      if (bVal === null || bVal === undefined) return -1;

      const comparison = aVal < bVal ? -1 : 1;
      return sortConfig.direction === 'desc' ? -comparison : comparison;
    });
  }, [data, sortConfig]);

  // Pagination
  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = sortedData.slice(startIndex, startIndex + pageSize);

  // Reset to page 1 when data changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [data.length]);

  const handleSort = (key) => {
    setSortConfig((prev) => {
      if (prev.key !== key) return { key, direction: 'asc' };
      if (prev.direction === 'asc') return { key, direction: 'desc' };
      return { key: null, direction: null };
    });
  };

  const getAlignClass = (align) => {
    switch (align) {
      case 'center': return 'text-center';
      case 'right': return 'text-right';
      default: return 'text-left';
    }
  };

  // Empty state
  if (data.length === 0) {
    return (
      <div className={`py-12 text-center ${className}`}>
        {EmptyIcon && <EmptyIcon className="mx-auto text-[var(--text-muted)] mb-4" size={40} strokeWidth={1.5} />}
        <p className="text-[13px] font-mono text-[var(--text-muted)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded ${className}`}>
      {/* Header - matches Pencil table_header */}
      {(title || subtitle) && (
        <div className="flex items-center justify-between p-5 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <span className="text-sm font-mono font-medium text-[var(--text-primary)]">{title}</span>
            {subtitle && (
              <span className="text-xs font-mono text-[var(--text-tertiary)]">// {subtitle}</span>
            )}
          </div>
        </div>
      )}

      {/* Control bar - matches Pencil control_bar */}
      {showToolbar && (
        <div className="flex items-center gap-3 p-4 border-b border-[var(--border-subtle)]">
          {/* Search box - matches Pencil search_box */}
          <div className="flex items-center gap-2 h-8 px-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <Search size={14} strokeWidth={1.5} className="text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                onSearch?.(e.target.value);
              }}
              placeholder={searchPlaceholder}
              className="bg-transparent text-xs font-mono text-[var(--text-primary)] placeholder:text-[var(--text-muted)] outline-none w-48"
            />
          </div>

          {/* Filter dropdown - matches Pencil filter_dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer hover:bg-[var(--bg-elevated)]">
            <Filter size={12} strokeWidth={1.5} />
            <span>filter</span>
          </div>

          {/* Sort dropdown - matches Pencil sort_dropdown */}
          <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-mono text-[var(--text-secondary)] border border-[var(--border-subtle)] cursor-pointer hover:bg-[var(--bg-elevated)]">
            <ArrowUpDown size={12} strokeWidth={1.5} />
            <span>sort</span>
          </div>

          <div className="flex-1" />

          {/* Export button - matches Pencil export_btn */}
          {onExport && (
            <button
              onClick={onExport}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Download size={12} strokeWidth={1.5} />
              <span>export</span>
            </button>
          )}
        </div>
      )}

      {/* Table - matches Pencil data_container */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Headers row - matches Pencil headers_row */}
          <thead className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`h-9 px-3 text-[11px] font-mono font-medium text-[var(--text-tertiary)] uppercase tracking-wide ${getAlignClass(col.align)} ${
                    col.sortable ? 'cursor-pointer hover:text-[var(--text-secondary)] select-none' : ''
                  }`}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortConfig.key === col.key && (
                      <span className="text-[var(--text-muted)]">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          {/* Data rows - matches Pencil data_row */}
          <tbody className="bg-[var(--bg-elevated)]">
            {paginatedData.map((row, rowIndex) => (
              <tr
                key={row.id || row._id || rowIndex}
                className={`
                  h-10 border-b border-[var(--border-subtle)]
                  ${onRowClick ? 'cursor-pointer' : ''}
                  ${hoverable ? 'hover:bg-[var(--bg-surface)]' : ''}
                  ${striped && rowIndex % 2 === 1 ? 'bg-[var(--bg-surface)]' : ''}
                  transition-colors
                `}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-3 text-xs font-mono ${getAlignClass(col.align)} ${
                      col.muted ? 'text-[var(--text-tertiary)]' : 'text-[var(--text-primary)]'
                    }`}
                  >
                    {col.render ? col.render(row[col.key], row, startIndex + rowIndex) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination footer - matches Pencil pagination_footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--border-subtle)]">
          {/* Items per page selector */}
          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-secondary)]">
            <span>{pageSize}</span>
            <span className="text-[var(--text-muted)]">per page</span>
          </div>

          {/* Page info */}
          <span className="text-[11px] font-mono text-[var(--text-secondary)]">
            {startIndex + 1}-{Math.min(startIndex + pageSize, sortedData.length)} of {sortedData.length}
          </span>

          {/* Page controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              &lt;
            </button>
            <span className="text-xs font-mono text-[var(--text-secondary)] min-w-[50px] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              &gt;
            </button>
          </div>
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
  emptyMessage = 'Aucune donnee',
  emptyIcon: EmptyIcon,
  className = ''
}) {
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(data.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = data.slice(startIndex, startIndex + pageSize);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [data.length]);

  if (data.length === 0) {
    return (
      <div className={`py-12 text-center ${className}`}>
        {EmptyIcon && <EmptyIcon className="mx-auto text-[var(--text-muted)] mb-4" size={40} strokeWidth={1.5} />}
        <p className="text-[13px] font-mono text-[var(--text-muted)]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded overflow-hidden">
        {paginatedData.map((item, index) => renderItem(item, startIndex + index))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-mono text-[var(--text-muted)]">
            {startIndex + 1}-{Math.min(startIndex + pageSize, data.length)} of {data.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              &lt; prev
            </button>
            <span className="text-xs font-mono text-[var(--text-secondary)] min-w-[50px] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              next &gt;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
