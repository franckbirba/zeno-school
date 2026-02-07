import React, { useState, useMemo } from 'react';
import {
  X, Check, Award, Target, Cpu,
  ChevronDown, ChevronUp, Info
} from 'lucide-react';
import { Button, Badge, Textarea, Checkbox } from '../../../../components/ui';

/**
 * Badge de note Epitech (A, B, C, D, Echec)
 */
function EpitechGradeBadge({ grade }) {
  const gradeColors = {
    'A': 'bg-emerald-500/10 text-emerald-600',
    'B': 'bg-primary-500/10 text-primary-600',
    'C': 'bg-amber-500/10 text-amber-600',
    'D': 'bg-orange-500/10 text-orange-600',
    'Echec': 'bg-red-500/10 text-red-600',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-bold ${gradeColors[grade] || 'bg-gray-500/10 text-gray-600'}`}>
      {grade}
    </span>
  );
}

/**
 * Badge de categorie de critere
 */
function CategoryBadge({ category }) {
  const categoryInfo = {
    'basic': { label: 'Basique', variant: 'info' },
    'intermediate': { label: 'Intermediaire', variant: 'purple' },
    'advanced': { label: 'Avance', variant: 'purple' },
    'bonus': { label: 'Bonus', variant: 'warning' },
    'defense': { label: 'Soutenance', variant: 'error' },
    'code_quality': { label: 'Qualite', variant: 'success' },
    'robustness': { label: 'Robustesse', variant: 'info' },
    'functional': { label: 'Fonctionnel', variant: 'success' },
  };

  const info = categoryInfo[category] || { label: category, variant: 'default' };

  return <Badge variant={info.variant} size="sm">{info.label}</Badge>;
}

/**
 * Modal de notation Epitech pour un etudiant
 */
export function EpitechGradingModal({ activity, student, gradingSchema, onClose, onSave, existingGrade }) {
  const [expandedSections, setExpandedSections] = useState({
    criteria: true,
    skills: true,
    moulinette: true,
  });

  // Etat des criteres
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

  // Etat des competences (auto-calculees mais affichables)
  const [skillsScores, setSkillsScores] = useState(() => {
    const initial = {};
    gradingSchema.skills.forEach(skill => {
      initial[skill.name] = existingGrade?.skillsScores?.[skill.name] || 0;
    });
    return initial;
  });

  const [finalLetterGrade, setFinalLetterGrade] = useState(existingGrade?.letterGrade || '');
  const [comments, setComments] = useState(existingGrade?.comments || '');

  // Grouper les criteres par categorie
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

  // Identifier les criteres moulinette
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
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-violet-500 flex items-center justify-center text-white font-bold text-base">
                {student.firstName[0]}{student.lastName[0]}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {student.firstName} {student.lastName}
                </h2>
                <p className="text-sm text-gray-500 flex items-center gap-2">
                  {activity.name}
                  {gradingSchema.gradingSystem?.hasMoulinette && (
                    <Badge variant="purple" size="sm">
                      <Cpu size={12} strokeWidth={1.75} className="mr-1" />
                      Moulinette
                    </Badge>
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <X size={20} strokeWidth={1.75} className="text-gray-500" />
            </button>
          </div>

          {/* Stats rapides */}
          <div className="grid grid-cols-4 gap-3">
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-gray-900">{stats.total}</p>
              <p className="text-xs text-gray-500">Criteres</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-emerald-600">{stats.validated}</p>
              <p className="text-xs text-gray-500">Valides</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-primary-600">{stats.validationRate}%</p>
              <p className="text-xs text-gray-500">Taux</p>
            </div>
            <div className="bg-white rounded-xl p-3 text-center">
              <p className="text-xl font-bold text-violet-600">{gradingSchema.skills.length}</p>
              <p className="text-xs text-gray-500">Competences</p>
            </div>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Criteres moulinette (si applicable) */}
          {moulinetteCriteria.length > 0 && (
            <div className="bg-violet-500/5 rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('moulinette')}
                className="w-full p-4 flex items-center justify-between hover:bg-violet-500/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Cpu size={18} strokeWidth={1.75} className="text-violet-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Moulinette (Notation automatique)</h3>
                    <p className="text-sm text-gray-500">{moulinetteCriteria.length} criteres verifies automatiquement</p>
                  </div>
                </div>
                {expandedSections.moulinette ? (
                  <ChevronUp size={18} strokeWidth={1.75} className="text-gray-500" />
                ) : (
                  <ChevronDown size={18} strokeWidth={1.75} className="text-gray-500" />
                )}
              </button>

              {expandedSections.moulinette && (
                <div className="p-4 pt-0 space-y-2">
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

          {/* Criteres par categorie */}
          <div>
            <button
              onClick={() => toggleSection('criteria')}
              className="w-full p-4 bg-gray-50 rounded-xl flex items-center justify-between hover:bg-gray-100 transition-colors mb-4"
            >
              <div className="flex items-center gap-3">
                <Target size={18} strokeWidth={1.75} className="text-primary-600" />
                <h3 className="font-semibold text-gray-900">Criteres d'evaluation</h3>
              </div>
              {expandedSections.criteria ? (
                <ChevronUp size={18} strokeWidth={1.75} className="text-gray-500" />
              ) : (
                <ChevronDown size={18} strokeWidth={1.75} className="text-gray-500" />
              )}
            </button>

            {expandedSections.criteria && (
              <div className="space-y-4">
                {Object.entries(groupedCriteria).map(([category, criteria]) => {
                  // Exclure les criteres deja dans moulinette
                  const filteredCriteria = criteria.filter(c =>
                    !moulinetteCriteria.some(mc => mc.name === c.name)
                  );

                  if (filteredCriteria.length === 0) return null;

                  return (
                    <div key={category} className="bg-gray-50 rounded-2xl overflow-hidden">
                      <div className="p-4 flex items-center gap-2">
                        <CategoryBadge category={category} />
                        <span className="text-sm text-gray-500">({filteredCriteria.length} criteres)</span>
                      </div>
                      <div className="px-4 pb-4 space-y-2">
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

          {/* Competences */}
          {gradingSchema.skills.length > 0 && (
            <div className="bg-primary-500/5 rounded-2xl overflow-hidden">
              <button
                onClick={() => toggleSection('skills')}
                className="w-full p-4 flex items-center justify-between hover:bg-primary-500/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Award size={18} strokeWidth={1.75} className="text-primary-600" />
                  <div className="text-left">
                    <h3 className="font-semibold text-gray-900">Competences acquises</h3>
                    <p className="text-sm text-gray-500">Calculees automatiquement d'apres les criteres</p>
                  </div>
                </div>
                {expandedSections.skills ? (
                  <ChevronUp size={18} strokeWidth={1.75} className="text-gray-500" />
                ) : (
                  <ChevronDown size={18} strokeWidth={1.75} className="text-gray-500" />
                )}
              </button>

              {expandedSections.skills && (
                <div className="p-4 pt-0">
                  <div className="grid grid-cols-2 gap-3">
                    {gradingSchema.skills.map((skill, idx) => (
                      <div key={idx} className="p-3 bg-white rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-gray-900">{skill.name}</span>
                          <span className="text-sm font-bold text-primary-600">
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
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Commentaires et retours
            </label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Ajoutez vos observations et recommandations..."
              className="resize-none"
            />
          </div>
        </div>

        {/* Footer avec note finale */}
        <div className="p-6 bg-gray-50 space-y-4">
          {/* Note finale */}
          <div className="bg-white rounded-2xl p-4">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Note finale Epitech *
            </label>
            <div className="flex gap-3">
              {['A', 'B', 'C', 'D', 'Echec'].map(grade => (
                <button
                  key={grade}
                  onClick={() => setFinalLetterGrade(grade)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                    finalLetterGrade === grade
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {grade}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-gray-500 flex items-center gap-1.5">
              <Info size={14} strokeWidth={1.75} />
              La note finale doit etre determinee selon le bareme Epitech
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onClose}
            >
              Annuler
            </Button>
            <Button
              variant="primary"
              icon={Check}
              onClick={handleSave}
              disabled={!isFormValid}
            >
              Enregistrer la note
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Input pour un critere individuel
 */
function CriterionInput({ criterion, score, onChange, isMoulinette = false }) {
  return (
    <div className={`p-3 rounded-xl ${
      isMoulinette
        ? 'bg-violet-500/5'
        : 'bg-white'
    }`}>
      <div className="flex items-start gap-3">
        {/* Checkbox de validation (si requiresValidation) */}
        {criterion.requiresValidation && (
          <div className="flex items-center pt-0.5">
            <Checkbox
              checked={score.validated}
              onChange={(e) => onChange('validated', e.target.checked)}
            />
          </div>
        )}

        {/* Nom du critere */}
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900">{criterion.name}</p>
          {isMoulinette && (
            <p className="text-xs text-gray-500 mt-0.5">Verifie automatiquement par la moulinette</p>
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
              className="w-20 px-3 py-1.5 bg-gray-50 rounded-xl border-0 text-center font-medium focus:ring-2 focus:ring-primary-500"
              placeholder="0.0"
            />
            <span className="text-sm text-gray-500">/1</span>
          </div>
        )}

        {/* Badge de categorie */}
        <div className="flex-shrink-0">
          <CategoryBadge category={criterion.category} />
        </div>
      </div>
    </div>
  );
}

export default EpitechGradingModal;
