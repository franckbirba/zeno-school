/**
 * Parent Portal - Documents Page
 */

import React from 'react';
import { FileText } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentDocuments() {
  return (
    <Page>
      <PageHeader
        title="Documents"
        subtitle="Contrats, bulletins et autres documents"
      />

      <EmptyState
        icon={FileText}
        title="Sélectionnez un enfant"
        description="Veuillez d'abord sélectionner un enfant depuis le tableau de bord"
      />
    </Page>
  );
}
