import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import { useAllIntervenants } from '../../../hooks/useAllIntervenants';
import { calculateEstimatedProgress } from '../../../utils/progressUtils';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, LEAD_OPTIONS } from '../../../config/planning';
import { ListTodo, Trash2, Users, XCircle, Clock } from 'lucide-react';
import {
  FormPage, FormField, FormRow,
  Input, Select, SearchableSelect, Textarea,
  Button, IconButton, ConfirmDialog, useConfirmDialog,
  Toast, useToast,
  Badge, Inline, ProgressBar,
  Muted, Strong, Text,
} from '../../../components/ui';

export default function TaskForm() {
  const { taskId } = useParams();
  const navigate = useNavigate();
  const retroTasks = useApiStore((s) => s.retroTasks);
  const updateRetroTask = useApiStore((s) => s.updateRetroTask);
  const deleteRetroTask = useApiStore((s) => s.deleteRetroTask);
  const fetchRetroTasks = useApiStore((s) => s.fetchRetroTasks);
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();
  const { showToast, toastProps } = useToast();
  const allIntervenants = useAllIntervenants();

  // Fetch tasks if not yet loaded
  useEffect(() => {
    if (retroTasks.length === 0) fetchRetroTasks();
  }, [retroTasks.length, fetchRetroTasks]);

  const task = retroTasks.find(t => (t._id || t.id) === taskId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    lead: LEAD_OPTIONS[0],
    assignees: [],
    status: 'non démarré',
    priority: 'medium',
    startDate: '',
    endDate: '',
    estimatedHours: 0,
    actualHours: 0,
    progress: 0,
  });

  useEffect(() => {
    if (task) {
      // Normalize ISO dates (e.g. "2026-03-15T00:00:00.000Z") to yyyy-MM-dd for date inputs
      const toDateValue = (d) => d ? d.split('T')[0] : '';
      setFormData({
        title: task.title || '',
        description: task.description || '',
        lead: task.lead || LEAD_OPTIONS[0],
        assignees: task.assignees || [],
        status: task.status || 'non démarré',
        priority: task.priority || 'medium',
        startDate: toDateValue(task.startDate),
        endDate: toDateValue(task.endDate),
        estimatedHours: task.estimatedHours || 0,
        actualHours: task.actualHours || 0,
        progress: task.progress || 0,
      });
    }
  }, [task]);

  // Derive the back path from the task's projectId
  const backPath = task?.projectId
    ? `/retro-planning/${task.projectId}`
    : '/retro-planning';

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

  const handleAddAssignee = (id) => {
    if (!id || formData.assignees.includes(id)) return;
    setFormData(prev => ({ ...prev, assignees: [...prev.assignees, id] }));
  };

  const handleRemoveAssignee = (id) => {
    setFormData(prev => ({
      ...prev,
      assignees: prev.assignees.filter(a => a !== id),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateRetroTask(task._id || task.id, formData);
      showToast('Tache mise a jour', 'success');
      navigate(backPath);
    } catch (err) {
      showToast('Erreur lors de la mise a jour', 'error');
    }
  };

  const handleDelete = () => {
    showConfirm({
      title: 'Supprimer',
      message: 'Etes-vous sur de vouloir supprimer cette tache ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          await deleteRetroTask(task._id || task.id);
          navigate(backPath);
        } catch (err) {
          showToast('Erreur lors de la suppression', 'error');
        }
      }
    });
  };

  const estimatedProgress = (formData.status === 'en cours' && formData.startDate && formData.endDate)
    ? calculateEstimatedProgress(formData.startDate, formData.endDate)
    : null;

  const isProgressDisabled = formData.status === 'non démarré' || formData.status === 'terminé';

  // Status options: disable "en retard" (auto-only)
  const statusOptions = STATUS_OPTIONS.map(opt => ({
    ...opt,
    disabled: opt.value === 'en retard',
  }));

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
        <>
          <FormField label="Responsables">
            {formData.assignees.length > 0 && (
              <Inline gap={2} wrap className="mb-3">
                {formData.assignees.map(assigneeId => {
                  const person = allIntervenants.find(p => p.id === assigneeId);
                  if (!person) return null;
                  return (
                    <Badge key={assigneeId} variant="info" className="px-2 py-1">
                      <Inline gap={1}>
                        <Users size={14} strokeWidth={1.5} />
                        <Text variant="small">{person.firstName} {person.lastName} ({person.tag})</Text>
                        <IconButton
                          icon={XCircle}
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveAssignee(assigneeId)}
                        />
                      </Inline>
                    </Badge>
                  );
                })}
              </Inline>
            )}
            <SearchableSelect
              value=""
              onChange={(val) => { if (val) handleAddAssignee(val); }}
              options={allIntervenants
                .filter(p => !formData.assignees.includes(p.id))
                .map(p => ({ value: p.id, label: `${p.firstName} ${p.lastName} (${p.tag})` }))}
              placeholder="Ajouter un responsable..."
            />
            {formData.assignees.length === 0 && formData.lead && (
              <Muted className="mt-1">Responsable actuel: {formData.lead}</Muted>
            )}
          </FormField>
          <FormRow cols={2}>
            <FormField label="Statut">
              <Select
                value={formData.status}
                onChange={(val) => handleChange('status', val)}
                options={statusOptions}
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
        </>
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
          <FormField label={<>Avancement reel: <Strong className="text-primary-600">{formData.progress}%</Strong></>}>
            {estimatedProgress !== null && (
              <div className="mb-2 px-4 py-2 bg-amber-50 rounded-lg flex items-center gap-2">
                <Clock size={14} strokeWidth={1.5} className="text-amber-600" />
                <Muted>
                  Progression estimee (temps ecoule):{' '}
                  <Strong className="text-amber-600">{estimatedProgress}%</Strong>
                </Muted>
              </div>
            )}
            <div className="bg-gray-50 rounded-xl p-4">
              {estimatedProgress !== null && (
                <div className="mb-2">
                  <ProgressBar
                    value={estimatedProgress}
                    max={100}
                    size="sm"
                    color="warning"
                    className="opacity-30"
                  />
                </div>
              )}
              <ProgressBar
                value={formData.progress}
                max={100}
                size="sm"
                color={formData.progress >= 80 ? 'success' : 'primary'}
              />
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={formData.progress}
                onChange={(e) => handleChange('progress', parseInt(e.target.value))}
                disabled={isProgressDisabled}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-500 disabled:opacity-50 mt-3"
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
        backPath={backPath}
        onSubmit={handleSubmit}
        sections={sections}
      />
      <ConfirmDialog {...dialogProps} />
      <Toast {...toastProps} />
    </>
  );
}
