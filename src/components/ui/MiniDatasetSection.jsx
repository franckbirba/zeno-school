import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  Card,
  CardContent,
  Stack,
  Flex,
  Button,
  Title,
  EmptyState,
} from './index';

/**
 * MiniDatasetSection - Composant générique pour afficher une mini-liste (dataset) dans un onglet
 *
 * @param {string} title - Titre de la section
 * @param {ReactNode} icon - Icône lucide pour l'empty state
 * @param {string} emptyTitle - Titre affiché quand la liste est vide
 * @param {string} emptyDescription - Description affichée quand la liste est vide (optionnel)
 * @param {Array} data - Les données à afficher
 * @param {Function} renderItem - Fonction pour rendre chaque item (data, index) => ReactNode
 * @param {string} addPath - Chemin de navigation pour le bouton d'ajout
 * @param {string} addLabel - Label du bouton d'ajout (défaut: "Ajouter")
 * @param {boolean} showAddButton - Afficher ou non le bouton d'ajout (défaut: true)
 * @param {ReactNode} stats - Composant stats à afficher au-dessus de la liste (optionnel)
 * @param {ReactNode} headerActions - Actions supplémentaires dans le header (optionnel)
 * @param {boolean} draggable - Activer le drag & drop pour réorganiser (défaut: false)
 * @param {Function} onReorder - Callback appelé lors du réordonnancement (dragIndex, dropIndex) => void
 */
export function MiniDatasetSection({
  title,
  icon: Icon,
  emptyTitle,
  emptyDescription,
  data = [],
  renderItem,
  addPath,
  addLabel = 'Ajouter',
  showAddButton = true,
  stats,
  headerActions,
  draggable = false,
  onReorder,
}) {
  const navigate = useNavigate();
  const hasData = data && data.length > 0;
  const dragIndexRef = useRef(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Drag handlers
  const handleDragStart = (e, index) => {
    dragIndexRef.current = index;
    e.currentTarget.style.opacity = '0.5';
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '';
    dragIndexRef.current = null;
    setDragOverIndex(null);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    setDragOverIndex(null);

    const dragIndex = dragIndexRef.current;
    if (dragIndex === null || dragIndex === dropIndex) {
      dragIndexRef.current = null;
      return;
    }

    // Call the reorder callback
    if (onReorder) {
      onReorder(dragIndex, dropIndex);
    }

    dragIndexRef.current = null;
  };

  return (
    <Stack gap={4}>
      {/* Header avec titre et bouton d'action */}
      <Flex justify="between" align="center">
        <Title className="text-sm">{title}</Title>
        <Flex gap={2} align="center">
          {headerActions}
          {showAddButton && addPath && (
            <Button
              variant="primary-solid"
              size="sm"
              icon={Plus}
              onClick={() => navigate(addPath)}
            >
              {addLabel}
            </Button>
          )}
        </Flex>
      </Flex>

      {/* Stats optionnels */}
      {stats}

      {/* Liste ou Empty State */}
      {!hasData ? (
        <EmptyState
          icon={Icon}
          title={emptyTitle}
          description={emptyDescription}
        />
      ) : (
        <Card>
          <CardContent className="p-0">
            <Stack gap={0} className="divide-y divide-[var(--border-secondary)]">
              {data.map((item, index) => (
                <div
                  key={item._id || item.id || index}
                  className={`px-4 py-3 transition-colors ${
                    dragOverIndex === index ? 'bg-[var(--bg-tertiary)] border-t-2 border-[var(--accent-primary)]' : ''
                  }`}
                  draggable={draggable}
                  onDragStart={draggable ? (e) => handleDragStart(e, index) : undefined}
                  onDragEnd={draggable ? handleDragEnd : undefined}
                  onDragOver={draggable ? (e) => handleDragOver(e, index) : undefined}
                  onDragLeave={draggable ? handleDragLeave : undefined}
                  onDrop={draggable ? (e) => handleDrop(e, index) : undefined}
                >
                  {renderItem(item, index)}
                </div>
              ))}
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}

export default MiniDatasetSection;
