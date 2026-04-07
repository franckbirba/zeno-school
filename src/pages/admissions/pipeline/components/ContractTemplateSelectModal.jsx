import { useState, useEffect } from 'react';
import { apiUrl } from '../../../../config/api';
import {
  LoadingSpinner,
  Modal,
  Stack,
  Flex,
  Center,
  Button,
  Avatar,
  EmptyState,
  ActionBar,
  Text,
  Strong,
  Small,
  Caption,
  Card,
  SearchInput,
} from '../../../../components/ui';
import {
  Search,
  FileSignature,
  FileText,
  ChevronRight,
} from 'lucide-react';

// Modal de sélection de template de contrat
function ContractTemplateSelectModal({ isOpen, onClose, onSelect }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const response = await fetch(`${apiUrl}/api/docuseal/templates`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        });
        const data = await response.json();
        if (data.templates) {
          setTemplates(data.templates);
        }
      } catch (error) {
        console.error('Error loading templates:', error);
      } finally {
        setLoading(false);
      }
    };
    loadTemplates();
  }, []);

  const filteredTemplates = templates.filter(t =>
    t.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      title={
        <Flex gap={3} align="center">
          <Avatar icon={FileSignature} className="bg-teal-100 text-teal-600" />
          <Stack gap={0}>
            <Text>Selectionner un template</Text>
            <Small muted>Choisissez le modele de contrat a envoyer</Small>
          </Stack>
        </Flex>
      }
    >
      <Stack gap={4}>
        {/* Search */}
        <SearchInput
          placeholder="Rechercher un template..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Templates List */}
        <Stack gap={2} className="overflow-y-auto max-h-[50vh]">
          {loading ? (
            <Center className="py-8">
              <LoadingSpinner size="sm" />
            </Center>
          ) : filteredTemplates.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="Aucun template trouve"
            />
          ) : (
            filteredTemplates.map((template) => (
              <Card
                key={template.id || template.docusealId}
                hover
                onClick={() => onSelect(template)}
                className="py-3 cursor-pointer group"
              >
                <Flex gap={3} align="center">
                  <Avatar icon={FileText} size="sm" className="bg-teal-50 text-teal-600" />
                  <Stack gap={0} className="flex-1 min-w-0">
                    <Strong className="truncate">{template.name}</Strong>
                    <Caption>
                      {template.submitters?.length || 0} signataire(s)
                      {template.fields?.length > 0 && ` - ${template.fields.length} champs`}
                    </Caption>
                  </Stack>
                  <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-teal-600" />
                </Flex>
              </Card>
            ))
          )}
        </Stack>

        {/* Footer */}
        <ActionBar align="left" className="border-t border-gray-100 pt-4">
          <Button variant="ghost" onClick={onClose}>
            Annuler
          </Button>
        </ActionBar>
      </Stack>
    </Modal>
  );
}

export default ContractTemplateSelectModal;
