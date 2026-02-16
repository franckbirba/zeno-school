import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Timer, CheckCircle, Calendar, FileText, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../../../../store/authStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Button,
  IconButton,
  LoadingState,
  Muted,
  Text,
  ProgressBar,
  Title,
  Page,
  Divider,
} from '../../../../components/ui';
import { Input, Textarea, Label } from '../../../../components/ui';

export default function PedagogicalTIGActivityForm() {
  const { id, tigId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { students, fetchStudents } = useApiStore();
  const [student, setStudent] = useState(null);
  const [tig, setTig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    hoursWorked: 1,
    description: '',
  });

  useEffect(() => {
    if (students.length === 0) fetchStudents();
    fetchTIG();
  }, [fetchStudents, students.length, id, tigId]);

  useEffect(() => {
    if (students.length > 0 && id) {
      const found = students.find(s =>
        (s._id === id) || (s.id === id) || (String(s._id) === String(id))
      );
      setStudent(found);
    }
  }, [students, id]);

  const fetchTIG = async () => {
    try {
      const data = await apiService.getPedagogicalRecord(id);
      const tigRecord = data.record?.tig?.find(t => t._id === tigId);
      setTig(tigRecord);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching TIG:', error);
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.addTIGActivity(id, tigId, {
        ...formData,
        hoursWorked: parseFloat(formData.hoursWorked),
        supervisor: user?.name || user?.email,
        supervisorId: user?.id,
      });
      navigate(`/students/${id}/pedagogical`);
    } catch (error) {
      console.error('Error adding activity:', error);
      setSubmitting(false);
    }
  };

  const handleBack = () => {
    navigate(`/students/${id}/pedagogical`);
  };

  if (loading || !student) {
    return (
      <Page>
        <LoadingState message="Chargement..." />
      </Page>
    );
  }

  const remainingHours = (tig?.hoursRequired || 0) - (tig?.hoursCompleted || 0);
  const progress = tig?.hoursRequired ? Math.round((tig?.hoursCompleted / tig?.hoursRequired) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <Flex gap={4} align="center" className="mb-6">
        <IconButton
          icon={ArrowLeft}
          variant="ghost"
          onClick={handleBack}
        />
        <Stack gap={1}>
          <Flex gap={2} align="center">
            <Timer size={18} className="text-[var(--text-secondary)]" />
            <Title className="text-lg">Enregistrer une activite TIG</Title>
          </Flex>
          <Muted className="text-sm">{student.firstName} {student.lastName}</Muted>
        </Stack>
      </Flex>

      {/* TIG Info Card */}
      {tig && (
        <Card className="mb-4">
          <CardContent>
            <Stack gap={3}>
              <Flex justify="between" align="start">
                <Stack gap={1}>
                  <Muted className="text-xs uppercase tracking-wide">TIG en cours</Muted>
                  <Text className="text-sm">{tig.reason}</Text>
                </Stack>
                <Muted className="text-xs font-mono">
                  Restant: {remainingHours}h
                </Muted>
              </Flex>
              <Stack gap={1}>
                <Flex justify="between">
                  <Muted className="text-xs">Progression</Muted>
                  <Muted className="text-xs font-mono">
                    {tig.hoursCompleted || 0}h / {tig.hoursRequired}h ({progress}%)
                  </Muted>
                </Flex>
                <ProgressBar
                  value={tig.hoursCompleted || 0}
                  max={tig.hoursRequired || 1}
                  color={progress >= 100 ? 'success' : progress > 50 ? 'primary' : 'warning'}
                />
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Form Card */}
      <Card className="overflow-hidden">
        <form onSubmit={handleSubmit}>
          <CardContent className="p-0">
            {/* Date & Hours Section */}
            <div className="p-5">
              <Flex gap={2} align="center" className="mb-4">
                <Calendar size={14} className="text-[var(--text-secondary)]" />
                <Muted className="text-sm uppercase tracking-wide">
                  Date & Heures
                </Muted>
              </Flex>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label required>Date</Label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label required>Heures effectuees</Label>
                  <Input
                    type="number"
                    min="0.5"
                    max={remainingHours}
                    step="0.5"
                    value={formData.hoursWorked}
                    onChange={(e) => setFormData({ ...formData, hoursWorked: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            <Divider />

            {/* Description Section */}
            <div className="p-5">
              <Flex gap={2} align="center" className="mb-4">
                <FileText size={14} className="text-[var(--text-secondary)]" />
                <Muted className="text-sm uppercase tracking-wide">
                  Description
                </Muted>
              </Flex>
              <div>
                <Label required>Description de l'activite</Label>
                <Textarea
                  value={formData.description}
                  onChange={(value) => setFormData({ ...formData, description: value })}
                  rows={4}
                  placeholder="Taches effectuees..."
                  required
                />
              </div>
            </div>
          </CardContent>

          {/* Footer */}
          <div className="px-5 py-4 bg-[var(--bg-secondary)] border-t border-[var(--border-primary)]">
            <Flex justify="end" gap={3}>
              <Button
                type="button"
                variant="secondary"
                onClick={handleBack}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                variant="success"
                icon={CheckCircle}
                disabled={submitting || !formData.description}
              >
                {submitting ? 'Enregistrement...' : 'Enregistrer l\'activite'}
              </Button>
            </Flex>
          </div>
        </form>
      </Card>
    </div>
  );
}
