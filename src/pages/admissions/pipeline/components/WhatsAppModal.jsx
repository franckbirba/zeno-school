import { useState, useEffect } from 'react';
import { PROGRAMS } from '../../../../constants/admissionsConstants';
import { apiUrl } from '../../../../config/api';
import apiService from '../../../../services/apiService';
import {
  MessageCircle,
  AlertCircle,
  Send,
  ExternalLink,
} from 'lucide-react';
import {
  Modal,
  Stack,
  Flex,
  Card,
  Avatar,
  Text,
  Caption,
  Small,
  Strong,
  ActionBar,
  Button,
  Select,
  Textarea,
} from '../../../../components/ui';

// Modal WhatsApp avec templates
function WhatsAppModal({ candidate, onClose, programs = PROGRAMS }) {
  const [whatsappTemplates, setWhatsappTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [whatsappApiAvailable, setWhatsappApiAvailable] = useState(false);

  // Charger les templates WhatsApp et verifier la dispo de l'API
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(apiUrl('api/message-templates?type=whatsapp&active=true'));
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.templates.length > 0) {
            setWhatsappTemplates(data.templates);
            setSelectedTemplate(data.templates[0]);
          }
        }
      } catch (error) {
        console.error('Error loading WhatsApp templates:', error);
      }
    };
    const checkWhatsAppApi = async () => {
      try {
        const result = await apiService.post('/whatsapp/test');
        if (result.success) setWhatsappApiAvailable(true);
      } catch {
        // API not configured — fallback to wa.me
        setWhatsappApiAvailable(false);
      }
    };
    loadTemplates();
    checkWhatsAppApi();
  }, []);

  // Remplacer les variables dans le message
  const fillTemplate = (templateBody) => {
    const programLabel = programs.find(p => p.id === candidate.program)?.label || candidate.program || 'votre formation';

    return templateBody
      .replace(/{firstName}/g, candidate.firstName || 'Candidat')
      .replace(/{lastName}/g, candidate.lastName || '')
      .replace(/{program}/g, programLabel);
  };

  // Initialiser le message avec le template selectionne
  useEffect(() => {
    if (selectedTemplate && selectedTemplate.body) {
      setMessage(fillTemplate(selectedTemplate.body));
    }
  }, [selectedTemplate]);

  const handleTemplateChange = (templateId) => {
    const template = whatsappTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(template);
      setMessage(fillTemplate(template.body));
    }
  };

  const normalizePhone = (raw) => {
    let phone = (raw || '').replace(/[^0-9+]/g, '');
    if (!phone.startsWith('+') && !phone.startsWith('225')) {
      phone = '225' + phone;
    }
    return phone.replace('+', '');
  };

  const handleSendViaApi = async () => {
    setSending(true);
    try {
      const phone = normalizePhone(candidate.phone);
      await apiService.post('/whatsapp/send', {
        to: phone,
        text: message,
        candidateId: candidate._id || candidate.id,
      });
      onClose();
    } catch (error) {
      console.error('WhatsApp API send failed, falling back to wa.me:', error);
      // Fallback to wa.me
      handleSendViaWaMe();
    } finally {
      setSending(false);
    }
  };

  const handleSendViaWaMe = () => {
    const phone = normalizePhone(candidate.phone);
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phone}?text=${encodedMessage}`, '_blank');
    onClose();
  };

  const handleSendWhatsApp = () => {
    if (whatsappApiAvailable) {
      handleSendViaApi();
    } else {
      handleSendViaWaMe();
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Flex gap={3} align="center">
          <Avatar icon={MessageCircle} className="bg-emerald-100 text-emerald-600" />
          <Stack gap={0}>
            <Text>Envoyer un message WhatsApp</Text>
            <Small muted>
              {candidate.firstName} {candidate.lastName} - {candidate.phone || 'Numero manquant'}
            </Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4}>
        {!candidate.phone && (
          <Card className="bg-red-50 border border-red-100 rounded-lg p-4">
            <Flex gap={3} align="start">
              <AlertCircle className="text-red-600 flex-shrink-0" size={18} strokeWidth={1.5} />
              <Stack gap={1}>
                <Text variant="value" className="text-red-900">Numero de telephone manquant</Text>
                <Small className="text-red-700">
                  Veuillez ajouter un numero de telephone au candidat avant d'envoyer un message WhatsApp.
                </Small>
              </Stack>
            </Flex>
          </Card>
        )}

        <Select
          label="Template de message"
          value={selectedTemplate?.id || ''}
          onChange={(e) => handleTemplateChange(e.target.value)}
          disabled={whatsappTemplates.length === 0}
          options={whatsappTemplates.length === 0
            ? [{ value: '', label: 'Chargement des templates...' }]
            : whatsappTemplates.map(template => ({
                value: template.id,
                label: template.name
              }))
          }
        />

        <Textarea
          label="Message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={10}
          placeholder="Ecrivez votre message..."
          showCharCount
        />

        <Card className="bg-gray-50 border border-gray-100 rounded-lg p-3">
          <Small>
            <Strong>Astuce :</Strong> Le message sera ouvert dans WhatsApp Web. Vous pourrez encore le modifier avant de l'envoyer.
          </Small>
        </Card>

        <ActionBar align="right" className="pt-3 border-t border-gray-100">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
          {whatsappApiAvailable && (
            <Button
              variant="ghost"
              icon={ExternalLink}
              onClick={handleSendViaWaMe}
              disabled={!candidate.phone}
              size="sm"
            >
              Ouvrir dans WhatsApp Web
            </Button>
          )}
          <Button
            variant="primary-solid"
            icon={whatsappApiAvailable ? Send : MessageCircle}
            onClick={handleSendWhatsApp}
            disabled={!candidate.phone || sending}
            loading={sending}
          >
            {whatsappApiAvailable ? 'Envoyer via API' : 'Ouvrir dans WhatsApp'}
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

export default WhatsAppModal;
