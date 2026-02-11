import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApiStore } from '../../../store/apiStore';
import {
  Page,
  PageHeader,
  LoadingState,
} from '../../../components/ui';
import PedagogicalRecord from '../analytics/PedagogicalRecord';

/**
 * StudentPedagogicalPage - Wrapper page for PedagogicalRecord
 * Accessible via /students/:studentId/pedagogical
 */
export default function StudentPedagogicalPage() {
  const { studentId } = useParams();
  const navigate = useNavigate();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (students.length === 0) fetchStudents();
  }, [fetchStudents, students.length]);

  useEffect(() => {
    if (students.length > 0 && studentId) {
      const found = students.find(s =>
        (s._id === studentId) || (s.id === studentId) || (String(s._id) === String(studentId))
      );
      setStudent(found);
      setLoading(false);
    }
  }, [students, studentId]);

  if (loading || !student) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title="Carnet Pedagogique"
        subtitle={`${student.firstName} ${student.lastName} - ${student.matricule}`}
        backAction={() => navigate(`/students/${studentId}`)}
      />

      <PedagogicalRecord
        studentId={student._id || student.id}
        studentName={`${student.firstName} ${student.lastName}`}
      />
    </Page>
  );
}
