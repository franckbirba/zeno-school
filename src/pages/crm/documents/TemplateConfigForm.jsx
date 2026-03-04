import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCrmStore } from '../../../store/crmStore';
import { Settings } from 'lucide-react';
import {
  FormPage, FormField, FormRow,
  Input, Select, Textarea, Checkbox,
  Card, Stack, Flex, Title, Muted,
  Toast, useToast,
} from '../../../components/ui';

const CATEGORY_OPTIONS = [
  { value: 'contract', label: 'Contrat' },
  { value: 'convention', label: 'Convention' },
  { value: 'invoice', label: 'Facture' },
  { value: 'certificate', label: 'Certificat' },
  { value: 'other', label: 'Autre' },
];

export default function TemplateConfigForm() {
  const { templateId } = useParams();
  const navigate = useNavigate();
  const templates = useCrmStore(s => s.templates);
  const updateTemplate = useCrmStore(s => s.updateTemplate);
  const { showToast, toastProps } = useToast();

  const template = templates.find(t =>
    String(t.id) === templateId || String(t.docusealId) === templateId
  );

  const [config, setConfig] = useState({
    category: 'other',
    version: '1.0',
    isActive: true,
    notes: '',
  });

  useEffect(() => {
    if (template) {
      setConfig({
        category: template.category || 'other',
        version: template.version || '1.0',
        isActive: template.isActive !== false,
        notes: template.notes || '',
      });
    }
  }, [template]);

  if (!template) {
    return (
      <FormPage
        title="Template introuvable"
        icon={Settings}
        backPath="/documents"
        onSubmit={(e) => { e.preventDefault(); navigate('/documents'); }}
        submitLabel="Retour"
      >
        <Muted>Ce template n'existe pas ou n'a pas ete synchronise.</Muted>
      </FormPage>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    updateTemplate(template.id || template.docusealId, config);
    showToast('Configuration enregistree', 'success');
    navigate('/documents');
  };

  const sections = [
    {
      title: 'Template',
      content: (
        <Card className="bg-gray-50 p-4 rounded-2xl">
          <Stack gap={1}>
            <Title>{template.name}</Title>
            <Muted>DocuSeal ID: {template.docusealId || template.id}</Muted>
          </Stack>
        </Card>
      ),
    },
    {
      title: 'Configuration',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Categorie">
              <Select
                value={config.category}
                onChange={(val) => setConfig({ ...config, category: val })}
                options={CATEGORY_OPTIONS}
              />
            </FormField>
            <FormField label="Version">
              <Input
                type="text"
                value={config.version}
                onChange={(e) => setConfig({ ...config, version: e.target.value })}
                placeholder="1.0"
              />
            </FormField>
          </FormRow>
          <Card className="bg-gray-50 p-4 rounded-2xl">
            <Flex gap={3} align="center">
              <Checkbox
                checked={config.isActive}
                onChange={(e) => setConfig({ ...config, isActive: e.target.checked })}
              />
              <Stack gap={1}>
                <Title>Template actif</Title>
                <Muted>Ce template peut etre utilise dans les process</Muted>
              </Stack>
            </Flex>
          </Card>
          <FormField label="Notes / Avenant">
            <Textarea
              value={config.notes}
              onChange={(e) => setConfig({ ...config, notes: e.target.value })}
              rows={3}
              placeholder="Notes sur cette version, avenants, changements..."
            />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Configuration du Template"
        subtitle={template.name}
        icon={Settings}
        backPath="/documents"
        onSubmit={handleSubmit}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
