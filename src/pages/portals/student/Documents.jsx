/**
 * Student Portal - Documents Page
 */

import React from 'react';
import { FileText } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function StudentDocuments() {
  return (
    <Page>
      <PageHeader
        title="Mes Documents"
        subtitle="Contrats, attestations et autres documents"
      />

      <EmptyState
        icon={FileText}
        title="Aucun document"
        description="Vous n'avez pas encore de documents disponibles"
      />
    </Page>
  );
}
