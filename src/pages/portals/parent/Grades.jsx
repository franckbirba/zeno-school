/**
 * Parent Portal - Grades Page
 */

import React from 'react';
import { Award } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentGrades() {
  return (
    <Page>
      <PageHeader
        title="Notes de votre enfant"
        subtitle="Consulter les notes et résultats scolaires"
      />

      <EmptyState
        icon={Award}
        title="Sélectionnez un enfant"
        description="Veuillez d'abord sélectionner un enfant depuis le tableau de bord"
      />
    </Page>
  );
}
