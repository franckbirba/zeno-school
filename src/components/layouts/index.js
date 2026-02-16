/**
 * Layout Templates (Gabarits)
 *
 * Reusable layout components that provide consistent page structure
 * across the application. These templates handle:
 * - Navigation (breadcrumbs, back buttons)
 * - Headers (title, subtitle, actions)
 * - Content organization
 *
 * Usage:
 * - DatasetLayout: For pages displaying lists/collections (Students, Promotions, etc.)
 * - DetailLayout: For pages displaying a single entity (StudentProfile, PromotionDetail, etc.)
 * - FormLayout: For create/edit forms
 */

export { DatasetLayout } from './DatasetLayout';
export { DetailLayout, DetailSection } from './DetailLayout';
export { FormLayout, FormSection } from './FormLayout';
export { MultiStepFormLayout } from './MultiStepFormLayout';
