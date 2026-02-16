import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Copy,
} from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { getApiUrl } from '../../../../config/api.js';
import {
  PageHeader,
  Button,
  IconButton,
  Badge,
  SearchInput,
  Select,
  SearchableSelect,
  EmptyState,
  Card,
  Stack,
  Flex,
  Grid,
  Muted,
  Title,
  Divider,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../../components/ui';

// Categories for templates - synchronized with backend MessageTemplate model
const TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'Tous les templates', color: 'gray' },
  { id: 'admission', label: 'Admission', color: 'blue' },
  { id: 'contract', label: 'Contrats', color: 'indigo' },
  { id: 'document', label: 'Documents', color: 'orange' },
  { id: 'payment', label: 'Paiement', color: 'red' },
  { id: 'test', label: 'Tests', color: 'purple' },
  { id: 'interview', label: 'Entretiens', color: 'amber' },
  { id: 'event', label: 'Evenements', color: 'emerald' },
  { id: 'general', label: 'General', color: 'gray' },
];

const categoryVariantMap = {
  gray: 'default',
  blue: 'info',
  indigo: 'purple',
  orange: 'warning',
  red: 'error',
  purple: 'purple',
  amber: 'warning',
  emerald: 'success',
};

export default function TemplateManager({ templates, onSave, onDelete, onDuplicate }) {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const body = template.body || template.message || '';
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         body.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    const matchesType = selectedType === 'all' || template.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const handleDeleteTemplate = async (template) => {
    showConfirm({
      title: 'Supprimer',
      message: `Supprimer le template "${template.name}" ?`,
      variant: 'danger',
      onConfirm: async () => {
        try {
          await onDelete(template.id);
        } catch (err) {
          showToast(err.message || 'Erreur lors de la suppression', 'error');
        }
      },
    });
  };

  const handleDuplicateTemplate = async (template) => {
    try {
      await onDuplicate(template);
    } catch (err) {
      showToast(err.message || 'Erreur lors de la duplication', 'error');
    }
  };

  const getCategoryVariant = (categoryId) => {
    const category = TEMPLATE_CATEGORIES.find(c => c.id === categoryId);
    return categoryVariantMap[category?.color] || 'default';
  };

  return (
    <Stack gap={4}>
      {/* Header */}
      <PageHeader
        title="Templates"
        subtitle="Gestion des modeles de messages WhatsApp et Email"
        actions={
          <Button variant="primary" icon={Plus} onClick={() => navigate('/templates/new')}>
            Nouveau template
          </Button>
        }
      />

      {/* Filters */}
      <Flex gap={3} wrap>
        <SearchInput
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher un template..."
          className="flex-1 min-w-[250px]"
        />
        <Select
          value={selectedType}
          onChange={(val) => setSelectedType(val)}
          options={[
            { value: 'all', label: 'Tous les types' },
            { value: 'whatsapp', label: 'WhatsApp' },
            { value: 'email', label: 'Email' },
          ]}
        />
        <SearchableSelect
          value={selectedCategory}
          onChange={(val) => setSelectedCategory(val)}
          options={TEMPLATE_CATEGORIES.map(category => ({
            value: category.id,
            label: category.label,
          }))}
        />
      </Flex>

      {/* Template List */}
      {filteredTemplates.length === 0 ? (
        <EmptyState
          icon={MessageCircle}
          title="Aucun template trouve"
          description="Creez votre premier template pour commencer"
          action={() => navigate('/templates/new')}
          actionLabel="Creer un template"
          actionIcon={Plus}
        />
      ) : (
        <Grid columns={2} gap={3}>
          {filteredTemplates.map((template) => (
            <Card key={template.id} bordered hover onClick={() => navigate(`/templates/${template.id}/edit`)}>
              <Flex justify="between" align="start">
                <Stack gap={2} className="flex-1 min-w-0">
                  <Flex gap={2} align="center">
                    {template.type === 'email' ? (
                      <Mail size={14} className="text-[var(--accent-primary)] shrink-0" />
                    ) : (
                      <MessageCircle size={14} className="text-[var(--accent-success)] shrink-0" />
                    )}
                    <Title className="truncate">{template.name}</Title>
                  </Flex>
                  <Flex gap={2}>
                    <Badge variant={getCategoryVariant(template.category)}>
                      {TEMPLATE_CATEGORIES.find(c => c.id === template.category)?.label || 'General'}
                    </Badge>
                    <Badge variant={template.type === 'email' ? 'info' : 'success'}>
                      {template.type === 'email' ? 'Email' : 'WhatsApp'}
                    </Badge>
                  </Flex>
                </Stack>
                <Flex gap={1}>
                  <IconButton
                    icon={Edit2}
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); navigate(`/templates/${template.id}/edit`); }}
                  />
                  <IconButton
                    icon={Copy}
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleDuplicateTemplate(template); }}
                  />
                  <IconButton
                    icon={Trash2}
                    variant="danger-ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleDeleteTemplate(template); }}
                  />
                </Flex>
              </Flex>

              {/* Email Subject */}
              {template.type === 'email' && template.subject && (
                <>
                  <Divider className="my-3" />
                  <Stack gap={1}>
                    <Muted className="text-xs">Objet:</Muted>
                    <Title className="text-sm">{template.subject}</Title>
                  </Stack>
                </>
              )}

              {/* Message Preview */}
              <Divider className="my-3" />
              <Muted className="text-sm line-clamp-3 whitespace-pre-wrap">
                {template.body || template.message || ''}
              </Muted>

              {/* Footer */}
              <Divider className="my-3" />
              <Flex justify="between">
                <Muted className="text-xs">
                  Variables: {((template.body || template.message || '').match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length}
                </Muted>
                <Muted className="text-xs">
                  {(template.body || template.message || '').length} caracteres
                </Muted>
              </Flex>
            </Card>
          ))}
        </Grid>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Stack>
  );
}
