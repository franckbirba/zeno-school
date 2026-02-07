import { useState, useEffect } from 'react';
import { PROGRAMS } from '../../../../constants/admissionsConstants';
import { apiUrl } from '../../../../config/api';
import {
  MessageCircle,
  AlertCircle,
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

  // Charger les templates WhatsApp depuis l'API
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(apiUrl('api/message-templates?type=whatsapp&active=true'));
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.templates.length > 0) {
            setWhatsappTemplates(data.templates);
            // Selectionner le premier template par defaut
            setSelectedTemplate(data.templates[0]);
          }
        }
      } catch (error) {
        console.error('Error loading WhatsApp templates:', error);
      }
    };
    loadTemplates();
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

  const handleSendWhatsApp = () => {
    // Nettoyer le numero de telephone
    let phone = candidate.phone || '';
    phone = phone.replace(/[^0-9+]/g, '');

    // Ajouter l'indicatif pays si manquant (Cote d'Ivoire par defaut)
    if (!phone.startsWith('+') && !phone.startsWith('225')) {
      phone = '+225' + phone;
    } else if (!phone.startsWith('+')) {
      phone = '+' + phone;
    }

    // Encoder le message pour l'URL
    const encodedMessage = encodeURIComponent(message);

    // Ouvrir WhatsApp Web avec le message pre-rempli
    const whatsappUrl = `https://wa.me/${phone.replace('+', '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');

    onClose();
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={
        <Flex gap={3} align="center">
          <Avatar icon={MessageCircle} className="bg-emerald-100 text-emerald-600" />
          <Stack gap={0}>
            <span>Envoyer un message WhatsApp</span>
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
              <AlertCircle className="text-red-600 flex-shrink-0" size={14} strokeWidth={1.5} />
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
          <Button
            variant="primary-solid"
            icon={MessageCircle}
            onClick={handleSendWhatsApp}
            disabled={!candidate.phone}
          >
            Ouvrir dans WhatsApp
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

export default WhatsAppModal;
