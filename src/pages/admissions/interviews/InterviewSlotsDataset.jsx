import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { Calendar, Clock, User, MapPin, Plus, Trash2, CheckCircle, XCircle, Video } from 'lucide-react';
import { InterviewSlotModal } from './components';
import { getApiUrl } from '../../../config/api.js';
import { useURLFilter } from '../../../hooks/useURLState';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataTable,
  Stack,
  Inline,
  Button,
  IconButton,
  Badge,
  LoadingSpinner,
  Center,
  Text,
  Caption,
  Small,
  Toast,
  useToast,
  ConfirmDialog,
  useConfirmDialog,
} from '../../../components/ui';

const API_BASE = getApiUrl();

// ============================================
// Main InterviewSlotsDataset Component
// ============================================
export default function InterviewSlotsDataset() {
  const navigate = useNavigate();
  const { token } = useAuthStore();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useURLFilter('status', '');
  const [filterType, setFilterType] = useURLFilter('type', '');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showSlotModal, setShowSlotModal] = useState(false);
  const { showToast, toastProps } = useToast();
  const { dialogProps, confirm: showConfirm } = useConfirmDialog();

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE}/interview-slots`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setSlots(data.slots);
      }
    } catch (error) {
      console.error('Error fetching slots:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSlot = (slotId, slot) => {
    if (slot.status === 'booked') {
      showToast('Impossible de supprimer un creneau reserve.', 'error');
      return;
    }

    showConfirm({
      title: 'Supprimer le creneau',
      message: 'Voulez-vous vraiment supprimer ce creneau ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          const response = await fetch(`${API_BASE}/interview-slots/${slotId}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` },
          });
          const data = await response.json();
          if (data.success) {
            showToast('Creneau supprime', 'success');
            fetchSlots();
          } else {
            showToast(`Erreur: ${data.error}`, 'error');
          }
        } catch (error) {
          console.error('Error deleting slot:', error);
        }
      }
    });
  };

  const handleCancelBooking = (slotId) => {
    showConfirm({
      title: 'Annuler la reservation',
      message: 'Voulez-vous vraiment annuler cette reservation ?',
      variant: 'danger',
      onConfirm: async () => {
        try {
          const response = await fetch(`${API_BASE}/interview-slots/${slotId}/cancel`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({}),
          });
          const data = await response.json();
          if (data.success) {
            showToast('Reservation annulee', 'success');
            fetchSlots();
          } else {
            showToast(`Erreur: ${data.error}`, 'error');
          }
        } catch (error) {
          console.error('Error canceling booking:', error);
        }
      }
    });
  };

  const filteredSlots = useMemo(() => {
    return slots.filter(slot => {
      if (filterStatus && slot.status !== filterStatus) return false;
      if (filterType && slot.type !== filterType) return false;
      return true;
    });
  }, [slots, filterStatus, filterType]);

  const stats = useMemo(() => ({
    total: slots.length,
    available: slots.filter(s => s.status === 'available').length,
    booked: slots.filter(s => s.status === 'booked').length,
    completed: slots.filter(s => s.status === 'completed').length,
  }), [slots]);

  const statusOptions = [
    { value: 'available', label: 'Disponibles' },
    { value: 'booked', label: 'Reserves' },
    { value: 'completed', label: 'Completes' },
  ];

  const typeOptions = [
    { value: 'motivation', label: 'Motivation' },
    { value: 'technical', label: 'Technique' },
    { value: 'project_defense', label: 'Soutenance' },
  ];

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (value, row) => (
        <Inline gap={2}>
          <Calendar size={14} strokeWidth={1.5} className="text-gray-400" />
          <Text variant="body">
            {new Date(row.date).toLocaleDateString('fr-FR', {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            })}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'time',
      label: 'Horaire',
      render: (value, row) => (
        <Inline gap={2}>
          <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
          <Text variant="body">
            {row.startTime} - {row.endTime}
          </Text>
        </Inline>
      ),
    },
    {
      key: 'title',
      label: 'Session',
      render: (value, row) => (
        <Stack gap={1}>
          <Text variant="body">{row.title || 'N/A'}</Text>
          {row.interviewers && row.interviewers.length > 0 && (
            <Small muted>
              {row.interviewers.length} intervenant(s)
            </Small>
          )}
        </Stack>
      ),
    },
    {
      key: 'location',
      label: 'Lieu',
      render: (value, row) => (
        <Inline gap={2}>
          {row.meetingLink ? (
            <>
              <Video size={14} strokeWidth={1.5} className="text-primary-500" />
              <Text variant="body" color="primary">Visio</Text>
            </>
          ) : (
            <>
              <MapPin size={14} strokeWidth={1.5} className="text-gray-400" />
              <Text variant="body">{row.location}</Text>
            </>
          )}
        </Inline>
      ),
    },
    {
      key: 'candidate',
      label: 'Candidat',
      render: (value, row) => (
        row.candidateName ? (
          <Stack gap={0}>
            <Text variant="value">{row.candidateName}</Text>
            <Text variant="body" color="secondary">{row.candidateEmail}</Text>
          </Stack>
        ) : (
          <Caption>-</Caption>
        )
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (value, row) => {
        const statusConfig = {
          available: { label: 'Disponible', variant: 'success' },
          booked: { label: 'Reserve', variant: 'purple' },
          completed: { label: 'Complete', variant: 'default' },
        };
        const config = statusConfig[row.status] || statusConfig.available;
        return <Badge variant={config.variant} dot>{config.label}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (value, row) => (
        <Inline gap={1}>
          {row.status === 'booked' && (
            <IconButton
              icon={XCircle}
              variant="danger-ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleCancelBooking(row._id);
              }}
              title="Annuler la reservation"
            />
          )}
          {row.status === 'available' && (
            <IconButton
              icon={Trash2}
              variant="danger-ghost"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteSlot(row._id, row);
              }}
              title="Supprimer"
            />
          )}
        </Inline>
      ),
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Gestion des creneaux d'entretien"
        subtitle="Creez et gerez les creneaux disponibles pour les entretiens de motivation"
        actions={
          <Button icon={Plus} onClick={() => navigate('/interview-slots/new')}>
            Creer des creneaux
          </Button>
        }
      />

      <StatsGrid columns={4}>
        <StatCard
          icon={Calendar}
          label="Total creneaux"
          value={stats.total}
          color="primary"
        />
        <StatCard
          icon={CheckCircle}
          label="Disponibles"
          value={stats.available}
          color="green"
        />
        <StatCard
          icon={User}
          label="Reserves"
          value={stats.booked}
          color="purple"
        />
        <StatCard
          icon={CheckCircle}
          label="Completes"
          value={stats.completed}
          color="gray"
        />
      </StatsGrid>

      <FilterBar>
        <FilterSelect
          value={filterStatus}
          onChange={setFilterStatus}
          options={statusOptions}
          placeholder="Tous les statuts"
        />
        <FilterSelect
          value={filterType}
          onChange={setFilterType}
          options={typeOptions}
          placeholder="Tous les types"
        />
      </FilterBar>

      {loading ? (
        <Center className="py-12">
          <LoadingSpinner size="md" />
        </Center>
      ) : (
        <DataTable
          columns={columns}
          data={filteredSlots}
          onRowClick={(row) => {
            setSelectedSlot(row);
            setShowSlotModal(true);
          }}
          emptyMessage="Aucun creneau trouve"
          emptyIcon={Calendar}
          pageSize={20}
        />
      )}

      {showSlotModal && selectedSlot && (
        <InterviewSlotModal
          slot={selectedSlot}
          onClose={() => {
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          onUpdate={() => {
            fetchSlots();
            setShowSlotModal(false);
            setSelectedSlot(null);
          }}
          token={token}
        />
      )}

      <Toast {...toastProps} />
      <ConfirmDialog {...dialogProps} />
    </Page>
  );
}
