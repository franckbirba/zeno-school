import React, { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

/**
 * Pagination - Full-featured pagination with first/last, ellipsis, and page input
 *
 * Features:
 * - First/Last page buttons
 * - Smart ellipsis when there are gaps
 * - Direct page number input
 * - Compact design
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showInput = true,
  className = ''
}) {
  const [inputValue, setInputValue] = useState('');

  if (totalPages <= 1) return null;

  // Generate visible page numbers with ellipsis
  // Always returns exactly 7 items when totalPages > 7 to prevent layout shift
  const getVisiblePages = () => {
    const pages = [];

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show 7 items: first, ..., 3 middle, ..., last
      if (currentPage <= 4) {
        // Near start: 1 2 3 4 5 ... last = 7 items
        for (let i = 1; i <= 5; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 3) {
        // Near end: 1 ... n-4 n-3 n-2 n-1 n = 7 items
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Middle: 1 ... p-1 p p+1 ... last = 7 items
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push(i);
        }
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const handleInputSubmit = useCallback((e) => {
    e.preventDefault();
    const page = parseInt(inputValue, 10);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
      setInputValue('');
    }
  }, [inputValue, totalPages, onPageChange]);

  const handleInputKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      handleInputSubmit(e);
    }
  }, [handleInputSubmit]);

  const visiblePages = getVisiblePages();

  return (
    <div className={`flex items-center justify-center ${className}`}>
      {/* First page */}
      <button
        onClick={() => onPageChange(1)}
        disabled={currentPage === 1}
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-text-muted hover:text-primary-600 hover:bg-bg-elevated rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Premiere page"
      >
        <ChevronsLeft size={14} />
      </button>

      {/* Previous page */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-text-muted hover:text-primary-600 hover:bg-bg-elevated rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Page precedente"
      >
        <ChevronLeft size={14} />
      </button>

      {/* Page numbers - each slot is exactly 28px wide */}
      {visiblePages.map((page, index) => (
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-xs text-text-muted">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-7 h-7 flex-shrink-0 text-xs font-medium rounded transition-colors ${
              currentPage === page
                ? 'bg-primary-600 text-text-on-accent'
                : 'text-text-tertiary hover:text-primary-600 hover:bg-bg-elevated'
            }`}
          >
            {page}
          </button>
        )
      ))}

      {/* Next page */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-text-muted hover:text-primary-600 hover:bg-bg-elevated rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Page suivante"
      >
        <ChevronRight size={14} />
      </button>

      {/* Last page */}
      <button
        onClick={() => onPageChange(totalPages)}
        disabled={currentPage === totalPages}
        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-text-muted hover:text-primary-600 hover:bg-bg-elevated rounded disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Derniere page"
      >
        <ChevronsRight size={14} />
      </button>
    </div>
  );
}

/**
 * SimplePagination - Minimal page numbers only (for embedded use)
 */
export function SimplePagination({
  currentPage,
  totalPages,
  onPageChange,
  className = ''
}) {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const maxVisible = 5;
    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    if (currentPage <= 3) {
      return Array.from({ length: maxVisible }, (_, i) => i + 1);
    }
    if (currentPage >= totalPages - 2) {
      return Array.from({ length: maxVisible }, (_, i) => totalPages - maxVisible + 1 + i);
    }
    return Array.from({ length: maxVisible }, (_, i) => currentPage - 2 + i);
  };

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {getVisiblePages().map((pageNum) => (
        <button
          key={pageNum}
          onClick={() => onPageChange(pageNum)}
          className={`w-7 h-7 text-xs font-medium rounded transition-colors ${
            currentPage === pageNum
              ? 'bg-primary-600 text-text-on-accent'
              : 'text-text-tertiary hover:text-primary-600 hover:bg-bg-elevated'
          }`}
        >
          {pageNum}
        </button>
      ))}
    </div>
  );
}

/**
 * FullPagination - Pagination with item count info and page size selector
 * Responsive: stacks on small screens, horizontal on larger screens
 */
export function FullPagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [15, 30, 50, 100],
  className = ''
}) {
  const startItem = totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 w-full ${className}`}>
      {/* Left: Item count */}
      <span className="text-xs text-text-tertiary flex-shrink-0">
        {totalItems > 0 ? `${startItem}-${endItem} sur ${totalItems}` : 'Aucun element'}
      </span>

      {/* Center: Page numbers - takes priority on wrap */}
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={onPageChange}
          showInput={totalPages > 5}
          className="order-first sm:order-none flex-grow sm:flex-grow-0 justify-center"
        />
      )}

      {/* Right: Page size selector */}
      {onPageSizeChange && (
        <div className="flex items-center gap-2 text-xs text-text-tertiary flex-shrink-0">
          <span className="hidden sm:inline">Lignes</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-6 px-1 text-xs border border-border rounded bg-bg-base focus:border-primary-500 focus:outline-none cursor-pointer"
          >
            {pageSizeOptions.map(size => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
