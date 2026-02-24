import { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  FormPage, FormField, FormRow,
  Select, Textarea,
  SearchableSelect,
  ChipInput,
  FileDropzone,
  Toast, useToast,
} from '../../../components/ui';
import { Upload } from 'lucide-react';

const DOCUMENT_TYPES = [
  { value: 'contract', label: 'Contrat' },
  { value: 'identity', label: 'Identité' },
  { value: 'diploma', label: 'Diplôme' },
  { value: 'transcript', label: 'Relevé de notes' },
  { value: 'invoice', label: 'Facture' },
  { value: 'receipt', label: 'Reçu' },
  { value: 'other', label: 'Autre' },
];

export default function FileUploadForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedFolder = searchParams.get('folder') || '';
  const { showToast, toastProps } = useToast();

  const folders = useApiStore(s => s.folders);
  const uploadDocument = useApiStore(s => s.uploadDocument);

  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    documentType: 'other',
    folderId: preselectedFolder,
    tags: [],
    description: '',
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const folderOptions = useMemo(() => {
    return [
      { value: '', label: '/ Racine' },
      ...folders.map(f => ({
        value: f._id,
        label: `${f.depth > 0 ? '  '.repeat(f.depth) + '└ ' : ''}${f.name}`,
      })),
    ];
  }, [folders]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      showToast('Veuillez sélectionner au moins un fichier', 'error');
      return;
    }

    setSubmitting(true);
    try {
      let successCount = 0;
      for (const file of files) {
        const fd = new FormData();
        fd.append('file', file);
        if (formData.folderId) fd.append('folderId', formData.folderId);
        fd.append('documentType', formData.documentType);
        if (formData.tags.length > 0) {
          formData.tags.forEach(tag => fd.append('tags[]', tag));
        }
        if (formData.description) fd.append('description', formData.description);

        const result = await uploadDocument(fd);
        if (result?.success !== false) successCount++;
      }

      showToast(`${successCount} fichier(s) uploadé(s)`, 'success');
      const backPath = formData.folderId
        ? `/file-explorer/folder/${formData.folderId}`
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
      title: 'Fichier(s)',
      icon: Upload,
      content: (
        <FormRow cols={1}>
          <FormField label="Sélectionner les fichiers" required>
            <FileDropzone
              value={files}
              onChange={setFiles}
              multiple
              accept="*/*"
              maxSize={50 * 1024 * 1024}
            />
          </FormField>
        </FormRow>
      ),
    },
    {
      title: 'Métadonnées',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Type de document">
              <Select
                value={formData.documentType}
                onChange={(e) => handleChange('documentType', e.target.value)}
              >
                {DOCUMENT_TYPES.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Dossier de destination">
              <SearchableSelect
                options={folderOptions}
                value={formData.folderId}
                onChange={(val) => handleChange('folderId', val)}
                placeholder="Racine"
              />
            </FormField>
          </FormRow>
          <FormRow cols={1}>
            <FormField label="Tags">
              <ChipInput
                value={formData.tags}
                onChange={(val) => handleChange('tags', val)}
                placeholder="Ajouter un tag..."
                allowCreate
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
        title="Upload de fichiers"
        subtitle={`${files.length} fichier(s) sélectionné(s)`}
        icon={Upload}
        backPath="/file-explorer"
        onSubmit={handleSubmit}
        submitLabel={`Uploader ${files.length > 0 ? `(${files.length})` : ''}`}
        submitting={submitting}
        sections={sections}
      />
      <Toast {...toastProps} />
    </>
  );
}
