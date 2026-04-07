import React, { useEffect, useRef } from 'react';
import { Dataset } from '../../components/dataset';
import { useApiStore } from '../../store/apiStore';

/**
 * AlumniDataset - Alumni network using the generic Dataset component
 * Standard Dataset layout for consistency with other modules
 * Data is fetched from API via apiStore (configured in alumni.config.js)
 *
 * Auto-syncs graduated students to alumni on page load
 */
export default function AlumniDataset() {
  const { syncAlumniFromStudents } = useApiStore();
  const hasSynced = useRef(false);

  // Auto-sync graduated students to alumni when page loads
  useEffect(() => {
    if (!hasSynced.current) {
      hasSynced.current = true;
      syncAlumniFromStudents()
        .then((result) => {
          if (result?.created > 0) {
          }
        })
        .catch((err) => {
          // Silent fail - the Dataset will still show existing alumni
        });
    }
  }, [syncAlumniFromStudents]);

  // Custom action handler for contacting alumni
  const handleAction = (action, payload) => {
    if (action === 'contactAlumni' && payload.data) {
      window.location.href = `mailto:${payload.data.email}?subject=Contact via Epitech Alumni Network`;
    }
  };

  return (
    <Dataset
      configId="alumni"
      onAction={handleAction}
    />
  );
}
