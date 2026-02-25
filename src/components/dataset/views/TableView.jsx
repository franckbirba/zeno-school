import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, Flex, IconButton, EmptyState, ActionsDropdown, DropdownItem } from '../../ui';
import { resolveColumnRenderer } from '../renderers';
import * as Icons from 'lucide-react';

/**
 * TableView - Renders dataset as a table using DataTable component
 *
 * Supports controlled pagination from parent (URL-synced):
 * - page: current page number
 * - pageSize: items per page
 * - onPageChange: callback when page changes
 * - onPageSizeChange: callback when page size changes
 *
 * Column filters (Excel-like):
 * - filterConfigs: resolved filter configs from Dataset
 * - filters: current filter values (from URL)
 * - onFilterChange(filterId, value): callback to change a filter
 */
export function TableView({
  config,
  data,
  onRowClick,
  loading,
  error,
  onAction,
  fillHeight = false,
  // Controlled pagination from parent
  page,
  pageSize = 15,
  onPageChange,
  onPageSizeChange,
  // Column filter props
  filterConfigs = [],
  filters = {},
  onFilterChange,
}) {
  const navigate = useNavigate();

  // Transform config columns to DataTable columns
  const columns = useMemo(() => {
    if (!config?.columns) return [];

    const dataColumns = config.columns.map(col => ({
      key: col.key,
      label: col.label,
      width: col.width,
      align: col.align,
      sortable: col.sortable,
      sortField: col.sortKey, // Maps config sortKey to DataTable sortField
      muted: col.muted,
      truncate: col.truncate,
      responsive: col.responsive,
      render: resolveColumnRenderer(col, config),
    }));

    // Add actions column if configured
    if (config.actions?.row && config.actions.row.length > 0) {
      dataColumns.push({
        key: '_actions',
        label: '',
        align: 'right',
        width: '60px',
        truncate: false,
        render: (_, row) => (
          <div onClick={(e) => e.stopPropagation()}>
            <ActionsDropdown align="right">
              {config.actions.row.map(action => {
                if (action.condition && !action.condition(row)) return null;
                const Icon = Icons[action.icon];
                if (!Icon) return null;

                const handleClick = () => {
                  if (action.navigateTo) {
                    const path = action.navigateTo.replace(':id', row._id || row.id);
                    navigate(path);
                  } else if (action.modal) {
                    onAction?.('openModal', { modalId: action.modal, data: row });
                  } else if (action.handler) {
                    onAction?.(action.handler, { data: row });
                  } else if (action.confirm) {
                    if (window.confirm('Êtes-vous sûr ?')) {
                      onAction?.(action.id, row);
                    }
                  } else {
                    // Default: pass the row directly (for simple actions like view, download, etc)
                    onAction?.(action.id, row);
                  }
                };

                return (
                  <DropdownItem
                    key={action.id}
                    icon={Icon}
                    onClick={handleClick}
                    variant={action.variant === 'danger' ? 'danger' : 'default'}
                  >
                    {action.label || action.id}
                  </DropdownItem>
                );
              })}
            </ActionsDropdown>
          </div>
        ),
      });
    }

    return dataColumns;
  }, [config, navigate, onAction]);

  // Map filter configs to their corresponding columns
  // Matches by: column.key === filter.field, or column.link.idField === filter.field
  const columnFiltersMap = useMemo(() => {
    if (!filterConfigs || filterConfigs.length === 0 || !config?.columns) return {};

    const map = {};
    for (const fc of filterConfigs) {
      // Find matching column
      let matchedColKey = null;

      for (const col of config.columns) {
        if (col.key === fc.field) {
          matchedColKey = col.key;
          break;
        }
        if (col.link?.idField === fc.field) {
          matchedColKey = col.key;
          break;
        }
      }

      if (matchedColKey) {
        if (fc.filterType === 'range') {
          // Range filter: pass min/max values
          map[matchedColKey] = {
            filterId: fc.id,
            filterType: 'range',
            min: filters[fc.id + '_min'] || '',
            max: filters[fc.id + '_max'] || '',
          };
        } else {
          // Select or search filter: pass options
          const options = fc.options || fc.resolvedOptions || [];
          // Auto-detect: search mode for many options, select for few
          const filterType = fc.filterType || (options.length > 8 ? 'search' : 'select');
          map[matchedColKey] = {
            filterId: fc.id,
            filterType,
            options,
            value: filters[fc.id] || '',
          };
        }
      }
    }
    return map;
  }, [filterConfigs, filters, config]);

  // Get empty state icon
  const EmptyIcon = config?.icon ? Icons[config.icon] : Icons.Database;

  if (error) {
    return (
      <EmptyState
        icon={Icons.AlertCircle}
        title="Erreur de chargement"
        description={error}
      />
    );
  }

  // Determine if pagination is controlled externally
  const isControlled = page !== undefined && onPageChange !== undefined;

  return (
    <DataTable
      columns={columns}
      data={data}
      pageSize={pageSize}
      onRowClick={onRowClick}
      emptyMessage={`Aucun ${config?.label?.toLowerCase() || 'element'}`}
      emptyIcon={EmptyIcon}
      hoverable
      className={fillHeight ? 'h-full' : ''}
      columnFilters={columnFiltersMap}
      onColumnFilterChange={onFilterChange}
      initialSort={config?.defaultSort}
      // Pass controlled pagination if provided
      {...(isControlled ? { page, onPageChange, onPageSizeChange } : {})}
    />
  );
}

export default TableView;
