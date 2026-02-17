/**
 * Parent Portal - Attendance Page
 */

import React from 'react';
import { Calendar } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentAttendance() {
  return (
    <Page>
      <PageHeader
        title="Assiduité de votre enfant"
        subtitle="Suivi de la présence aux cours"
      />

      <EmptyState
        icon={Calendar}
        title="Sélectionnez un enfant"
        description="Veuillez d'abord sélectionner un enfant depuis le tableau de bord"
      />
    </Page>
  );
}
