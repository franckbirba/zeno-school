import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usePlanningStore } from '../../../store/planningStore';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, LEAD_OPTIONS } from '../../../config/planning';
import { ListTodo, Trash2 } from 'lucide-react';
import {
  FormPage, FormField, FormRow,
  Input, Select, SearchableSelect, Textarea,
  Button, ConfirmDialog, useConfirmDialog,
  Toast, useToast,
  Muted, Strong, Text,
} from '../../../components/ui';

export default function TaskForm() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const { tasks, updateTask, deleteTask } = usePlanningStore();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const { showToast, toastProps } = useToast();

  const task = tasks.find(t => t.id === taskId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lead: LEAD_OPTIONS[0],
    status: 'non demarre',
    priority: 'medium',
    startDate: '',
    endDate: '',
    estimatedHours: 0,
    actualHours: 0,
    progress: 0,
  });

  useEffect(() => {
    if (task) {
      setFormData({
        title: task.title || '',
        description: task.description || '',
        lead: task.lead || LEAD_OPTIONS[0],
        status: task.status || 'non demarre',
        priority: task.priority || 'medium',
        startDate: task.startDate || '',
        endDate: task.endDate || '',
        estimatedHours: task.estimatedHours || 0,
        actualHours: task.actualHours || 0,
        progress: task.progress || 0,
      });
    }
  }, [task]);

  if (!task) {
    return (
      <FormPage
        title="Tache introuvable"
        icon={ListTodo}
        backPath="/retro-planning"
        onSubmit={(e) => { e.preventDefault(); navigate('/retro-planning'); }}
        submitLabel="Retour"
      >
        <Muted>Cette tache n'existe pas ou a ete supprimee.</Muted>
      </FormPage>
    );
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateTask(task.id, formData);
    showToast('Tache mise a jour', 'success');
    navigate('/retro-planning');
  };

  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer',
      message: 'Etes-vous sur de vouloir supprimer cette tache ?',
      variant: 'danger',
      onConfirm: () => {
        deleteTask(task.id);
        navigate('/retro-planning');
      }
    });
  };

  const sections = [
    {
      title: 'Informations',
      content: (
        <>
          <FormField label="Titre de la tache" required>
            <Input
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </FormField>
          <FormField label="Description">
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              rows={3}
            />
          </FormField>
          {task.categoryName && (
            <FormField label="Categorie">
              <div
                className="px-4 py-2.5 rounded-xl text-white font-medium text-sm inline-block"
                style={{ backgroundColor: task.categoryColor }}
              >
                {task.categoryName}
              </div>
            </FormField>
          )}
        </>
      ),
    },
    {
      title: 'Attribution',
      content: (
        <FormRow cols={3}>
          <FormField label="Responsable">
            <SearchableSelect
              value={formData.lead}
              onChange={(val) => handleChange('lead', val)}
              options={LEAD_OPTIONS.map(lead => ({ value: lead, label: lead }))}
              placeholder="Selectionner..."
            />
          </FormField>
          <FormField label="Statut">
            <Select
              value={formData.status}
              onChange={(val) => handleChange('status', val)}
              options={STATUS_OPTIONS}
            />
          </FormField>
          <FormField label="Priorite">
            <Select
              value={formData.priority}
              onChange={(val) => handleChange('priority', val)}
              options={PRIORITY_OPTIONS}
            />
          </FormField>
        </FormRow>
      ),
    },
    {
      title: 'Planning',
      content: (
        <>
          <FormRow cols={2}>
            <FormField label="Date de debut">
              <Input
                type="date"
                value={formData.startDate}
                onChange={(e) => handleChange('startDate', e.target.value)}
              />
            </FormField>
            <FormField label="Date de fin">
              <Input
                type="date"
                value={formData.endDate}
                onChange={(e) => handleChange('endDate', e.target.value)}
              />
            </FormField>
          </FormRow>
          <FormField label={<>Avancement: <Strong className="text-primary-600">{formData.progress}%</Strong></>}>
            <div className="bg-gray-50 rounded-xl p-4">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.progress}
                onChange={(e) => handleChange('progress', parseInt(e.target.value))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-2">
                <Text>0%</Text>
                <Text>25%</Text>
                <Text>50%</Text>
                <Text>75%</Text>
                <Text>100%</Text>
              </div>
            </div>
          </FormField>
          <FormRow cols={2}>
            <FormField label="Heures estimees">
              <Input
                type="number"
                min="0"
                value={formData.estimatedHours}
                onChange={(e) => handleChange('estimatedHours', parseInt(e.target.value) || 0)}
              />
            </FormField>
            <FormField label="Heures reelles">
              <Input
                type="number"
                min="0"
                value={formData.actualHours}
                onChange={(e) => handleChange('actualHours', parseInt(e.target.value) || 0)}
              />
            </FormField>
          </FormRow>
        </>
      ),
    },
    {
      title: 'Zone de danger',
      content: (
        <Button
          type="button"
          variant="danger-ghost"
          icon={Trash2}
          onClick={handleDelete}
        >
          Supprimer cette tache
        </Button>
      ),
    },
  ];

  return (
    <>
      <FormPage
        title="Modifier la tache"
        subtitle={task.title}
        icon={ListTodo}
        backPath="/retro-planning"
        onSubmit={handleSubmit}
        sections={sections}
      />
      <ConfirmDialog {...dialogProps} />
      <Toast {...toastProps} />
    </>
  );
}
