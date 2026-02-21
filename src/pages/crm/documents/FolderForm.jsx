import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage, FormField, FormRow,
  Input, Select, Textarea,
  SearchableSelect,
  Toast, useToast,
} from '../../../components/ui';
import { FolderPlus } from 'lucide-react';

const FOLDER_COLORS = [
  { value: '#3B82F6', label: 'Bleu' },
  { value: '#22C55E', label: 'Vert' },
  { value: '#A855F7', label: 'Violet' },
  { value: '#F59E0B', label: 'Ambre' },
  { value: '#EF4444', label: 'Rouge' },
  { value: '#6B7280', label: 'Gris' },
];

export default function FolderForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { showToast, toastProps } = useToast();

  const folders = useApiStore(s => s.folders);
  const createFolder = useApiStore(s => s.createFolder);
  const updateFolder = useApiStore(s => s.updateFolder);
  const fetchFolders = useApiStore(s => s.fetchFolders);

  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentId: '',
    color: '#3B82F6',
  });

  // Load existing folder data for edit mode
  useEffect(() => {
    if (isEdit) {
      fetchFolders();
    }
  }, [isEdit, fetchFolders]);

  useEffect(() => {
    if (isEdit && folders.length > 0) {
      const folder = folders.find(f => f._id === id);
      if (folder) {
        setFormData({
          name: folder.name || '',
          description: folder.description || '',
          parentId: folder.parentId || '',
          color: folder.color || 'blue',
        });
      }
    }
  }, [isEdit, id, folders]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Build parent folder options (exclude self and descendants in edit mode)
  const parentOptions = useMemo(() => {
    let available = folders;
    if (isEdit) {
      // Exclude self and all descendants
      const excludeIds = new Set([id]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const f of folders) {
          if (f.parentId && excludeIds.has(f.parentId) && !excludeIds.has(f._id)) {
            excludeIds.add(f._id);
            changed = true;
          }
        }
      }
      available = folders.filter(f => !excludeIds.has(f._id));
    }

    return [
      { value: '', label: '/ Racine (aucun parent)' },
      ...available.map(f => ({
        value: f._id,
        label: `${f.depth > 0 ? '  '.repeat(f.depth) + '└ ' : ''}${f.name}`,
      })),
    ];
  }, [folders, isEdit, id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Le nom du dossier est requis', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        parentId: formData.parentId || null,
        color: formData.color,
      };

      if (isEdit) {
        await updateFolder(id, payload);
        showToast('Dossier modifié', 'success');
      } else {
        await createFolder(payload);
        showToast('Dossier créé', 'success');
      }

      const backPath = formData.parentId
        ? `/file-explorer?folder=${formData.parentId}`
        : '/file-explorer';
      navigate(backPath);
    } catch (error) {
      showToast(`Erreur: ${error.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const sections = [
    {
      title: 'Informations',
      icon: FolderPlus,
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Nom du dossier" required>
              <Input
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                placeholder="Mon dossier..."
              />
            </FormField>
            <FormField label="Couleur">
              <Select
                value={formData.color}
                onChange={(e) => handleChange('color', e.target.value)}
              >
                {FOLDER_COLORS.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </Select>
            </FormField>
          </FormRow>
          <FormRow cols={1}>
            <FormField label="Dossier parent">
              <SearchableSelect
                options={parentOptions}
                value={formData.parentId}
                onChange={(val) => handleChange('parentId', val)}
                placeholder="Racine (aucun parent)"
              />
            </FormField>
          </FormRow>
          <FormRow cols={1}>
            <FormField label="Description">
              <Textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Description optionnelle..."
                rows={3}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title={isEdit ? 'Modifier le dossier' : 'Nouveau dossier'}
        subtitle={isEdit ? formData.name : 'Créer un nouveau dossier dans l\'explorateur'}
        icon={FolderPlus}
        backPath="/file-explorer"
        onSubmit={handleSubmit}
        submitLabel={isEdit ? 'Enregistrer' : 'Créer'}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
