import React, { useState, useMemo, useEffect } from 'react';
import { Grid, EmptyState, FullPagination } from '../../ui';
import { resolveCardRenderer } from '../renderers';
import * as Icons from 'lucide-react';

/**
 * GridView - Renders dataset as a card grid with pagination
 *
 * Supports controlled pagination from parent (URL-synced):
 * - page: current page number
 * - pageSize: items per page
 * - onPageChange: callback when page changes
 */
export function GridView({
  config,
  data,
  onRowClick,
  onAction,
  loading,
  error,
  fillHeight = false,
  // Controlled pagination from parent
  page,
  pageSize = 4,
  totalItems,
  serverSide,
  onPageChange,
  onPageSizeChange,
}) {
  // Determine if pagination is controlled externally
  const isControlled = page !== undefined && onPageChange !== undefined;

  // Internal state for uncontrolled mode
  const [internalPage, setInternalPage] = useState(1);

  // Use controlled or internal page
  const currentPage = isControlled ? page : internalPage;
  const handlePageChange = isControlled ? onPageChange : setInternalPage;

  // Get card renderer component
  const CardComponent = resolveCardRenderer(config?.gridCard?.template);

  // Get empty state icon
  const EmptyIcon = config?.icon ? Icons[config.icon] : Icons.Database;

  // Pagination calculations
  const effectiveTotal = totalItems ?? (data?.length || 0);
  const totalPages = Math.ceil(effectiveTotal / pageSize);
  const paginatedData = useMemo(() => {
    if (!data) return [];
    if (serverSide) return data; // Server already paginated
    const start = (currentPage - 1) * pageSize;
    return data.slice(start, start + pageSize);
  }, [data, currentPage, pageSize, serverSide]);

  // Reset to page 1 when data changes significantly (uncontrolled mode only)
  useEffect(() => {
    if (!isControlled && currentPage > totalPages && totalPages > 0) {
      setInternalPage(1);
    }
  }, [totalPages, currentPage, isControlled]);

  if (error) {
    return (
      <EmptyState
        icon={Icons.AlertCircle}
        title="Erreur de chargement"
        description={error}
      />
    );
  }

  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={EmptyIcon}
        title={`Aucun ${config?.label?.toLowerCase() || 'element'}`}
      />
    );
  }

  return (
    <div className={`flex flex-col ${fillHeight ? 'h-full' : ''}`}>
      <div className={`${fillHeight ? 'flex-1 overflow-y-auto min-h-0' : ''}`}>
        <Grid columns={config?.gridCard?.columns || 2} gap={6}>
          {paginatedData.map(item => (
            <CardComponent
              key={item._id || item.id}
              data={item}
              config={config}
              onClick={() => onRowClick?.(item)}
              onAction={onAction}
            />
          ))}
        </Grid>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center px-8 py-6 border-t border-[var(--border-subtle)] flex-shrink-0 bg-[var(--bg-surface)]/30 mt-4">
          <FullPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={effectiveTotal}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </div>
  );
}

export default GridView;
