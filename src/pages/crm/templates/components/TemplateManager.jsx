import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  MessageCircle,
  Plus,
  Edit2,
  Trash2,
  Copy,
  Search,
  Filter,
  X,
  Clock,
} from 'lucide-react';
import {
  PageHeader,
  Button,
  IconButton,
  Badge,
  SearchInput,
  Select,
  EmptyState,
  Card,
  Stack,
  Flex,
  Grid,
  Muted,
  Title,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
  Tabs,
  TabList,
  Tab,
} from '../../../../components/ui';

// Predefined categories with colors (can be extended dynamically)
const PREDEFINED_CATEGORIES = {
  'admission': { label: 'Admission', color: 'blue' },
  'contrats': { label: 'Contrats', color: 'indigo' },
  'documents': { label: 'Documents', color: 'orange' },
  'paiement': { label: 'Paiement', color: 'red' },
  'tests': { label: 'Tests', color: 'purple' },
  'entretiens': { label: 'Entretiens', color: 'amber' },
  'événements': { label: 'Événements', color: 'emerald' },
  'général': { label: 'Général', color: 'gray' },
  'suivi': { label: 'Suivi', color: 'blue' },
  'rappel': { label: 'Rappel', color: 'amber' },
  'contract': { label: 'Contrats', color: 'indigo' },
  'document': { label: 'Documents', color: 'orange' },
  'payment': { label: 'Paiement', color: 'red' },
  'test': { label: 'Tests', color: 'purple' },
  'interview': { label: 'Entretiens', color: 'amber' },
  'event': { label: 'Événements', color: 'emerald' },
  'general': { label: 'Général', color: 'gray' },
};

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
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const { toastProps, showToast } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  // Extract all unique categories from templates dynamically
  const allCategories = new Set();
  templates.forEach(t => {
    const cats = t.categories || (t.category ? [t.category] : []);
    cats.forEach(cat => {
      if (cat) allCategories.add(cat.toLowerCase());
    });
  });

  // Build dynamic category list with counts
  const categoryStats = [
    {
      id: 'all',
      label: 'Tous',
      color: 'gray',
      count: templates.length,
    },
    ...Array.from(allCategories).sort().map(catId => {
      const predefined = PREDEFINED_CATEGORIES[catId.toLowerCase()];
      return {
        id: catId,
        label: predefined?.label || catId.charAt(0).toUpperCase() + catId.slice(1),
        color: predefined?.color || 'gray',
        count: templates.filter(t => {
          const cats = t.categories || (t.category ? [t.category] : []);
          return cats.some(c => c.toLowerCase() === catId.toLowerCase());
        }).length
      };
    })
  ];

  // Filtrage des templates
  const filteredTemplates = templates.filter((template) => {
    const body = template.body || template.message || '';
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         body.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (template.subject || '').toLowerCase().includes(searchTerm.toLowerCase());

    // Support both categories (array) and category (legacy string)
    const cats = template.categories || (template.category ? [template.category] : []);
    const matchesCategory = selectedCategory === 'all' || cats.some(c => c.toLowerCase() === selectedCategory.toLowerCase());

    const matchesType = selectedType === 'all' || template.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  // Stats globales
  const stats = {
    total: templates.length,
    whatsapp: templates.filter(t => t.type === 'whatsapp').length,
    email: templates.filter(t => t.type === 'email').length,
  };

  const handleDeleteTemplate = async (template) => {
    showConfirm({
      title: 'Supprimer le template',
      message: `Êtes-vous sûr de vouloir supprimer le template "${template.name}" ? Cette action est irréversible.`,
      variant: 'danger',
      confirmText: 'Supprimer',
      onConfirm: async () => {
        try {
          await onDelete(template.id);
          showToast('Template supprimé avec succès', 'success');
        } catch (err) {
          showToast(err.message || 'Erreur lors de la suppression', 'error');
        }
      },
    });
  };

  const handleDuplicateTemplate = async (template) => {
    try {
      await onDuplicate(template);
      showToast('Template dupliqué avec succès', 'success');
    } catch (err) {
      showToast(err.message || 'Erreur lors de la duplication', 'error');
    }
  };

  const getCategoryVariant = (categoryId) => {
    const predefined = PREDEFINED_CATEGORIES[categoryId?.toLowerCase()];
    const color = predefined?.color || 'gray';
    return categoryVariantMap[color] || 'default';
  };

  const getCategoryLabel = (categoryId) => {
    if (!categoryId) return 'Général';
    const predefined = PREDEFINED_CATEGORIES[categoryId.toLowerCase()];
    return predefined?.label || categoryId.charAt(0).toUpperCase() + categoryId.slice(1);
  };

  // Format de date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  };

  return (
    <Stack gap={5}>
      {/* Header avec stats */}
      <div>
        <PageHeader
          title="Templates de Messages"
          subtitle="Créez et gérez vos modèles de messages WhatsApp et Email"
          actions={
            <Button variant="primary" icon={Plus} onClick={() => navigate('/templates/new')}>
              Créer un template
            </Button>
          }
        />

        {/* Stats Cards */}
        <Grid columns={3} gap={3} className="mt-4">
          <Card bordered className="p-4">
            <Flex align="center" gap={3}>
              <div className="p-3 rounded-xl bg-indigo-50">
                <MessageCircle size={24} className="text-indigo-600" />
              </div>
              <Stack gap={0}>
                <Title className="text-2xl font-bold">{stats.total}</Title>
                <Muted className="text-sm">Total templates</Muted>
              </Stack>
            </Flex>
          </Card>

          <Card bordered className="p-4">
            <Flex align="center" gap={3}>
              <div className="p-3 rounded-xl bg-emerald-50">
                <MessageCircle size={24} className="text-emerald-600" />
              </div>
              <Stack gap={0}>
                <Title className="text-2xl font-bold">{stats.whatsapp}</Title>
                <Muted className="text-sm">Templates WhatsApp</Muted>
              </Stack>
            </Flex>
          </Card>

          <Card bordered className="p-4">
            <Flex align="center" gap={3}>
              <div className="p-3 rounded-xl bg-blue-50">
                <Mail size={24} className="text-blue-600" />
              </div>
              <Stack gap={0}>
                <Title className="text-2xl font-bold">{stats.email}</Title>
                <Muted className="text-sm">Templates Email</Muted>
              </Stack>
            </Flex>
          </Card>
        </Grid>
      </div>

      {/* Filtres */}
      <Card bordered className="p-4">
        <Stack gap={4}>
          <Flex gap={3} align="center" wrap>
            <div className="flex-1 min-w-[300px]">
              <SearchInput
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom, contenu ou objet..."
                className="w-full"
              />
            </div>

            <Select
              value={selectedType}
              onChange={(val) => setSelectedType(val)}
              options={[
                { value: 'all', label: 'Tous les types' },
                { value: 'whatsapp', label: 'WhatsApp' },
                { value: 'email', label: 'Email' },
              ]}
              className="min-w-[180px]"
            />

            {(searchTerm || selectedType !== 'all' || selectedCategory !== 'all') && (
              <Button
                variant="ghost"
                size="sm"
                icon={X}
                onClick={() => {
                  setSearchTerm('');
                  setSelectedType('all');
                  setSelectedCategory('all');
                }}
              >
                Réinitialiser
              </Button>
            )}
          </Flex>

          {/* Tabs de catégories */}
          <div className="flex gap-2 flex-wrap">
            {categoryStats.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${selectedCategory === cat.id
                    ? 'bg-indigo-100 text-indigo-700 shadow-sm'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }
                `}
              >
                {cat.label}
                <span className={`
                  ml-2 px-2 py-0.5 rounded-full text-xs font-semibold
                  ${selectedCategory === cat.id
                    ? 'bg-indigo-200 text-indigo-800'
                    : 'bg-gray-200 text-gray-700'
                  }
                `}>
                  {cat.count}
                </span>
              </button>
            ))}
          </div>
        </Stack>
      </Card>

      {/* Liste des templates */}
      {filteredTemplates.length === 0 ? (
        <EmptyState
          icon={searchTerm || selectedCategory !== 'all' || selectedType !== 'all' ? Search : MessageCircle}
          title={searchTerm || selectedCategory !== 'all' || selectedType !== 'all'
            ? "Aucun template trouvé"
            : "Aucun template disponible"
          }
          description={searchTerm || selectedCategory !== 'all' || selectedType !== 'all'
            ? "Essayez de modifier vos critères de recherche"
            : "Créez votre premier template de message pour commencer"
          }
          action={() => navigate('/templates/new')}
          actionLabel="Créer un template"
          actionIcon={Plus}
        />
      ) : (
        <>
          <Flex justify="between" align="center">
            <Muted className="text-sm">
              {filteredTemplates.length} template{filteredTemplates.length > 1 ? 's' : ''} trouvé{filteredTemplates.length > 1 ? 's' : ''}
            </Muted>
          </Flex>

          <Grid columns={2} gap={4}>
            {filteredTemplates.map((template) => {
              const variableCount = ((template.body || template.message || '').match(/\{\{[a-zA-Z0-9_.]+\}\}/g) || []).length;
              const charCount = (template.body || template.message || '').length;

              return (
                <Card
                  key={template.id}
                  bordered
                  hover
                  className="p-5 cursor-pointer group transition-all hover:shadow-md"
                  onClick={() => navigate(`/templates/${template.id}/edit`)}
                >
                  <Stack gap={4}>
                    {/* En-tête */}
                    <Flex justify="between" align="start">
                      <Stack gap={2} className="flex-1 min-w-0">
                        <Flex gap={2.5} align="center">
                          <div className={`
                            p-2 rounded-lg
                            ${template.type === 'email'
                              ? 'bg-blue-50'
                              : 'bg-emerald-50'
                            }
                          `}>
                            {template.type === 'email' ? (
                              <Mail size={18} className="text-blue-600" />
                            ) : (
                              <MessageCircle size={18} className="text-emerald-600" />
                            )}
                          </div>
                          <Title className="text-base font-semibold truncate">
                            {template.name}
                          </Title>
                        </Flex>

                        <Flex gap={2} wrap>
                          {/* Display all categories as badges */}
                          {(template.categories || (template.category ? [template.category] : [])).map((cat, idx) => (
                            <Badge key={idx} variant={getCategoryVariant(cat)} size="sm">
                              {getCategoryLabel(cat)}
                            </Badge>
                          ))}
                          <Badge
                            variant={template.type === 'email' ? 'info' : 'success'}
                            size="sm"
                          >
                            {template.type === 'email' ? 'Email' : 'WhatsApp'}
                          </Badge>
                        </Flex>
                      </Stack>

                      {/* Actions */}
                      <Flex gap={1} className="opacity-0 group-hover:opacity-100 transition-opacity">
                        <IconButton
                          icon={Edit2}
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/templates/${template.id}/edit`);
                          }}
                          title="Modifier"
                        />
                        <IconButton
                          icon={Copy}
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicateTemplate(template);
                          }}
                          title="Dupliquer"
                        />
                        <IconButton
                          icon={Trash2}
                          variant="danger-ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTemplate(template);
                          }}
                          title="Supprimer"
                        />
                      </Flex>
                    </Flex>

                    {/* Sujet (pour les emails) */}
                    {template.type === 'email' && template.subject && (
                      <div className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <Muted className="text-xs font-medium mb-1">Objet :</Muted>
                        <div className="text-sm text-gray-700 font-medium truncate">
                          {template.subject}
                        </div>
                      </div>
                    )}

                    {/* Aperçu du message */}
                    <div className="min-h-[80px]">
                      <Muted className="text-sm leading-relaxed line-clamp-3">
                        {template.body || template.message || 'Aucun contenu'}
                      </Muted>
                    </div>

                    {/* Footer avec métadonnées */}
                    <div className="pt-3 border-t border-gray-100">
                      <Flex justify="between" align="center">
                        <Flex gap={4}>
                          <Muted className="text-xs flex items-center gap-1">
                            <span className="font-semibold text-gray-700">{variableCount}</span>
                            variable{variableCount > 1 ? 's' : ''}
                          </Muted>
                          <Muted className="text-xs flex items-center gap-1">
                            <span className="font-semibold text-gray-700">{charCount}</span>
                            caractère{charCount > 1 ? 's' : ''}
                          </Muted>
                        </Flex>

                        {template.updatedAt && (
                          <Muted className="text-xs flex items-center gap-1">
                            <Clock size={16} />
                            {formatDate(template.updatedAt)}
                          </Muted>
                        )}
                      </Flex>
                    </div>
                  </Stack>
                </Card>
              );
            })}
          </Grid>
        </>
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Stack>
  );
}
