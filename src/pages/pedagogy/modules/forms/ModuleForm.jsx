import React from 'react';
import { BookOpen, Calendar, Target } from 'lucide-react';
import {
  Page, Card, CardContent, Flex, Button,
  Tabs, Tab, TabPanel, LoadingState, PageHeader, Toast,
} from '../../../../components/ui';
import useModuleForm from './useModuleForm';
import { GeneralTab, PhasesTab, GradingTab } from './ModuleFormTabs';

export default function ModuleForm() {
  const state = useModuleForm();
  const {
    isEditMode, navigate, loading, submitting,
    activeTab, setActiveTab,
    formData, handleSubmit, toastProps,
  } = state;

  if (loading) {
    return <Page><LoadingState message="Chargement du module..." /></Page>;
  }

  return (
    <Page>
      <PageHeader
        title={isEditMode ? 'Modifier le module' : 'Nouveau module'}
        subtitle={isEditMode && formData.name ? `${formData.code} - ${formData.name}` : undefined}
        backAction={() => navigate('/modules')}
      />

      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="general" icon={BookOpen}>General</Tab>
          <Tab value="phases" icon={Calendar}>Phases & Planning</Tab>
          <Tab value="grading" icon={Target}>Competences & Bareme</Tab>
        </Tabs>
      </Card>

      <form onSubmit={handleSubmit} className="mt-4">
        <TabPanel value="general" activeValue={activeTab}>
          <GeneralTab state={state} />
        </TabPanel>

        <TabPanel value="phases" activeValue={activeTab}>
          <PhasesTab state={state} />
        </TabPanel>

        <TabPanel value="grading" activeValue={activeTab}>
          <GradingTab state={state} />
        </TabPanel>

        <Card className="mt-4">
          <CardContent>
            <Flex justify="between">
              <Button type="button" variant="ghost" onClick={() => navigate('/modules')}>Annuler</Button>
              <Button type="submit" variant="primary-solid" disabled={submitting || !formData.code || !formData.name}>
                {submitting ? 'Enregistrement...' : isEditMode ? 'Enregistrer' : 'Creer le module'}
              </Button>
            </Flex>
          </CardContent>
        </Card>
      </form>
      <Toast {...toastProps} />
    </Page>
  );
}
