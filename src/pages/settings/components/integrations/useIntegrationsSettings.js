import { useState } from 'react';
import { useIntegrationsStore } from '../../../../store/integrationsStore';
import { getApiUrl } from '../../../../config/api';
import { useURLTab } from '../../../../hooks/useURLState';
import { useToast } from '../../../../components/ui';

export default function useIntegrationsSettings() {
  const {
    airtable,
    docuseal,
    mailchimp,
    resend,
    sarbacane,
    whatsapp,
    metricool,
    ga4,
    updateAirtableConfig,
    updateDocuSealConfig,
    updateMailchimpConfig,
    updateResendConfig,
    updateSarbacaneConfig,
    updateWhatsappConfig,
    updateMetricoolConfig,
    updateGA4Config,
    getIntegrationsStatus,
  } = useIntegrationsStore();

  const { toastProps, showToast } = useToast();
  const [activeSection, setActiveSection] = useURLTab('airtable', 'section');
  const [showTokens, setShowTokens] = useState({});
  const [savedMessage, setSavedMessage] = useState('');
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  const integrationStatus = getIntegrationsStatus();

  const handleSave = (message = 'Configuration sauvegardee !') => {
    setSavedMessage(message);
    setTimeout(() => setSavedMessage(''), 3000);
  };

  const toggleTokenVisibility = (key) => {
    setShowTokens(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const testAirtableConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      const { fetchCandidatesFromAirtable } = await import('../../../../services/integrations');

      const tableId = airtable.tableId || 'Candidates';
      const data = await fetchCandidatesFromAirtable(tableId);

      setTestResult({
        success: true,
        message: `Connexion reussie ! ${data.length} enregistrement(s) trouve(s) dans la table "${tableId}".`,
        data: data.slice(0, 3),
      });
    } catch (error) {
      console.error('[Test Airtable] Error:', error);

      setTestResult({
        success: false,
        message: error.message,
        details: `Base ID: ${airtable.baseId}\nTable: ${airtable.tableId || 'Candidates'}\nToken: ${airtable.apiKey?.substring(0, 10)}...`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const testGenericConnection = async (url, validateFn, errorLabel) => {
    setIsTesting(true);
    setTestResult(null);
    try {
      const response = await fetch(`${getApiUrl()}${url}`);
      const data = await response.json();
      const result = validateFn(data, response);
      setTestResult(result);
    } catch (error) {
      setTestResult({
        success: false,
        message: `Erreur: ${error.message}`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  return {
    // Configs
    airtable,
    docuseal,
    mailchimp,
    resend,
    sarbacane,
    whatsapp,
    metricool,
    ga4,
    // Updaters
    updateAirtableConfig,
    updateDocuSealConfig,
    updateMailchimpConfig,
    updateResendConfig,
    updateSarbacaneConfig,
    updateWhatsappConfig,
    updateMetricoolConfig,
    updateGA4Config,
    // UI state
    activeSection,
    setActiveSection,
    showTokens,
    savedMessage,
    testResult,
    setTestResult,
    isTesting,
    setIsTesting,
    integrationStatus,
    toastProps,
    showToast,
    // Actions
    handleSave,
    toggleTokenVisibility,
    testAirtableConnection,
    testGenericConnection,
  };
}
