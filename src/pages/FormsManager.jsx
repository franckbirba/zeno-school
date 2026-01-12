import React, { useState } from 'react';
import { FileText, Plus, Edit2, Trash2, Eye, EyeOff, Save, X, ExternalLink, CheckCircle, Circle } from 'lucide-react';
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
    { value: 'admission', label: 'Préinscription' },
    { value: 'enrollment', label: 'Inscription définitive' },
    { value: 'satisfaction', label: 'Satisfaction' },
    { value: 'campus_life', label: 'Vie du campus' },
    { value: 'feedback', label: 'Feedback général' },
    { value: 'evaluation', label: 'Évaluation' },
    { value: 'survey', label: 'Sondage divers' },
  ];

  const roles = [
    { value: 'candidate', label: 'Candidat' },
    { value: 'student', label: 'Étudiant' },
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
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce formulaire ?')) {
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
          <h1 className="text-2xl font-bold text-gray-900">Gestion des formulaires</h1>
          <p className="text-gray-600 mt-1">
            Configurez les formulaires Formbricks pour chaque profil utilisateur
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
        >
          <Plus size={20} />
          Nouveau formulaire
        </button>
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <FileText className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Configuration des formulaires</p>
            <p className="text-blue-700">
              Pour chaque formulaire, créez-le d'abord dans <a href="http://localhost:3002" target="_blank" rel="noopener noreferrer" className="underline font-medium">Formbricks</a>,
              puis copiez le Survey ID ici. Les formulaires seront affichés automatiquement dans les portails correspondants.
            </p>
          </div>
        </div>
      </div>

      {/* Add/Edit Form */}
      {(showAddForm || editingForm) && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingForm ? 'Modifier le formulaire' : 'Nouveau formulaire'}
          </h3>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Titre du formulaire *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Ex: Formulaire de préinscription"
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
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                  placeholder="cmk7hux1a000hmr01uebr9air"
                />
                <a
                  href="http://localhost:3002"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <ExternalLink size={16} />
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
                placeholder="3"
              />
              <p className="text-xs text-gray-500 mt-1">
                Si un test Moodle est associé à ce formulaire, indiquez l'ID du quiz
              </p>
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                min="1"
              />
            </div>

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">Actif</span>
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.required}
                  onChange={(e) => setFormData({ ...formData, required: e.target.checked })}
                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">Obligatoire</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-6">
            <button
              onClick={handleSave}
              disabled={!formData.title || !formData.surveyId}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              Enregistrer
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <X size={18} />
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Forms List by Role */}
      <div className="space-y-6">
        {Object.entries(groupedForms).map(([role, roleForms]) => {
          const roleLabel = roles.find(r => r.value === role)?.label || role;

          return (
            <div key={role} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                📋 Formulaires pour : {roleLabel}
              </h3>

              <div className="space-y-3">
                {roleForms.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-8">
                    Aucun formulaire configuré pour ce profil
                  </p>
                ) : (
                  roleForms.map((form) => (
                    <div
                      key={form.id}
                      className={`border rounded-xl p-4 transition-all ${
                        form.active
                          ? 'border-gray-200 bg-white'
                          : 'border-gray-100 bg-gray-50 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h4 className="font-semibold text-gray-900">{form.title}</h4>
                            {form.required && (
                              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-medium rounded">
                                Obligatoire
                              </span>
                            )}
                            {form.active ? (
                              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-xs font-medium rounded flex items-center gap-1">
                                <CheckCircle size={12} />
                                Actif
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-xs font-medium rounded flex items-center gap-1">
                                <Circle size={12} />
                                Inactif
                              </span>
                            )}
                          </div>

                          <p className="text-sm text-gray-600 mb-2">{form.description}</p>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            <span className="px-2 py-1 bg-gray-100 rounded font-mono">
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
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Prévisualiser"
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            onClick={() => toggleFormActive(form.id)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title={form.active ? 'Désactiver' : 'Activer'}
                          >
                            {form.active ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>

                          <button
                            onClick={() => handleEdit(form)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <Edit2 size={18} />
                          </button>

                          <button
                            onClick={() => handleDelete(form.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{previewForm.title}</h3>
                <p className="text-sm text-gray-600">{previewForm.description}</p>
              </div>
              <button
                onClick={() => setPreviewForm(null)}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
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
