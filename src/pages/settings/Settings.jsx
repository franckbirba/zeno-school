import React from 'react';
import { useURLTab } from '../../hooks';
import {
  Page,
  PageHeader,
  Tabs,
  Tab,
  TabPanel,
} from '../../components/ui';

import {
  UsersTab,
  RolesTab,
  NotificationsTab,
  AppearanceTab,
  ImportExportTab,
  AdmissionTab,
  GeneralTab,
  InscriptionsTab,
  IntegrationsSettings,
  MigrationPanel,
  MonitoringTab,
  TABS,
} from './components';

export default function Settings() {
  const [activeTab, setActiveTab] = useURLTab('users');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UsersTab />;
      case 'roles':
        return <RolesTab />;
      case 'admission':
        return <AdmissionTab />;
      case 'inscriptions':
        return <InscriptionsTab />;
      case 'integrations':
        return <IntegrationsSettings />;
      case 'migration':
        return <MigrationPanel />;
      case 'import-export':
        return <ImportExportTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'appearance':
        return <AppearanceTab />;
      case 'general':
        return <GeneralTab />;
      case 'monitoring':
        return <MonitoringTab />;
      default:
        return <UsersTab />;
    }
  };

  return (
    <Page>
      <PageHeader title="Parametres" subtitle="Configuration du systeme" />

      <Tabs value={activeTab} onChange={setActiveTab}>
        {TABS.map(tab => (
          <Tab key={tab.id} value={tab.id} icon={tab.icon}>
            {tab.label}
          </Tab>
        ))}
      </Tabs>

      <TabPanel value={activeTab} activeValue={activeTab}>
        {renderTabContent()}
      </TabPanel>
    </Page>
  );
}
