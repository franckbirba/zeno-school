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

  const visiblePages = getVisiblePages();

  return (
    <div className={`flex items-center justify-center gap-1 ${className}`}>
      {/* Previous page */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full border border-slate-200 text-slate-400 hover:bg-white hover:text-[var(--accent-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Page precedente"
      >
        <ChevronLeft size={16} />
      </button>

      {/* Page numbers */}
      {visiblePages.map((page, index) => (
        page === '...' ? (
          <span key={`ellipsis-${index}`} className="w-12 h-12 flex-shrink-0 flex items-center justify-center text-sm text-slate-400">
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-12 h-12 flex-shrink-0 text-sm font-bold rounded-full transition-all duration-200 ${
              currentPage === page
                ? 'bg-[var(--accent-primary)] text-[var(--text-on-accent)] shadow-md'
                : 'text-slate-600 hover:bg-white hover:text-[var(--accent-primary)]'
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
        className="w-12 h-12 flex-shrink-0 flex items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-white hover:text-[var(--accent-primary)] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        title="Page suivante"
      >
        <ChevronRight size={16} />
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
      <p className="text-base font-medium text-slate-500 flex-shrink-0">
        {totalItems > 0 ? (<>Showing <span className="text-[var(--text-primary)] font-bold">{startItem}-{endItem}</span> of {totalItems.toLocaleString()}</>) : 'Aucun element'}
      </p>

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

      {/* Page size selector removed — scale-to-fit design, config drives page size */}
    </div>
  );
}
