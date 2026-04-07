import React from 'react';
import {
  Page,
  PageHeader,
  FilterBar,
  TabList,
  TabItem,
  ResultsCount,
} from '../ui';

/**
 * DatasetLayout - Standard layout template for dataset/listing pages
 *
 * Provides consistent structure for pages that display collections of data:
 * - Page header with title, subtitle, and action buttons
 * - Filter bar with search, filters, and view mode toggle
 * - Results count
 * - Content area for the actual data display (table, grid, kanban, etc.)
 *
 * @example
 * <DatasetLayout
 *   title="Etudiants"
 *   subtitle="247 inscrits"
 *   actions={<Button icon={Plus}>Ajouter</Button>}
 *   searchValue={search}
 *   onSearchChange={setSearch}
 *   viewModes={['table', 'grid']}
 *   activeView={viewMode}
 *   onViewChange={setViewMode}
 *   totalCount={students.length}
 *   filteredCount={filtered.length}
 *   entityLabel="etudiant"
 *   filters={<>
 *     <FilterSelect value={promo} onChange={setPromo} options={promos} />
 *   </>}
 * >
 *   {viewMode === 'table' ? <DataTable /> : <Grid />}
 * </DatasetLayout>
 */
export function DatasetLayout({
  // Page metadata
  title,
  subtitle,

  // Header actions (buttons)
  actions,

  // Search configuration
  searchValue = '',
  onSearchChange,
  searchPlaceholder = 'Rechercher...',

  // Filter controls (rendered as children of FilterBar)
  filters,

  // View mode toggle
  viewModes = ['table'], // Options: 'table', 'grid', 'kanban', 'gantt', 'calendar'
  activeView,
  onViewChange,

  // Results info
  totalCount,
  filteredCount,
  entityLabel = 'resultat',

  // Stats section (optional, rendered between header and filters)
  stats,

  // Main content
  children,

  // Styling
  className = '',
}) {
  const showViewToggle = viewModes.length > 1 && onViewChange;

  // View mode labels
  const viewLabels = {
    table: 'Liste',
    grid: 'Grille',
    kanban: 'Kanban',
    gantt: 'Gantt',
    calendar: 'Calendrier',
  };

  return (
    <Page className={className}>
      {/* Page Header */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={actions}
      />

      {/* Stats Section (optional) */}
      {stats}

      {/* Filter Bar */}
      <FilterBar
        search={searchValue}
        onSearchChange={onSearchChange}
        searchPlaceholder={searchPlaceholder}
        actions={
          <div className="flex items-center gap-3">
            {(totalCount !== undefined || filteredCount !== undefined) && (
              <ResultsCount
                count={filteredCount ?? totalCount}
                total={totalCount}
                label={entityLabel}
              />
            )}
            {showViewToggle && (
              <TabList value={activeView} onChange={onViewChange}>
                {viewModes.map(mode => (
                  <TabItem key={mode} value={mode}>
                    {viewLabels[mode] || mode}
                  </TabItem>
                ))}
              </TabList>
            )}
          </div>
        }
      >
        {filters}
      </FilterBar>

      {/* Main Content */}
      {children}
    </Page>
  );
}

export default DatasetLayout;
