import React, { useState, useMemo } from 'react';
import {
  X, Check, AlertCircle, Award, Target, Cpu, Code2,
  ChevronDown, ChevronUp, Info
} from 'lucide-react';

/**
 * Badge de note Epitech (A, B, C, D, Échec)
 */
function EpitechGradeBadge({ grade }) {
  const gradeColors = {
    'A': 'bg-emerald-100 text-emerald-700 border-emerald-300',
    'B': 'bg-blue-100 text-blue-700 border-blue-300',
    'C': 'bg-amber-100 text-amber-700 border-amber-300',
    'D': 'bg-orange-100 text-orange-700 border-orange-300',
    'Échec': 'bg-red-100 text-red-700 border-red-300',
  };

  return (
    <span className={`px-3 py-1.5 rounded-lg text-sm font-bold border-2 ${gradeColors[grade] || 'bg-gray-100 text-gray-700 border-gray-300'}`}>
      {grade}
    </span>
  );
}

/**
 * Badge de catégorie de critère
 */
function CategoryBadge({ category }) {
  const categoryInfo = {
    'basic': { label: 'Basique', color: 'bg-blue-50 text-blue-700' },
    'intermediate': { label: 'Intermédiaire', color: 'bg-indigo-50 text-indigo-700' },
    'advanced': { label: 'Avancé', color: 'bg-purple-50 text-purple-700' },
    'bonus': { label: 'Bonus', color: 'bg-yellow-50 text-yellow-700' },
    'defense': { label: 'Soutenance', color: 'bg-pink-50 text-pink-700' },
    'code_quality': { label: 'Qualité', color: 'bg-teal-50 text-teal-700' },
    'robustness': { label: 'Robustesse', color: 'bg-cyan-50 text-cyan-700' },
    'functional': { label: 'Fonctionnel', color: 'bg-emerald-50 text-emerald-700' },
  };

  const info = categoryInfo[category] || { label: category, color: 'bg-gray-50 text-gray-700' };

  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${info.color}`}>
      {info.label}
    </span>
  );
}

/**
 * Modal de notation Epitech pour un étudiant
 */
export function EpitechGradingModal({ activity, student, gradingSchema, onClose, onSave, existingGrade }) {
  const [expandedSections, setExpandedSections] = useState({
    criteria: true,
    skills: true,
    moulinette: true,
  });

  // État des critères
  const [criteriaScores, setCriteriaScores] = useState(() => {
    const initial = {};
    gradingSchema.criteria.forEach(criterion => {
      initial[criterion.name] = {
        validated: existingGrade?.criteriaScores?.[criterion.name]?.validated || false,
        value: existingGrade?.criteriaScores?.[criterion.name]?.value || '',
      };
    });
    return initial;
  });

  // État des compétences (auto-calculées mais affichables)
  const [skillsScores, setSkillsScores] = useState(() => {
    const initial = {};
    gradingSchema.skills.forEach(skill => {
      initial[skill.name] = existingGrade?.skillsScores?.[skill.name] || 0;
    });
    return initial;
  });

  const [finalLetterGrade, setFinalLetterGrade] = useState(existingGrade?.letterGrade || '');
  const [comments, setComments] = useState(existingGrade?.comments || '');

  // Grouper les critères par catégorie
  const groupedCriteria = useMemo(() => {
    const groups = {};
    gradingSchema.criteria.forEach(criterion => {
      const category = criterion.category || 'functional';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(criterion);
    });
    return groups;
  }, [gradingSchema.criteria]);

  // Identifier les critères moulinette
  const moulinetteCriteria = useMemo(() => {
    if (!gradingSchema.gradingSystem?.hasMoulinette) return [];
    const moulinetteNames = gradingSchema.gradingSystem.moulinetteCriteria || [];
    return gradingSchema.criteria.filter(c => moulinetteNames.includes(c.name));
  }, [gradingSchema]);

  // Calcul statistiques
  const stats = useMemo(() => {
    const total = gradingSchema.criteria.length;
    const validated = Object.values(criteriaScores).filter(s => s.validated).length;
    const withValue = Object.values(criteriaScores).filter(s => s.value !== '' && s.value !== null).length;

    return {
      total,
      validated,
      withValue,
      validationRate: total > 0 ? Math.round((validated / total) * 100) : 0,
    };
  }, [criteriaScores, gradingSchema.criteria]);

  const handleCriterionChange = (criterionName, field, value) => {
    setCriteriaScores(prev => ({
      ...prev,
      [criterionName]: {
        ...prev[criterionName],
        [field]: value,
      },
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const handleSave = () => {
    const gradeData = {
      studentId: student.id,
      activityId: activity.id || activity._id,
      activityName: activity.name,
      gradingSchema: {
        templateName: gradingSchema.templateName,
        sourceModule: gradingSchema.sourceModule,
      },
      criteriaScores,
      skillsScores,
      letterGrade: finalLetterGrade,
      comments,
      gradedAt: new Date().toISOString(),
      status: 'validated',
    };

    onSave(gradeData);
    onClose();
  };

  const isFormValid = finalLetterGrade !== '';

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-primary-50 to-violet-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-lg">
                {student.firstName[0]}{student.lastName[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  {student.firstName} {student.lastName}
                </h2>
                <p className="text-gray-600 flex items-center gap-2">
                  {activity.name}
                  {gradingSchema.gradingSystem?.hasMoulinette && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                      <Cpu size={12} />
                      Moulinette
                    </span>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 rounded-xl transition-colors"
            >
              <X size={24} className="text-gray-400" />
            </button>
          </div>

          {/* Stats rapides */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white/60 backdrop-blur rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-600">Critères</p>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-emerald-600">{stats.validated}</p>
              <p className="text-xs text-gray-600">Validés</p>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.validationRate}%</p>
              <p className="text-xs text-gray-600">Taux</p>
            </div>
            <div className="bg-white/60 backdrop-blur rounded-xl p-3 text-center">
              <p className="text-2xl font-bold text-primary-600">{gradingSchema.skills.length}</p>
              <p className="text-xs text-gray-600">Compétences</p>
            </div>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Critères moulinette (si applicable) */}
          {moulinetteCriteria.length > 0 && (
            <div className="bg-purple-50 border-2 border-purple-200 rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('moulinette')}
                className="w-full p-4 flex items-center justify-between hover:bg-purple-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Cpu size={20} className="text-purple-600" />
                  <div className="text-left">
                    <h3 className="font-bold text-purple-900">Moulinette (Notation automatique)</h3>
                    <p className="text-sm text-purple-700">{moulinetteCriteria.length} critères vérifiés automatiquement</p>
                  </div>
                </div>
                {expandedSections.moulinette ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>

              {expandedSections.moulinette && (
                <div className="p-4 space-y-2 bg-white/50">
                  {moulinetteCriteria.map((criterion, idx) => (
                    <CriterionInput
                      key={idx}
                      criterion={criterion}
                      score={criteriaScores[criterion.name]}
                      onChange={(field, value) => handleCriterionChange(criterion.name, field, value)}
                      isMoulinette={true}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Critères par catégorie */}
          <div>
            <button
              onClick={() => toggleSection('criteria')}
              className="w-full p-4 bg-gray-50 rounded-xl flex items-center justify-between hover:bg-gray-100 transition-colors mb-4"
            >
              <div className="flex items-center gap-3">
                <Target size={20} className="text-primary-600" />
                <h3 className="font-bold text-gray-900">Critères d'évaluation</h3>
              </div>
              {expandedSections.criteria ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {expandedSections.criteria && (
              <div className="space-y-4">
                {Object.entries(groupedCriteria).map(([category, criteria]) => {
                  // Exclure les critères déjà dans moulinette
                  const filteredCriteria = criteria.filter(c =>
                    !moulinetteCriteria.some(mc => mc.name === c.name)
                  );

                  if (filteredCriteria.length === 0) return null;

                  return (
                    <div key={category} className="border border-gray-200 rounded-xl overflow-hidden">
                      <div className="p-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
                        <CategoryBadge category={category} />
                        <span className="text-sm text-gray-600">({filteredCriteria.length} critères)</span>
                      </div>
                      <div className="p-4 space-y-2">
                        {filteredCriteria.map((criterion, idx) => (
                          <CriterionInput
                            key={idx}
                            criterion={criterion}
                            score={criteriaScores[criterion.name]}
                            onChange={(field, value) => handleCriterionChange(criterion.name, field, value)}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Compétences */}
          {gradingSchema.skills.length > 0 && (
            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('skills')}
                className="w-full p-4 flex items-center justify-between hover:bg-blue-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Award size={20} className="text-blue-600" />
                  <div className="text-left">
                    <h3 className="font-bold text-blue-900">Compétences acquises</h3>
                    <p className="text-sm text-blue-700">Calculées automatiquement d'après les critères</p>
                  </div>
                </div>
                {expandedSections.skills ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>

              {expandedSections.skills && (
                <div className="p-4 bg-white/50">
                  <div className="grid grid-cols-2 gap-3">
                    {gradingSchema.skills.map((skill, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-lg border border-blue-100">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">{skill.name}</span>
                          <span className="text-sm font-bold text-blue-600">
                            {skillsScores[skill.name] || 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Commentaires */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Commentaires et retours
            </label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              placeholder="Ajoutez vos observations et recommandations..."
            />
          </div>
        </div>

        {/* Footer avec note finale */}
        <div className="p-6 border-t border-gray-100 bg-gray-50 space-y-4">
          {/* Note finale */}
          <div className="bg-white rounded-xl p-4 border-2 border-primary-200">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Note finale Epitech *
            </label>
            <div className="flex gap-3">
              {['A', 'B', 'C', 'D', 'Échec'].map(grade => (
                <button
                  key={grade}
                  onClick={() => setFinalLetterGrade(grade)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                    finalLetterGrade === grade
                      ? 'bg-primary-600 text-white shadow-lg scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-gray-500 flex items-center gap-1">
              <Info size={12} />
              La note finale doit être déterminée selon le barème Epitech
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <button
              onClick={onClose}
              className="px-6 py-2.5 text-gray-600 hover:bg-gray-200 rounded-xl font-medium transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleSave}
              disabled={!isFormValid}
              className={`px-8 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 ${
                isFormValid
                  ? 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Check size={18} />
              Enregistrer la note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Input pour un critère individuel
 */
function CriterionInput({ criterion, score, onChange, isMoulinette = false }) {
  return (
    <div className={`p-3 rounded-lg border ${
      isMoulinette
        ? 'bg-purple-50 border-purple-200'
        : 'bg-gray-50 border-gray-200'
    }`}>
      <div className="flex items-start gap-3">
        {/* Checkbox de validation (si requiresValidation) */}
        {criterion.requiresValidation && (
          <div className="flex items-center pt-1">
            <input
              type="checkbox"
              checked={score.validated}
              onChange={(e) => onChange('validated', e.target.checked)}
              className="w-5 h-5 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
            />
          </div>
        )}

        {/* Nom du critère */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900">{criterion.name}</p>
          {isMoulinette && (
            <p className="text-xs text-purple-600 mt-0.5">Vérifié automatiquement par la moulinette</p>
          )}
        </div>

        {/* Input de valeur (si requiresValue) */}
        {criterion.requiresValue && (
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={score.value}
              onChange={(e) => onChange('value', e.target.value)}
              className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg text-center font-medium focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0.0"
            />
            <span className="text-sm text-gray-500">/1</span>
          </div>
        )}

        {/* Badge de catégorie */}
        <div className="flex-shrink-0">
          <CategoryBadge category={criterion.category} />
        </div>
      </div>
    </div>
  );
}

export default EpitechGradingModal;
