import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

/**
 * DataTable - Table with integrated pagination, sorting, and empty state
 *
 * @param {Object} props
 * @param {Array} props.columns - Column definitions [{ key, label, align, sortable, render }]
 * @param {Array} props.data - Data array
 * @param {number} props.pageSize - Items per page (default 20)
 * @param {string} props.emptyMessage - Message when no data
 * @param {string} props.emptyIcon - Icon component for empty state
 * @param {Function} props.onRowClick - Row click handler
 * @param {boolean} props.striped - Alternate row colors
 * @param {boolean} props.hoverable - Highlight rows on hover
 * @param {string} props.className - Additional CSS classes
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
  className = ''
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });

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
        {EmptyIcon && <EmptyIcon className="mx-auto text-gray-300 mb-4" size={40} strokeWidth={1.5} />}
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Table */}
      <div className="border border-gray-100 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-2.5 px-3 text-xs font-medium text-gray-500 uppercase tracking-wide ${getAlignClass(col.align)} ${
                    col.sortable ? 'cursor-pointer hover:text-gray-700 select-none' : ''
                  }`}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    {col.sortable && sortConfig.key === col.key && (
                      <span className="text-gray-400">
                        {sortConfig.direction === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {paginatedData.map((row, rowIndex) => (
              <tr
                key={row.id || row._id || rowIndex}
                className={`
                  ${onRowClick ? 'cursor-pointer' : ''}
                  ${hoverable ? 'hover:bg-gray-50' : ''}
                  ${striped && rowIndex % 2 === 1 ? 'bg-gray-50/50' : ''}
                  transition-colors
                `}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-2.5 px-3 text-sm ${getAlignClass(col.align)} ${
                      col.muted ? 'text-gray-500' : 'text-gray-900'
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {startIndex + 1}-{Math.min(startIndex + pageSize, sortedData.length)} sur {sortedData.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <span className="text-xs text-gray-600 min-w-[60px] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * DataList - Simple list with pagination (alternative to DataTable for non-tabular data)
 *
 * @param {Object} props
 * @param {Array} props.data - Data array
 * @param {Function} props.renderItem - Render function for each item
 * @param {number} props.pageSize - Items per page
 * @param {string} props.emptyMessage - Message when no data
 * @param {string} props.className - Additional CSS classes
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
        {EmptyIcon && <EmptyIcon className="mx-auto text-gray-300 mb-4" size={40} strokeWidth={1.5} />}
        <p className="text-sm text-gray-500">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="divide-y divide-gray-100 border border-gray-100 rounded-lg overflow-hidden">
        {paginatedData.map((item, index) => renderItem(item, startIndex + index))}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            {startIndex + 1}-{Math.min(startIndex + pageSize, data.length)} sur {data.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
            </button>
            <span className="text-xs text-gray-600 min-w-[60px] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
