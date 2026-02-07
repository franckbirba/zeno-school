import { useState } from 'react';
import { usePlanningStore } from '../../../../store/planningStore';
import { STATUS_OPTIONS, PRIORITY_OPTIONS, LEAD_OPTIONS } from '../../../../data/planningTemplates';
import { X, Save, Trash2 } from 'lucide-react';
import { Button, FormField, Input, Select, Textarea } from '../../../../components/ui';

export default function TaskModal({ task, onClose }) {
  const { updateTask, deleteTask } = usePlanningStore();

  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    lead: task?.lead || LEAD_OPTIONS[0],
    status: task?.status || 'non demarre',
    priority: task?.priority || 'medium',
    startDate: task?.startDate || '',
    endDate: task?.endDate || '',
    estimatedHours: task?.estimatedHours || 0,
    actualHours: task?.actualHours || 0,
    progress: task?.progress || 0,
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    if (!task) return;
    updateTask(task.id, formData);
    onClose();
  };

  const handleDelete = () => {
    if (!task) return;
    if (confirm('Etes-vous sur de vouloir supprimer cette tache ?')) {
      deleteTask(task.id);
      onClose();
    }
  };

  if (!task) return null;

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Modifier la tache</h2>
            <p className="text-sm text-gray-500 mt-1">Modifiez les informations de cette tache</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={20} strokeWidth={1.75} className="text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <div className="space-y-5">
            {/* Title */}
            <FormField label="Titre de la tache">
              <Input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
              />
            </FormField>

            {/* Description */}
            <FormField label="Description">
              <Textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                rows={3}
              />
            </FormField>

            {/* Category (read-only) */}
            <FormField label="Categorie">
              <div
                className="px-4 py-2.5 rounded-xl text-white font-medium text-sm"
                style={{ backgroundColor: task.categoryColor }}
              >
                {task.categoryName}
              </div>
            </FormField>

            {/* Lead & Status & Priority */}
            <div className="grid grid-cols-3 gap-4">
              <FormField label="Responsable">
                <Select
                  value={formData.lead}
                  onChange={(e) => handleChange('lead', e.target.value)}
                >
                  {LEAD_OPTIONS.map(lead => (
                    <option key={lead} value={lead}>{lead}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Statut">
                <Select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                >
                  {STATUS_OPTIONS.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Priorite">
                <Select
                  value={formData.priority}
                  onChange={(e) => handleChange('priority', e.target.value)}
                >
                  {PRIORITY_OPTIONS.map(priority => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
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
            </div>

            {/* Progress Slider */}
            <FormField label={<>Avancement: <span className="text-primary-600 font-medium">{formData.progress}%</span></>}>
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
                  <span>0%</span>
                  <span>25%</span>
                  <span>50%</span>
                  <span>75%</span>
                  <span>100%</span>
                </div>
              </div>
            </FormField>

            {/* Hours */}
            <div className="grid grid-cols-2 gap-4">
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
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-0 flex items-center justify-between">
          <Button
            variant="danger-ghost"
            icon={Trash2}
            onClick={handleDelete}
          >
            Supprimer
          </Button>

          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={onClose}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              icon={Save}
              onClick={handleSave}
            >
              Enregistrer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
