/**
 * Parent Portal - Payments Page
 */

import React from 'react';
import { DollarSign } from 'lucide-react';
import { Page, PageHeader, EmptyState } from '../../../components/ui';

export default function ParentPayments() {
  return (
    <Page>
      <PageHeader
        title="Paiements"
        subtitle="Historique des paiements et frais de scolarité"
      />

      <EmptyState
        icon={DollarSign}
        title="Sélectionnez un enfant"
        description="Veuillez d'abord sélectionner un enfant depuis le tableau de bord"
      />
    </Page>
  );
}
