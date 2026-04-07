import React, { useEffect, useRef, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useURLState } from '../../../hooks/useURLState';
import { useDatasetUIStore } from '../../../store/datasetUIStore';
import { useApiStore } from '../../../store/apiStore';
import { Dataset } from '../../../components/dataset/Dataset';
import {
  Page,
  Toast,
  useToast,
} from '../../../components/ui';
import { AlertBanner } from './components';

// ─── Main Grades Page ─────────────────────────────────────

export default function Grades() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toastProps } = useToast();
  const [activeView] = useURLState('view', 'modules');

  const grades = useApiStore(s => s.grades) || [];
  const modules = useApiStore(s => s.modules) || [];

  // Register with datasetUIStore so the Header renders views + actions
  const { register, unregister } = useDatasetUIStore();
  const registeredRef = useRef(false);

  useEffect(() => {
    registeredRef.current = true;
    register({
      config: {
        id: 'grades',
        label: 'Note',
        labelPlural: 'Notes',
        icon: 'BookOpen',
        search: { placeholder: 'Rechercher...' },
        views: [
          { id: 'modules', label: 'Par Module', default: true },
          { id: 'students', label: 'Par Étudiant' },
        ],
        actions: {
          header: [
            { id: 'import', label: 'Import Tesseract', icon: 'Upload', variant: 'secondary', navigateTo: '/grades/import' },
            { id: 'export', label: 'Exporter', icon: 'Download', variant: 'primary-solid' },
          ],
        },
      },
      filterConfigs: [],
      totalCount: 0,
      filteredCount: 0,
    });
    return () => {
      if (registeredRef.current) {
        unregister();
        registeredRef.current = false;
      }
    };
  }, []);

  // Compute alerts from grades data
  const alerts = useMemo(() => {
    const result = [];

    // Group grades by module
    const byModule = {};
    grades.forEach(g => {
      if (!g.moduleId) return;
      if (!byModule[g.moduleId]) byModule[g.moduleId] = [];
      byModule[g.moduleId].push(g);
    });

    // Check each module for issues
    Object.entries(byModule).forEach(([moduleId, moduleGrades]) => {
      const mod = modules.find(m => (m._id || m.id) === moduleId);
      const modName = mod?.name || mod?.code || moduleId;

      // Ghost students
      const ghostCount = moduleGrades.filter(g => g.ghost).length;
      if (ghostCount > 0) {
        result.push({
          type: 'ghost',
          message: `${modName} : ${ghostCount} étudiant${ghostCount > 1 ? 's' : ''} ghost détecté${ghostCount > 1 ? 's' : ''}`,
        });
      }

      // High Echec rate
      const tesseractGrades = moduleGrades.filter(g => g.letterGrade);
      if (tesseractGrades.length >= 3) {
        const echecCount = tesseractGrades.filter(g => g.letterGrade === 'Echec').length;
        const echecRate = Math.round((echecCount / tesseractGrades.length) * 100);
        if (echecRate >= 40) {
          result.push({
            type: 'failure',
            message: `${modName} : taux d'échec élevé (${echecRate}% — ${echecCount}/${tesseractGrades.length})`,
          });
        }
      }
    });

    return result;
  }, [grades, modules]);

  // Carry the promotion filter to sub-pages
  const promoParam = searchParams.get('promotion');
  const promoQuery = promoParam ? `?promotion=${promoParam}` : '';

  const handleModuleAction = (action, payload) => {
    if (action === 'openDetail') {
      const moduleCode = payload.code;
      if (moduleCode) {
        navigate(`/grades/modules/${moduleCode}${promoQuery}`);
      } else {
        // Fallback to id if no code
        const moduleId = payload._id || payload.id;
        navigate(`/grades/modules/${moduleId}${promoQuery}`);
      }
    }
    if (action === 'enter-grades') {
      const moduleId = payload._id || payload.id;
      navigate(`/grades/modules/${moduleId}/entry${promoQuery}`);
    }
  };

  const handleStudentAction = (action, payload) => {
    if (action === 'openDetail') {
      const studentId = payload._id || payload.id;
      navigate(`/grades/students/${studentId}`);
    }
  };

  return (
    <Page>
      {activeView === 'modules' && (
        <>
          <AlertBanner alerts={alerts} />
          <Dataset
            configId="gradeModules"
            embedded
            hideInlineControls
            onAction={handleModuleAction}
          />
        </>
      )}

      {activeView === 'students' && (
        <Dataset
          configId="gradeStudents"
          embedded
          hideInlineControls
          onAction={handleStudentAction}
        />
      )}

      <Toast {...toastProps} />
    </Page>
  );
}
