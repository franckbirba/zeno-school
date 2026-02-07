import React, { useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Eye, EyeOff, Save, X, ExternalLink, CheckCircle, Circle, ChevronRight } from 'lucide-react';
import { useFormsStore } from '../store/formsStore';
import FormbricksForm from '../components/FormbricksForm';

export default function FormsManager() {
  const {
    forms,
    addForm,
    updateForm,
    deleteForm,
    toggleFormActive,
  } = useFormsStore();

  const [editingForm, setEditingForm] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [previewForm, setPreviewForm] = useState(null);

  const [formData, setFormData] = useState({
    surveyId: '',
    moodleQuizId: '',
    title: '',
    description: '',
    context: 'admission',
    targetRole: 'candidate',
    active: true,
    order: 1,
    required: false,
  });

  const contexts = [
    { value: 'admission', label: 'Preinscription' },
    { value: 'enrollment', label: 'Inscription definitive' },
    { value: 'satisfaction', label: 'Satisfaction' },
    { value: 'campus_life', label: 'Vie du campus' },
    { value: 'feedback', label: 'Feedback general' },
    { value: 'evaluation', label: 'Evaluation' },
    { value: 'survey', label: 'Sondage divers' },
  ];

  const roles = [
    { value: 'candidate', label: 'Candidat' },
    { value: 'student', label: 'Etudiant' },
    { value: 'alumni', label: 'Alumni' },
    { value: 'staff', label: 'Personnel' },
  ];

  const handleEdit = (form) => {
    setEditingForm(form.id);
    setFormData({
      surveyId: form.surveyId,
      moodleQuizId: form.moodleQuizId || '',
      title: form.title,
      description: form.description,
      context: form.context,
      targetRole: form.targetRole,
      active: form.active,
      order: form.order,
      required: form.required,
    });
  };

  const handleSave = () => {
    if (editingForm) {
      updateForm(editingForm, formData);
      setEditingForm(null);
    } else {
      addForm(formData);
      setShowAddForm(false);
    }

    // Reset form
    setFormData({
      surveyId: '',
      moodleQuizId: '',
      title: '',
      description: '',
      context: 'admission',
      targetRole: 'candidate',
      active: true,
      order: 1,
      required: false,
    });
  };

  const handleCancel = () => {
    setEditingForm(null);
    setShowAddForm(false);
    setFormData({
      surveyId: '',
      moodleQuizId: '',
      title: '',
      description: '',
      context: 'admission',
      targetRole: 'candidate',
      active: true,
      order: 1,
      required: false,
    });
  };

  const handleDelete = (formId) => {
    if (window.confirm('Etes-vous sur de vouloir supprimer ce formulaire ?')) {
      deleteForm(formId);
    }
  };

  const groupedForms = forms.reduce((acc, form) => {
    if (!acc[form.targetRole]) {
      acc[form.targetRole] = [];
    }
    acc[form.targetRole].push(form);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Gestion des formulaires</h1>
          <p className="text-gray-500 mt-1">
            Configurez les formulaires Formbricks pour chaque profil utilisateur
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
        >
          <Plus size={14} strokeWidth={1.5} />
          Nouveau formulaire
        </button>
      </div>

      {/* Info Card */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-start gap-3">
          <FileText className="text-primary-600 flex-shrink-0 mt-0.5" size={14} strokeWidth={1.5} />
          <div className="text-sm text-gray-700">
            <p className="font-medium text-gray-900 mb-1">Configuration des formulaires</p>
            <p>
              Pour chaque formulaire, creez-le d'abord dans <a href="http://localhost:3002" target="_blank" rel="noopener noreferrer" className="text-primary-600 font-medium hover:underline">Formbricks</a>,
              puis copiez le Survey ID ici. Les formulaires seront affiches automatiquement dans les portails correspondants.
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingForm) && (
        <div className="border border-gray-100 rounded-lg">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingForm ? 'Modifier le formulaire' : 'Nouveau formulaire'}
            </h3>
          </div>
          <div className="p-5">

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titre du formulaire *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="input w-full"
                placeholder="Ex: Formulaire de preinscription"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Survey ID Formbricks *
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.surveyId}
                  onChange={(e) => setFormData({ ...formData, surveyId: e.target.value })}
                  className="input flex-1 font-mono text-sm"
                  placeholder="cmk7hux1a000hmr01uebr9air"
                />
                <a
                  href="http://localhost:3002"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1"
                >
                  <ExternalLink size={14} strokeWidth={1.5} />
                  Formbricks
                </a>
              </div>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID Quiz Moodle (optionnel)
              </label>
              <input
                type="text"
                value={formData.moodleQuizId}
                onChange={(e) => setFormData({ ...formData, moodleQuizId: e.target.value })}
                className="input w-full font-mono text-sm"
                placeholder="3"
              />
              <p className="text-xs text-gray-500 mt-2">
                Si un test Moodle est associe a ce formulaire, indiquez l'ID du quiz
              </p>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="input w-full"
                rows={2}
                placeholder="Description du formulaire"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contexte *
              </label>
              <select
                value={formData.context}
                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                className="input w-full"
              >
                {contexts.map(ctx => (
                  <option key={ctx.value} value={ctx.value}>{ctx.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profil cible *
              </label>
              <select
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                className="input w-full"
              >
                {roles.map(role => (
                  <option key={role.value} value={role.value}>{role.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ordre d'affichage
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                className="input w-full"
                min="1"
              />
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-primary-500 bg-gray-100 rounded focus:ring-primary-500 focus:ring-offset-0"
                />
                <span className="text-sm font-medium text-gray-700">Actif</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.required}
                  onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                  className="w-4 h-4 text-primary-500 bg-gray-100 rounded focus:ring-primary-500 focus:ring-offset-0"
                />
                <span className="text-sm font-medium text-gray-700">Obligatoire</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-4 mt-6">
            <button
              onClick={handleSave}
              disabled={!formData.title || !formData.surveyId}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={14} strokeWidth={1.5} />
              Enregistrer
            </button>
            <button
              onClick={handleCancel}
              className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <X size={14} strokeWidth={1.5} />
              Annuler
            </button>
          </div>
          </div>
        </div>
      )}

      {/* Forms List by Role */}
      <div className="space-y-6">
        {Object.entries(groupedForms).map(([role, roleForms]) => {
          const roleLabel = roles.find(r => r.value === role)?.label || role;

          return (
            <div key={role}>
              <div className="flex items-center gap-2 py-4 border-b border-gray-100">
                <FileText size={14} strokeWidth={1.5} className="text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900">
                  Formulaires pour : {roleLabel}
                </h3>
              </div>

              <div>
                {roleForms.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Aucun formulaire configure pour ce profil
                  </p>
                ) : (
                  roleForms.map((form) => (
                    <div
                      key={form.id}
                      className={`py-4 border-b border-gray-100 transition-all ${
                        !form.active && 'opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-semibold text-gray-900">{form.title}</h4>
                            {form.required && (
                              <span className="text-red-600 text-xs font-medium">
                                Obligatoire
                              </span>
                            )}
                            {form.active ? (
                              <span className="text-emerald-600 text-xs font-medium flex items-center gap-1">
                                <CheckCircle size={12} strokeWidth={1.5} />
                                Actif
                              </span>
                            ) : (
                              <span className="text-gray-500 text-xs font-medium flex items-center gap-1">
                                <Circle size={12} strokeWidth={1.5} />
                                Inactif
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-gray-500 mb-3">{form.description}</p>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="font-mono">
                              {form.surveyId || 'Pas de Survey ID'}
                            </span>
                            <span>Contexte: {contexts.find(c => c.value === form.context)?.label}</span>
                            <span>Ordre: #{form.order}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setPreviewForm(form)}
                            disabled={!form.surveyId}
                            className="text-sm text-gray-500 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Previsualiser"
                          >
                            <Eye size={14} strokeWidth={1.5} />
                          </button>

                          <button
                            onClick={() => toggleFormActive(form.id)}
                            className="text-sm text-gray-500 hover:text-gray-700"
                            title={form.active ? 'Desactiver' : 'Activer'}
                          >
                            {form.active ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
                          </button>

                          <button
                            onClick={() => handleEdit(form)}
                            className="text-sm text-primary-600 hover:text-primary-700"
                            title="Modifier"
                          >
                            <Edit2 size={14} strokeWidth={1.5} />
                          </button>

                          <button
                            onClick={() => handleDelete(form.id)}
                            className="text-sm text-red-600 hover:text-red-700"
                            title="Supprimer"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview Modal */}
      {previewForm && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-gray-100 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{previewForm.title}</h3>
                <p className="text-sm text-gray-500">{previewForm.description}</p>
              </div>
              <button
                onClick={() => setPreviewForm(null)}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5">
              <FormbricksForm
                surveyId={previewForm.surveyId}
                userId="preview_user"
                attributes={{ mode: 'preview' }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
