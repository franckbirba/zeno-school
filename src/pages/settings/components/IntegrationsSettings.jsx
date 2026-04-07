import React from 'react';
import {
  Database,
  FileSignature,
  Mail,
  Send,
  MessageCircle,
  BarChart3,
  LineChart,
  Check,
  X,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import {
  Card,
  Badge,
  Alert,
  Tabs,
  Tab,
  TabPanel,
  Stack,
  Flex,
  Inline,
  Grid,
  Title,
  Description,
  Muted,
  Text,
  Toast,
} from '../../../components/ui';
import {
  useIntegrationsSettings,
  AirtablePanel,
  DocuSealPanel,
  MailchimpPanel,
  ResendPanel,
  WhatsAppPanel,
  SarbacanePanel,
  MetricoolPanel,
  GA4Panel,
} from './integrations';

const SECTIONS = [
  { id: 'airtable', label: 'Airtable', icon: Database, color: 'text-orange-600', bgColor: 'bg-orange-500/10' },
  { id: 'docuseal', label: 'DocuSeal', icon: FileSignature, color: 'text-green-600', bgColor: 'bg-green-500/10' },
  { id: 'mailchimp', label: 'Mailchimp', icon: Mail, color: 'text-yellow-600', bgColor: 'bg-yellow-500/10' },
  { id: 'resend', label: 'Resend', icon: Mail, color: 'text-purple-600', bgColor: 'bg-purple-500/10' },
  { id: 'sarbacane', label: 'Sarbacane', icon: Send, color: 'text-sky-600', bgColor: 'bg-sky-500/10' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-green-600', bgColor: 'bg-green-500/10' },
  { id: 'metricool', label: 'Metricool', icon: BarChart3, color: 'text-emerald-600', bgColor: 'bg-emerald-500/10' },
  { id: 'ga4', label: 'Google Analytics', icon: LineChart, color: 'text-amber-600', bgColor: 'bg-amber-500/10' },
];

export default function IntegrationsSettings() {
  const hook = useIntegrationsSettings();
  const {
    activeSection,
    setActiveSection,
    savedMessage,
    integrationStatus,
    toastProps,
  } = hook;

  // Enrich sections with configured status from store
  const sections = SECTIONS.map(s => ({
    ...s,
    configured: hook[s.id]?.configured ?? false,
  }));

  // Shared props passed to every panel that has a test button
  const testProps = {
    isTesting: hook.isTesting,
    setIsTesting: hook.setIsTesting,
    testResult: hook.testResult,
    setTestResult: hook.setTestResult,
    showToast: hook.showToast,
  };

  // Shared props for token visibility
  const tokenProps = {
    showTokens: hook.showTokens,
    toggleTokenVisibility: hook.toggleTokenVisibility,
  };

  return (
    <Stack gap={6}>
      {/* Header with status */}
      <Card>
        <Flex justify="between" align="start">
          <Stack gap={1}>
            <Inline gap={3}>
              <Database className="text-primary-600" size={28} strokeWidth={1.75} />
              <Title className="text-2xl font-bold text-gray-900">Configuration des Integrations</Title>
            </Inline>
            <Description>
              Connectez vos outils externes pour automatiser votre workflow
            </Description>
          </Stack>
          <Badge
            variant={integrationStatus.totalConfigured > 0 ? 'success' : 'warning'}
            size="lg"
          >
            <Inline gap={2}>
              {integrationStatus.totalConfigured > 0 ? (
                <CheckCircle size={16} strokeWidth={1.75} />
              ) : (
                <AlertCircle size={16} strokeWidth={1.75} />
              )}
              <Text>{integrationStatus.totalConfigured}/{sections.length} configurees</Text>
            </Inline>
          </Badge>
        </Flex>

        {/* Status grid */}
        <Grid columns={4} gap={3} className="mt-6">
          {sections.map(section => (
            <Card
              key={section.id}
              className={`p-3 rounded-xl ${section.configured ? 'bg-emerald-500/10' : 'bg-gray-100'}`}
            >
              <Inline gap={2}>
                {section.configured ? (
                  <Check size={16} strokeWidth={1.75} className="text-emerald-600" />
                ) : (
                  <X size={16} strokeWidth={1.75} className="text-gray-400" />
                )}
                <Muted className={`text-xs font-medium ${
                  section.configured ? 'text-emerald-600' : 'text-gray-500'
                }`}>
                  {section.label}
                </Muted>
              </Inline>
            </Card>
          ))}
        </Grid>
      </Card>

      {/* Saved Message */}
      {savedMessage && (
        <Alert variant="success" title={savedMessage} />
      )}

      {/* Navigation Tabs */}
      <Card className="p-2">
        <Tabs value={activeSection} onChange={setActiveSection}>
          {sections.map(section => (
            <Tab key={section.id} value={section.id} icon={section.icon}>
              <Inline gap={1}>
                <Text>{section.label}</Text>
                {section.configured && activeSection !== section.id && (
                  <Check size={18} strokeWidth={1.75} className="text-emerald-600" />
                )}
              </Inline>
            </Tab>
          ))}
        </Tabs>
      </Card>

      {/* Section Content */}
      <Card>
        <AirtablePanel
          activeSection={activeSection}
          airtable={hook.airtable}
          updateAirtableConfig={hook.updateAirtableConfig}
          handleSave={hook.handleSave}
          testAirtableConnection={hook.testAirtableConnection}
          isTesting={hook.isTesting}
          testResult={hook.testResult}
          {...tokenProps}
        />

        <DocuSealPanel
          activeSection={activeSection}
          docuseal={hook.docuseal}
          updateDocuSealConfig={hook.updateDocuSealConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
        />

        <MailchimpPanel
          activeSection={activeSection}
          mailchimp={hook.mailchimp}
          updateMailchimpConfig={hook.updateMailchimpConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
        />

        <ResendPanel
          activeSection={activeSection}
          resend={hook.resend}
          updateResendConfig={hook.updateResendConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
          {...testProps}
        />

        <WhatsAppPanel
          activeSection={activeSection}
          whatsapp={hook.whatsapp}
          updateWhatsappConfig={hook.updateWhatsappConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
        />

        <SarbacanePanel
          activeSection={activeSection}
          sarbacane={hook.sarbacane}
          updateSarbacaneConfig={hook.updateSarbacaneConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
          {...testProps}
        />

        <MetricoolPanel
          activeSection={activeSection}
          metricool={hook.metricool}
          updateMetricoolConfig={hook.updateMetricoolConfig}
          handleSave={hook.handleSave}
          {...tokenProps}
          {...testProps}
        />

        <GA4Panel
          activeSection={activeSection}
          ga4={hook.ga4}
          updateGA4Config={hook.updateGA4Config}
          handleSave={hook.handleSave}
          {...testProps}
        />
      </Card>

      <Toast {...toastProps} />
    </Stack>
  );
}
