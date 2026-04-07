/**
 * Partner Portal - Profile Page
 *
 * Displays partner profile info and allows editing contact details
 * via PUT /api/partner-portal/profile
 */

import React, { useState, useEffect } from 'react';
import { Save, Edit2, X } from 'lucide-react';
import apiService from '../../../services/apiService';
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
  Badge,
  Text,
  Muted,
  Button,
  FormField,
  Input,
  ChipInput,
  LoadingSpinner,
  Toast,
  useToast,
  TextLink,
} from '../../../components/ui';

const STATUS_VARIANTS = {
  active: { label: 'Actif', variant: 'success' },
  pending: { label: 'En attente', variant: 'warning' },
  inactive: { label: 'Inactif', variant: 'default' },
  suspended: { label: 'Suspendu', variant: 'danger' },
};

const TYPE_LABELS = {
  enterprise: 'Entreprise',
  academic: 'Academique',
  institutional: 'Institutionnel',
  ngo: 'ONG',
  other: 'Autre',
};

export default function PartnerProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({});
  const { toastProps, showToast } = useToast();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const data = await apiService.get('/partner-portal/profile');
      setProfile(data);
      setFormData({
        contactFirstName: data.contactFirstName || '',
        contactLastName: data.contactLastName || '',
        contactPhone: data.contactPhone || '',
        contactRole: data.contactRole || '',
        website: data.website || '',
        industry: data.industry || '',
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await apiService.put('/partner-portal/profile', formData);
      setProfile(prev => ({ ...prev, ...updated }));
      setEditing(false);
      showToast('Profil mis a jour avec succes', 'success');
    } catch (error) {
      console.error('Error updating profile:', error);
      showToast('Erreur lors de la mise a jour du profil', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      contactFirstName: profile?.contactFirstName || '',
      contactLastName: profile?.contactLastName || '',
      contactPhone: profile?.contactPhone || '',
      contactRole: profile?.contactRole || '',
      website: profile?.website || '',
      industry: profile?.industry || '',
    });
    setEditing(false);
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

  const statusConfig = STATUS_VARIANTS[profile?.status] || STATUS_VARIANTS.pending;

  return (
    <Page>
      <PageHeader
        title="Mon profil"
        subtitle="Informations de votre compte partenaire"
      />

      {/* Company Info (read-only) */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Informations entreprise</CardTitle>
            <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
          </Flex>
        </CardHeader>
        <CardContent>
          <Grid cols={2}>
            <Stack gap={0}>
              <Muted>Nom de l'entreprise</Muted>
              <Text variant="value">{profile?.companyName || '-'}</Text>
            </Stack>
            <Stack gap={0}>
              <Muted>Type de partenariat</Muted>
              <Text variant="value">
                {TYPE_LABELS[profile?.partnershipType] || profile?.partnershipType || '-'}
              </Text>
            </Stack>
            {profile?.industry && (
              <Stack gap={0}>
                <Muted>Secteur d'activite</Muted>
                <Text variant="value">{profile.industry}</Text>
              </Stack>
            )}
            {profile?.website && (
              <Stack gap={0}>
                <Muted>Site web</Muted>
                <TextLink
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {profile.website}
                </TextLink>
              </Stack>
            )}
            {(profile?.contactEmail || profile?.email) && (
              <Stack gap={0}>
                <Muted>Email</Muted>
                <Text variant="value">{profile.contactEmail || profile.email}</Text>
              </Stack>
            )}
            {profile?.address && (
              <Stack gap={0} className="sm:col-span-2">
                <Muted>Adresse</Muted>
                <Text variant="value">{profile.address}</Text>
              </Stack>
            )}
          </Grid>
        </CardContent>
      </Card>

      {/* Contact Info (editable) */}
      <Card>
        <CardHeader>
          <Flex justify="between" align="center">
            <CardTitle>Informations de contact</CardTitle>
            {!editing ? (
              <Button
                variant="secondary"
                size="sm"
                icon={Edit2}
                onClick={() => setEditing(true)}
              >
                Modifier
              </Button>
            ) : (
              <Flex gap={2}>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={X}
                  onClick={handleCancel}
                >
                  Annuler
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  icon={Save}
                  loading={saving}
                  onClick={handleSave}
                >
                  Enregistrer
                </Button>
              </Flex>
            )}
          </Flex>
        </CardHeader>
        <CardContent>
          {editing ? (
            <Stack gap={3}>
              <Grid cols={2}>
                <FormField label="Prenom du contact">
                  <Input
                    value={formData.contactFirstName}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactFirstName: e.target.value }))}
                    placeholder="Prenom"
                  />
                </FormField>
                <FormField label="Nom du contact">
                  <Input
                    value={formData.contactLastName}
                    onChange={(e) => setFormData(prev => ({ ...prev, contactLastName: e.target.value }))}
                    placeholder="Nom de famille"
                  />
                </FormField>
              </Grid>
              <FormField label="Telephone">
                <Input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                  placeholder="+225 XX XX XX XX"
                />
              </FormField>
              <FormField label="Fonction">
                <ChipInput
                  dataType="jobTitle"
                  singleValue
                  value={formData.contactRole ? [formData.contactRole] : []}
                  onChange={(v) => setFormData(prev => ({ ...prev, contactRole: v[0] || '' }))}
                  placeholder="Ex: Directeur RH"
                />
              </FormField>
              <Grid cols={2}>
                <FormField label="Site web">
                  <Input
                    value={formData.website}
                    onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://..."
                  />
                </FormField>
                <FormField label="Secteur d'activite">
                  <ChipInput
                    dataType="sector"
                    singleValue
                    value={formData.industry ? [formData.industry] : []}
                    onChange={(v) => setFormData(prev => ({ ...prev, industry: v[0] || '' }))}
                    placeholder="Secteur..."
                  />
                </FormField>
              </Grid>
            </Stack>
          ) : (
            <Grid cols={2}>
              <Stack gap={0}>
                <Muted>Nom du contact</Muted>
                <Text variant="value">
                  {[profile?.contactFirstName, profile?.contactLastName].filter(Boolean).join(' ') || '-'}
                </Text>
              </Stack>
              <Stack gap={0}>
                <Muted>Telephone</Muted>
                <Text variant="value">{profile?.contactPhone || '-'}</Text>
              </Stack>
              <Stack gap={0}>
                <Muted>Fonction</Muted>
                <Text variant="value">{profile?.contactRole || '-'}</Text>
              </Stack>
            </Grid>
          )}
        </CardContent>
      </Card>

      {toastProps && <Toast {...toastProps} />}
    </Page>
  );
}
