import React from 'react';
import {
  Stack,
  Inline,
  Card,
  CardContent,
  Button,
  Badge,
  Avatar,
  Modal,
  LabelValue,
  Title,
  Muted,
  Description,
} from '../../../../components/ui';
import { FileText, Download, ExternalLink } from 'lucide-react';

// Helper pour convertir les URLs DocuSeal
const getDocumentUrl = (url) => {
  // En dev, garder les URLs absolues vers localhost:3000
  // En prod, un reverse proxy Nginx gerera le routage
  return url;
};

export default function DocumentPreviewModal({ document, contact, onClose, getStatusColor }) {
  const statusVariant = getStatusColor(document.status);

  const getStatusLabel = (status) => {
    switch (status) {
      case 'sent': return 'Envoye';
      case 'viewed': return 'Consulte';
      case 'signed': return 'Signe';
      case 'completed': return 'Termine';
      case 'declined': return 'Refuse';
      default: return status;
    }
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={document.templateName}
      subtitle={`${contact?.firstName} ${contact?.lastName} | ${contact?.email}`}
      size="full"
      footer={
        <Inline gap={2}>
          {document.viewUrl && (
            <>
              <Button
                variant="primary"
                icon={ExternalLink}
                onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
              >
                Ouvrir dans un nouvel onglet
              </Button>
              {document.downloadUrl && (
                <Button
                  variant="secondary"
                  icon={Download}
                  onClick={() => window.open(document.downloadUrl, '_blank')}
                >
                  Telecharger
                </Button>
              )}
            </>
          )}
          <Button variant="ghost" onClick={onClose}>Fermer</Button>
        </Inline>
      }
    >
      <Stack gap={4}>
        {/* Status */}
        <Inline gap={2}>
          <Badge variant={statusVariant}>
            {getStatusLabel(document.status)}
          </Badge>
        </Inline>

        {/* Metadata */}
        <Card bordered>
          <CardContent>
            <Inline gap={6}>
              <LabelValue
                label="Envoye le"
                value={new Date(document.sentAt).toLocaleString('fr-FR')}
                horizontal
              />
              {document.viewedAt && (
                <LabelValue
                  label="Consulte le"
                  value={new Date(document.viewedAt).toLocaleString('fr-FR')}
                  horizontal
                />
              )}
              {document.signedAt && (
                <LabelValue
                  label="Signe le"
                  value={new Date(document.signedAt).toLocaleString('fr-FR')}
                  horizontal
                />
              )}
            </Inline>
          </CardContent>
        </Card>

        {/* Document Preview */}
        <Card bordered className="flex-1 min-h-96">
          <CardContent className="flex items-center justify-center h-full">
            {document.viewUrl ? (
              <Stack gap={4} className="text-center py-8">
                <Avatar size="xl" className="mx-auto bg-primary-100">
                  <FileText size={24} strokeWidth={1.5} className="text-primary-600" />
                </Avatar>
                <Title className="text-xl">Document pret a consulter</Title>
                <Description className="max-w-md mx-auto">
                  Le document "{document.templateName}" est disponible. Cliquez sur le bouton ci-dessous pour l'ouvrir dans un nouvel onglet.
                </Description>
                <Button
                  variant="primary"
                  icon={ExternalLink}
                  onClick={() => window.open(getDocumentUrl(document.viewUrl), '_blank')}
                >
                  Ouvrir le document
                </Button>
                <Muted>Le document s'ouvrira dans un nouvel onglet de votre navigateur</Muted>
              </Stack>
            ) : (
              <Stack gap={2} className="text-center">
                <FileText size={24} strokeWidth={1.5} className="mx-auto text-gray-400" />
                <Description>Apercu non disponible</Description>
                <Muted>Le document n'a pas encore ete genere</Muted>
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Auto-filled Fields */}
        {document.customFields && Object.keys(document.customFields).length > 0 && (
          <Card bordered>
            <CardContent>
              <Stack gap={2}>
                <Title>Champs remplis automatiquement</Title>
                <Inline gap={2} wrap>
                  {Object.entries(document.customFields).map(([key, value]) => (
                    <Badge key={key} variant="default">
                      <strong>{key}:</strong> {value}
                    </Badge>
                  ))}
                </Inline>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Modal>
  );
}
