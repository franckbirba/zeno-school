import React, { useState, useEffect } from 'react';
import { useCrmStore } from '../../../../store/crmStore';
import apiService from '../../../../services/apiService';
import {
  Stack,
  Flex,
  Inline,
  ContentGrid,
  Card,
  CardContent,
  Button,
  Badge,
  FormField,
  Input,
  Select,
  Modal,
  LabelValue,
  Title,
  Muted,
  Description,
} from '../../../../components/ui';

export default function SendDocumentModal({ contact, templates, onClose, onSend }) {
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [selectedEmailTemplate, setSelectedEmailTemplate] = useState('document_signature');
  const [selectedFromEmail, setSelectedFromEmail] = useState('');
  const [fromName, setFromName] = useState('Epitech Africa');
  const [resendDomains, setResendDomains] = useState([]);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [customFields, setCustomFields] = useState({});
  const { autoMapContactToFields } = useCrmStore();

  const template = templates.find(t => t.id === selectedTemplate);

  // Charger les domaines Resend et les templates email au montage du composant
  useEffect(() => {
    const loadResendDomains = async () => {
      try {
        const data = await apiService.get('/resend/domains');
        if (data.success && data.domains.length > 0) {
          setResendDomains(data.domains);
          setSelectedFromEmail(`noreply@${data.domains[0].name}`);
        }
      } catch (error) {
        console.error('Error loading Resend domains:', error);
      }
    };

    const loadEmailTemplates = async () => {
      try {
        const data = await apiService.get('/message-templates', { type: 'email', active: 'true' });
        if (data.success && data.templates.length > 0) {
          setEmailTemplates(data.templates);
          const docSignTemplate = data.templates.find(t => t.id === 'document_signature');
          if (docSignTemplate) {
            setSelectedEmailTemplate('document_signature');
          } else if (data.templates.length > 0) {
            setSelectedEmailTemplate(data.templates[0].id);
          }
        }
      } catch (error) {
        console.error('Error loading email templates:', error);
      }
    };

    loadResendDomains();
    loadEmailTemplates();
  }, []);

  // Auto-remplir les champs quand le template change
  useEffect(() => {
    if (template && template.fields && template.fields.length > 0) {
      const autoMapped = autoMapContactToFields(contact, template.fields);
      setCustomFields(autoMapped);
    } else {
      setCustomFields({});
    }
  }, [selectedTemplate, contact, template, autoMapContactToFields]);

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Envoyer un Document"
      size="lg"
      footer={
        <Inline gap={2}>
          <Button variant="secondary" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary"
            disabled={!selectedTemplate}
            onClick={() => {
              if (selectedTemplate) {
                onSend(selectedTemplate, customFields, selectedEmailTemplate, {
                  from: selectedFromEmail,
                  fromName: fromName,
                });
              }
            }}
          >
            Envoyer {selectedEmailTemplate ? 'avec Email' : 'sans Email'}
          </Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Contact Info */}
        <Card bordered>
          <CardContent>
            <LabelValue
              label="Destinataire"
              value={
                <Stack gap={0}>
                  <Title>{contact.firstName} {contact.lastName}</Title>
                  <Description>{contact.email}</Description>
                </Stack>
              }
            />
          </CardContent>
        </Card>

        {/* Template Selection */}
        <FormField label="Template de Document">
          <Select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            fullWidth
          >
            <option value="">Selectionner un template...</option>
            {templates.map(t => (
              <option key={t.id} value={t.id}>
                {t.name} (ID: {t.id})
              </option>
            ))}
          </Select>
        </FormField>

        {/* Email Template Selection */}
        <FormField label="Template d'Email d'Invitation">
          <Select
            value={selectedEmailTemplate}
            onChange={(e) => setSelectedEmailTemplate(e.target.value)}
            fullWidth
          >
            <option value="">Ne pas envoyer d'email</option>
            {emailTemplates.map(tmpl => (
              <option key={tmpl.id} value={tmpl.id}>
                {tmpl.name}
              </option>
            ))}
          </Select>
          <Muted>
            {emailTemplates.length === 0 ?
              'Chargement des templates...' :
              'Les signataires recevront un email avec le lien pour signer le document'
            }
          </Muted>
        </FormField>

        {/* From Email Selection */}
        {selectedEmailTemplate && resendDomains.length > 0 && (
          <ContentGrid columns={2}>
            <FormField label="Email d'envoi">
              <Select
                value={selectedFromEmail}
                onChange={(e) => setSelectedFromEmail(e.target.value)}
                fullWidth
              >
                {resendDomains.map(domain => (
                  <option key={domain.id} value={`noreply@${domain.name}`}>
                    noreply@{domain.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Nom d'affichage">
              <Input
                type="text"
                value={fromName}
                onChange={(e) => setFromName(e.target.value)}
                placeholder="Epitech Africa"
              />
            </FormField>
          </ContentGrid>
        )}

        {/* Custom Fields */}
        {template && template.fields && template.fields.length > 0 && (
          <Stack gap={3}>
            <Flex justify="between" align="center">
              <Title>Champs du Document ({template.fields.length})</Title>
              <Badge variant="success">Auto-remplis</Badge>
            </Flex>
            <Stack gap={3} className="max-h-96 overflow-y-auto">
              {template.fields.map((field, idx) => {
                const isAutoFilled = customFields[field.name] && customFields[field.name] !== '';

                return (
                  <FormField
                    key={idx}
                    label={
                      <Inline gap={2}>
                        <span>{field.name}</span>
                        {field.required && <Badge variant="error" size="sm">*</Badge>}
                        {isAutoFilled && <Badge variant="success" size="sm">Auto-rempli</Badge>}
                      </Inline>
                    }
                  >
                    <Input
                      type={field.type === 'date' ? 'date' : 'text'}
                      value={customFields[field.name] || ''}
                      onChange={(e) => setCustomFields({ ...customFields, [field.name]: e.target.value })}
                      placeholder={field.defaultValue || `Entrez ${field.name}...`}
                      className={isAutoFilled ? 'border-green-200 bg-green-50' : ''}
                    />
                    <Muted>Type: {field.type || 'text'} {field.role && `| Role: ${field.role}`}</Muted>
                  </FormField>
                );
              })}
            </Stack>
          </Stack>
        )}

        {/* Info si pas de champs */}
        {template && (!template.fields || template.fields.length === 0) && (
          <Card bordered className="bg-blue-50">
            <CardContent>
              <Description>
                Ce template n'a pas de champs personnalisables. Le document sera envoye tel quel.
              </Description>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Modal>
  );
}
