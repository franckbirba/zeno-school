/**
 * EventCheckin — Staff-side check-in page for event attendance.
 *
 * Two modes always available:
 * 1. QR Scanner — camera-based QR code scanning (physical events)
 * 2. Manual Check — toggle attendance via name/email list (always available)
 *
 * Route: /events/:id/checkin
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  QrCode, Users, CheckCircle, ArrowLeft, RefreshCw,
} from 'lucide-react';
import apiService from '../../services/apiService';
import {
  Page,
  PageHeader,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Stack,
  Flex,
  Grid,
  Text,
  Muted,
  Badge,
  Button,
  SearchInput,
  ProgressBar,
  LoadingSpinner,
  Toast,
  useToast,
  QRScanner,
} from '../../components/ui';

export default function EventCheckin() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast, showToast } = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lastScan, setLastScan] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const fetchStatus = useCallback(async () => {
    try {
      const result = await apiService.get(`/events/${id}/checkin/status`);
      setData(result);
    } catch (error) {
      showToast('Erreur lors du chargement', 'error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchStatus(); }, [fetchStatus]);

  const handleQRScan = async (qrCode) => {
    try {
      const result = await apiService.post(`/events/${id}/checkin/qr`, { qrCode });
      setLastScan(result);
      if (result.alreadyCheckedIn) {
        showToast(`${result.firstName} ${result.lastName} — deja enregistre`, 'warning');
      } else {
        showToast(`${result.firstName} ${result.lastName} — present !`, 'success');
      }
      fetchStatus(); // Refresh list
    } catch (error) {
      const msg = error.response?.data?.error || 'QR code non reconnu';
      setLastScan({ error: msg });
      showToast(msg, 'error');
    }
  };

  const handleManualToggle = async (reg) => {
    setTogglingId(reg._id);
    try {
      await apiService.post(`/events/${id}/checkin/manual`, {
        registrationId: reg._id,
        attended: !reg.attended,
      });
      fetchStatus();
      showToast(
        !reg.attended
          ? `${reg.firstName} ${reg.lastName} — present`
          : `${reg.firstName} ${reg.lastName} — marque absent`,
        !reg.attended ? 'success' : 'info'
      );
    } catch (error) {
      showToast('Erreur', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <Page fillHeight>
        <Flex justify="center" align="center" className="h-full">
          <LoadingSpinner size="lg" />
        </Flex>
      </Page>
    );
  }

  if (!data) return null;

  const { event, registrations, total, checkedIn } = data;

  const filtered = search
    ? registrations.filter(r =>
        `${r.firstName} ${r.lastName} ${r.email}`.toLowerCase().includes(search.toLowerCase())
      )
    : registrations;

  return (
    <Page>
      <PageHeader
        title={`Check-in — ${event?.name || ''}`}
        subtitle={`${checkedIn}/${total} presents`}
        actions={
          <Flex gap={2}>
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={fetchStatus}>Actualiser</Button>
            <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={() => navigate(-1)}>Retour</Button>
          </Flex>
        }
      />

      {/* Progress bar */}
      <Card>
        <CardContent>
          <Flex justify="between" align="center" className="mb-2">
            <Text variant="value">{checkedIn} / {total}</Text>
            <Badge variant={checkedIn === total ? 'success' : 'info'}>
              {total > 0 ? Math.round((checkedIn / total) * 100) : 0}%
            </Badge>
          </Flex>
          <ProgressBar value={checkedIn} max={total} className="h-3" />
        </CardContent>
      </Card>

      <Grid cols={2}>
        {/* QR Scanner */}
        <Card>
          <CardHeader>
            <Flex align="center" gap={2}>
              <QrCode size={18} className="text-primary-600" />
              <CardTitle>Scanner QR</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            <QRScanner
              onScan={handleQRScan}
              onError={(err) => console.error('Scanner error:', err)}
            />

            {lastScan && (
              <div className={`mt-3 p-3 rounded-lg text-sm ${
                lastScan.error
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : lastScan.alreadyCheckedIn
                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                    : 'bg-green-50 text-green-700 border border-green-200'
              }`}>
                {lastScan.error
                  ? lastScan.error
                  : `${lastScan.firstName} ${lastScan.lastName}${lastScan.alreadyCheckedIn ? ' (deja enregistre)' : ' — check-in OK !'}`
                }
              </div>
            )}
          </CardContent>
        </Card>

        {/* Manual Check-in List */}
        <Card>
          <CardHeader>
            <Flex align="center" gap={2}>
              <Users size={18} className="text-primary-600" />
              <CardTitle>Check-in manuel</CardTitle>
            </Flex>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="mb-3">
              <SearchInput
                placeholder="Rechercher par nom ou email..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            {/* Registration list */}
            <div className="space-y-1 max-h-[400px] overflow-y-auto">
              {filtered.length === 0 ? (
                <Muted className="text-center py-4">Aucun resultat</Muted>
              ) : (
                filtered.map(reg => (
                  <div
                    key={reg._id}
                    className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                      reg.attended ? 'bg-green-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => !togglingId && handleManualToggle(reg)}
                  >
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                      reg.attended ? 'bg-green-500 text-white' : 'border-2 border-gray-300'
                    }`}>
                      {reg.attended && <CheckCircle size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <Text className="text-sm font-medium truncate">
                        {reg.firstName} {reg.lastName}
                      </Text>
                      <Muted className="text-xs truncate">{reg.email}</Muted>
                    </div>
                    <Flex gap={1} className="shrink-0">
                      {reg.contactType && (
                        <Badge variant="default" className="text-xs">{reg.contactType}</Badge>
                      )}
                      {reg.attended && reg.checkinMethod && (
                        <Badge variant={reg.checkinMethod === 'qr_scan' ? 'primary' : 'default'} className="text-xs">
                          {reg.checkinMethod === 'qr_scan' ? 'QR' : 'Manuel'}
                        </Badge>
                      )}
                    </Flex>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </Grid>

      {toast && <Toast {...toast} />}
    </Page>
  );
}
