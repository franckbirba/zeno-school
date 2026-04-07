/**
 * Parent Portal - Events Page
 */

import React from 'react';
import { Heart } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentEvents() {
  return (
    <Page>
      <PageHeader
        title="Événements"
        subtitle="Événements campus destinés aux parents"
      />

      <EmptyState
        icon={Heart}
        title="Aucun événement"
        description="Aucun événement prévu pour le moment"
      />
    </Page>
  );
}
