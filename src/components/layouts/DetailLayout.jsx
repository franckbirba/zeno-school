import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Page,
  PageHeader,
  PageBreadcrumb,
  Tabs,
  Tab,
  Card,
  CardContent,
} from '../ui';

/**
 * DetailLayout - Standard layout template for entity detail pages
 *
 * Provides consistent structure for pages that display a single entity:
 * - Breadcrumb navigation
 * - Back button
 * - Page header with entity info and actions
 * - Optional tabs for different sections
 * - Content area
 *
 * @example
 * <DetailLayout
 *   title={`${student.firstName} ${student.lastName}`}
 *   subtitle={student.matricule}
 *   backPath="/students"
 *   breadcrumbItems={[
 *     { label: 'Etudiants', path: '/students' },
 *     { label: student.firstName }
 *   ]}
 *   actions={<Button icon={Edit2}>Modifier</Button>}
 *   tabs={[
 *     { id: 'overview', label: 'Vue generale', icon: Eye },
 *     { id: 'grades', label: 'Notes', icon: BookOpen },
 *   ]}
 *   activeTab={tab}
 *   onTabChange={setTab}
 * >
 *   {tab === 'overview' && <OverviewTab />}
 *   {tab === 'grades' && <GradesTab />}
 * </DetailLayout>
 */
export function DetailLayout({
  // Navigation
  backPath,
  breadcrumbItems,

  // Entity info
  title,
  subtitle,
  badge,
  actions,

  // Tabs configuration
  tabs = [],
  activeTab,
  onTabChange,

  // Header customization
  headerContent, // Custom content to render in header (e.g., avatar card)

  // Main content
  children,

  // Styling
  className = '',
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <Page className={className}>
      {/* Breadcrumb (if provided) */}
      {breadcrumbItems && breadcrumbItems.length > 0 && (
        <PageBreadcrumb items={breadcrumbItems} className="mb-4" />
      )}

      {/* Page Header */}
      <PageHeader
        title={title}
        subtitle={subtitle}
        backAction={handleBack}
        actions={actions}
      />

      {/* Custom Header Content (e.g., profile card with avatar) */}
      {headerContent}

      {/* Tabs Navigation (if provided) */}
      {tabs.length > 0 && (
        <Card className="mt-4">
          <Tabs value={activeTab} onChange={onTabChange}>
            {tabs.map(tab => (
              <Tab
                key={tab.id}
                value={tab.id}
                icon={tab.icon}
                count={tab.count}
              >
                {tab.label}
              </Tab>
            ))}
          </Tabs>
        </Card>
      )}

      {/* Content */}
      <div className={tabs.length > 0 ? 'mt-4' : 'mt-6'}>
        {children}
      </div>
    </Page>
  );
}

/**
 * DetailSection - A section within a detail page
 * Wraps content in a card with optional title
 */
export function DetailSection({
  title,
  actions,
  children,
  className = '',
}) {
  return (
    <Card className={className}>
      {title && (
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h3 className="text-sm font-medium text-[var(--text-primary)]">{title}</h3>
          {actions}
        </div>
      )}
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

export default DetailLayout;
