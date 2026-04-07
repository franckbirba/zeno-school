import React, { useState, useMemo } from 'react';
import {
  Check, Award, Target, Cpu,
  ChevronDown, ChevronUp, Info
} from 'lucide-react';
import {
  Page, PageHeader, Card, CardContent, Stack, Flex, Inline, StatsGrid, StatCard,
  Button, Badge, Textarea, Checkbox, Input, Label, Title, Strong, Muted,
} from '../../../../components/ui';

/**
 * Badge de note Epitech (A, B, C, D, Echec)
 */
function EpitechGradeBadge({ grade }) {
  const gradeColors = {
    'A': 'bg-[var(--dash-emerald-bg)]/10 text-[var(--dash-emerald)]',
    'B': 'bg-primary-500/10 text-primary-600',
    'C': 'bg-[var(--dash-amber-bg)]/10 text-[var(--dash-amber)]',
    'D': 'bg-[var(--dash-orange-bg)]/10 text-[var(--dash-orange)]',
    'Echec': 'bg-[var(--dash-rose-bg)]/10 text-[var(--dash-rose)]',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-bold ${gradeColors[grade] || 'bg-[var(--bg-surface)]/10 text-[var(--text-secondary)]'}`}>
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
 * EpitechGradingView - Full-page grading view for an Epitech student
 * Replaces the former modal. Rendered inline when a student is selected via URL param.
 */
export function EpitechGradingView({ activity, student, gradingSchema, onBack, onSave, existingGrade }) {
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
    onBack();
  };

  const isFormValid = finalLetterGrade !== '';

  return (
    <Page>
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={
          <Inline gap={2}>
            <Muted>{activity.name}</Muted>
            {gradingSchema.gradingSystem?.hasMoulinette && (
              <Badge variant="purple" size="sm">
                <Cpu size={16} strokeWidth={1.75} className="mr-1" />
                Moulinette
              </Badge>
            )}
          </Inline>
        }
        backAction={onBack}
        actions={
          <Flex gap={2}>
            <Button
              variant="ghost"
              onClick={onBack}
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
          </Flex>
        }
      />

      {/* Stats rapides */}
      <StatsGrid columns={4}>
        <StatCard icon={Target} label="Critères" value={stats.total} color="gray" />
        <StatCard icon={Check} label="Validés" value={stats.validated} color="green" />
        <StatCard icon={Target} label="Taux" value={`${stats.validationRate}%`} color="primary" />
        <StatCard icon={Award} label="Compétences" value={gradingSchema.skills.length} color="purple" />
      </StatsGrid>

      <Stack gap={6}>
        {/* Criteres moulinette (si applicable) */}
        {moulinetteCriteria.length > 0 && (
          <Card>
            <div className="bg-[var(--dash-violet-bg)]/5 rounded-2xl overflow-hidden">
              <Button
                variant="ghost"
                onClick={() => toggleSection('moulinette')}
                className="w-full p-4 flex items-center justify-between hover:bg-[var(--dash-violet-bg)]/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Cpu size={18} strokeWidth={1.75} className="text-[var(--dash-violet)]" />
                  <div className="text-left">
                    <Title>Moulinette (Notation automatique)</Title>
                    <Muted className="text-sm">{moulinetteCriteria.length} criteres verifies automatiquement</Muted>
                  </div>
                </div>
                {expandedSections.moulinette ? (
                  <ChevronUp size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
                ) : (
                  <ChevronDown size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
                )}
              </Button>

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
          </Card>
        )}

        {/* Criteres par categorie */}
        <Card>
          <CardContent>
            <Button
              variant="ghost"
              onClick={() => toggleSection('criteria')}
              className="w-full p-4 bg-[var(--bg-surface)] rounded-xl flex items-center justify-between hover:bg-[var(--bg-elevated)] transition-colors mb-4"
            >
              <div className="flex items-center gap-3">
                <Target size={18} strokeWidth={1.75} className="text-primary-600" />
                <Title>Critères d'évaluation</Title>
              </div>
              {expandedSections.criteria ? (
                <ChevronUp size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
              ) : (
                <ChevronDown size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
              )}
            </Button>

            {expandedSections.criteria && (
              <div className="space-y-4">
                {Object.entries(groupedCriteria).map(([category, criteria]) => {
                  // Exclure les criteres deja dans moulinette
                  const filteredCriteria = criteria.filter(c =>
                    !moulinetteCriteria.some(mc => mc.name === c.name)
                  );

                  if (filteredCriteria.length === 0) return null;

                  return (
                    <div key={category} className="bg-[var(--bg-surface)] rounded-2xl overflow-hidden">
                      <div className="p-4 flex items-center gap-2">
                        <CategoryBadge category={category} />
                        <Muted className="text-sm">({filteredCriteria.length} criteres)</Muted>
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
          </CardContent>
        </Card>

        {/* Competences */}
        {gradingSchema.skills.length > 0 && (
          <Card>
            <div className="bg-primary-500/5 rounded-2xl overflow-hidden">
              <Button
                variant="ghost"
                onClick={() => toggleSection('skills')}
                className="w-full p-4 flex items-center justify-between hover:bg-primary-500/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Award size={18} strokeWidth={1.75} className="text-primary-600" />
                  <div className="text-left">
                    <Title>Competences acquises</Title>
                    <Muted className="text-sm">Calculees automatiquement d'apres les criteres</Muted>
                  </div>
                </div>
                {expandedSections.skills ? (
                  <ChevronUp size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
                ) : (
                  <ChevronDown size={18} strokeWidth={1.75} className="text-[var(--text-tertiary)]" />
                )}
              </Button>

              {expandedSections.skills && (
                <div className="p-4 pt-0">
                  <div className="grid grid-cols-2 gap-3">
                    {gradingSchema.skills.map((skill, idx) => (
                      <div key={idx} className="p-3 bg-[var(--bg-card)] rounded-xl">
                        <div className="flex items-center justify-between">
                          <Strong className="text-[var(--text-primary)]">{skill.name}</Strong>
                          <Strong className="text-sm text-primary-600">
                            {skillsScores[skill.name] || 0}
                          </Strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Commentaires */}
        <Card>
          <CardContent>
            <Label>
              Commentaires et retours
            </Label>
            <Textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={4}
              placeholder="Ajoutez vos observations et recommandations..."
              className="resize-none"
            />
          </CardContent>
        </Card>

        {/* Note finale */}
        <Card>
          <CardContent>
            <Label required>
              Note finale Epitech
            </Label>
            <div className="flex gap-3">
              {['A', 'B', 'C', 'D', 'Echec'].map(grade => (
                <Button
                  key={grade}
                  variant="ghost"
                  onClick={() => setFinalLetterGrade(grade)}
                  className={`flex-1 py-3 rounded-xl font-bold transition-all ${
                    finalLetterGrade === grade
                      ? 'bg-primary-500 text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  {grade}
                </Button>
              ))}
            </div>
            <Muted className="mt-3 text-xs flex items-center gap-1.5">
              <Info size={18} strokeWidth={1.75} />
              La note finale doit etre determinee selon le bareme Epitech
            </Muted>
          </CardContent>
        </Card>

        {/* Actions footer */}
        <Flex justify="between" className="pt-2 pb-4">
          <Button
            variant="ghost"
            onClick={onBack}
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
        </Flex>
      </Stack>
    </Page>
  );
}

/**
 * Input pour un critere individuel
 */
function CriterionInput({ criterion, score, onChange, isMoulinette = false }) {
  return (
    <div className={`p-3 rounded-xl ${
      isMoulinette
        ? 'bg-[var(--dash-violet-bg)]/5'
        : 'bg-[var(--bg-card)]'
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
          <Strong className="text-[var(--text-primary)]">{criterion.name}</Strong>
          {isMoulinette && (
            <Muted className="text-xs mt-0.5">Verifie automatiquement par la moulinette</Muted>
          )}
        </div>

        {/* Input de valeur (si requiresValue) */}
        {criterion.requiresValue && (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min="0"
              max="1"
              step="0.1"
              value={score.value}
              onChange={(e) => onChange('value', e.target.value)}
              className="w-20 text-center font-medium"
              placeholder="0.0"
            />
            <Muted className="text-sm">/1</Muted>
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

/**
 * @deprecated Use EpitechGradingView instead — modal pattern removed per design guidelines
 */
export const EpitechGradingModal = EpitechGradingView;

export default EpitechGradingView;
