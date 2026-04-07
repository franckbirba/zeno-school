import React from 'react';
import { useParams } from 'react-router-dom';
import { Dataset } from '../../components/dataset';

/**
 * DatasetPage - Generic wrapper for dataset list pages
 *
 * This component wraps the Dataset component and provides:
 * - Automatic parameter extraction from URL
 * - Modal registration for the dataset
 * - Parent ID extraction for nested datasets
 *
 * @param {object} props
 * @param {string} props.configId - Dataset configuration ID
 * @param {object} props.modals - Map of modal components { modalId: Component }
 * @param {function} props.onAction - Custom action handler
 */
export function DatasetPage({
  configId,
  modals = {},
  onAction,
}) {
  const params = useParams();

  // Extract parent IDs from URL params for nested datasets
  // e.g., /modules/:moduleId/students -> parentId = params.moduleId, parentField = 'moduleId'
  const parentId = params.moduleId || params.promotionId || params.cursusId || params.studentId;
  const parentField = params.moduleId ? 'moduleId' :
                      params.promotionId ? 'promotionId' :
                      params.cursusId ? 'cursusId' :
                      params.studentId ? 'studentId' :
                      null;

  return (
    <Dataset
      configId={configId}
      parentId={parentId}
      parentField={parentField}
      modals={modals}
      onAction={onAction}
    />
  );
}

export default DatasetPage;
