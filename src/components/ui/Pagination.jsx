import React from 'react';

/**
 * Pagination - Terminal-style pagination (matches Pencil pagination_component)
 * Uses < prev / next > text style for authentic terminal aesthetic
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showInfo = true,
  className = ''
}) {
  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-between ${className}`}>
      {showInfo && (
        <div className="text-xs font-mono text-[var(--text-muted)]">
          Page {currentPage} sur {totalPages}
        </div>
      )}
      <div className="flex items-center gap-2">
        {/* Prev button - matches Pencil prev_btn */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="h-8 px-3 text-xs font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
        >
          <span>&lt;</span>
          <span>prev</span>
        </button>
        {/* Next button - matches Pencil next_btn */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="h-8 px-3 text-xs font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
        >
          <span>next</span>
          <span>&gt;</span>
        </button>
      </div>
    </div>
  );
}

/**
 * SimplePagination - Page number pagination (matches Pencil pages section)
 * Shows page numbers with active state highlighting
 */
export function SimplePagination({
  currentPage,
  totalPages,
  onPageChange,
  className = ''
}) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...');
    }
  }

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {pages.map((page, idx) => (
        page === '...' ? (
          <span key={`ellipsis-${idx}`} className="px-2 text-xs font-mono text-[var(--text-tertiary)]">...</span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 text-xs font-mono transition-colors flex items-center justify-center ${
              page === currentPage
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {page}
          </button>
        )
      ))}
    </div>
  );
}

/**
 * FullPagination - Complete pagination with prev/pages/next (matches Pencil pagination_component)
 */
export function FullPagination({
  currentPage,
  totalPages,
  onPageChange,
  className = ''
}) {
  if (totalPages <= 1) return null;

  const pages = [];
  for (let i = 1; i <= Math.min(totalPages, 3); i++) {
    pages.push(i);
  }
  if (totalPages > 4) {
    pages.push('...');
  }
  if (totalPages > 3) {
    pages.push(totalPages);
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Prev button */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="h-8 px-3 text-xs font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
      >
        <span>&lt;</span>
        <span>prev</span>
      </button>

      {/* Page numbers */}
      <div className="flex items-center gap-1">
        {pages.map((page, idx) => (
          page === '...' ? (
            <span key={`dots-${idx}`} className="text-xs font-mono text-[var(--text-tertiary)]">...</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-8 h-8 text-xs font-mono transition-colors flex items-center justify-center ${
                page === currentPage
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {page}
            </button>
          )
        ))}
      </div>

      {/* Next button */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="h-8 px-3 text-xs font-mono bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors"
      >
        <span>next</span>
        <span>&gt;</span>
      </button>
    </div>
  );
}
