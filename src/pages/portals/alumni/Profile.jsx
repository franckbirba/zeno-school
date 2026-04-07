/**
 * Alumni Portal - Profile Page
 */

import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import apiService from '../../../services/apiService';
import {
  Page, PageHeader, Card, CardHeader, CardTitle, CardContent,
  Stack, Flex, Grid, FormField, Input, Textarea, Toggle,
  ChipInput, SkillsChipInput, Button, LoadingSpinner,
  Toast, useToast, Muted, Text,
} from '../../../components/ui';

export default function AlumniProfile() {
  const { toast, showToast } = useToast();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiService.get('/alumni-portal/profile')
      .then(setProfile)
      .catch(() => showToast('Erreur de chargement', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const updateField = (field, value) => setProfile(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const result = await apiService.put('/alumni-portal/profile', {
        phone: profile.phone,
        linkedin: profile.linkedin,
        currentPosition: profile.currentPosition,
        company: profile.company,
        sector: profile.sector,
        location: profile.location,
        country: profile.country,
        bio: profile.bio,
        skills: profile.skills,
        isMentor: profile.isMentor,
        jobSearchStatus: profile.jobSearchStatus,
      });
      setProfile(result);
      showToast('Profil mis a jour', 'success');
    } catch (error) {
      showToast('Erreur lors de la sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return <Page fillHeight><Flex justify="center" align="center" className="h-full"><LoadingSpinner size="lg" /></Flex></Page>;
  }

  return (
    <Page>
      <PageHeader
        title="Mon profil"
        subtitle={`${profile.firstName} ${profile.lastName} · Promo ${profile.graduationYear}`}
        actions={
          <Button variant="primary" icon={Save} onClick={handleSave} disabled={saving}>
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        }
      />

      <Stack gap={4}>
        {/* Identity (read-only) */}
        <Card>
          <CardHeader><CardTitle>Identite</CardTitle></CardHeader>
          <CardContent>
            <Grid cols={3}>
              <FormField label="Prenom"><Input value={profile.firstName} disabled /></FormField>
              <FormField label="Nom"><Input value={profile.lastName} disabled /></FormField>
              <FormField label="Email"><Input value={profile.email} disabled /></FormField>
            </Grid>
          </CardContent>
        </Card>

        {/* Contact & Career (editable) */}
        <Card>
          <CardHeader><CardTitle>Carriere actuelle</CardTitle></CardHeader>
          <CardContent>
            <Stack gap={3}>
              <Grid cols={2}>
                <FormField label="Poste actuel">
                  <ChipInput dataType="jobTitle" singleValue value={profile.currentPosition ? [profile.currentPosition] : []} onChange={(v) => updateField('currentPosition', v[0] || '')} placeholder="Poste..." />
                </FormField>
                <FormField label="Entreprise">
                  <ChipInput dataType="company" singleValue value={profile.company ? [profile.company] : []} onChange={(v) => updateField('company', v[0] || '')} placeholder="Entreprise..." />
                </FormField>
              </Grid>
              <Grid cols={3}>
                <FormField label="Secteur">
                  <ChipInput dataType="sector" singleValue value={profile.sector ? [profile.sector] : []} onChange={(v) => updateField('sector', v[0] || '')} placeholder="Secteur..." />
                </FormField>
                <FormField label="Ville">
                  <ChipInput dataType="city" singleValue value={profile.location ? [profile.location] : []} onChange={(v) => updateField('location', v[0] || '')} placeholder="Ville..." />
                </FormField>
                <FormField label="Pays">
                  <ChipInput dataType="country" singleValue value={profile.country ? [profile.country] : []} onChange={(v) => updateField('country', v[0] || '')} placeholder="Pays..." />
                </FormField>
              </Grid>
            </Stack>
          </CardContent>
        </Card>

        {/* Contact */}
        <Card>
          <CardHeader><CardTitle>Contact</CardTitle></CardHeader>
          <CardContent>
            <Grid cols={2}>
              <FormField label="Telephone">
                <Input value={profile.phone || ''} onChange={e => updateField('phone', e.target.value)} placeholder="+225 XX XX XX XX" />
              </FormField>
              <FormField label="LinkedIn">
                <Input value={profile.linkedin || ''} onChange={e => updateField('linkedin', e.target.value)} placeholder="https://linkedin.com/in/..." />
              </FormField>
            </Grid>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card>
          <CardHeader><CardTitle>Bio</CardTitle></CardHeader>
          <CardContent>
            <Textarea value={profile.bio || ''} onChange={e => updateField('bio', e.target.value)} placeholder="Parlez de vous..." rows={4} />
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader><CardTitle>Competences</CardTitle></CardHeader>
          <CardContent>
            <SkillsChipInput value={profile.skills || []} onChange={(v) => updateField('skills', v)} placeholder="Ajouter une competence..." />
          </CardContent>
        </Card>

        {/* Toggles */}
        <Card>
          <CardHeader><CardTitle>Preferences</CardTitle></CardHeader>
          <CardContent>
            <Stack gap={3}>
              <Flex justify="between" align="center">
                <Stack gap={0}>
                  <FormField label="Recherche d'emploi" />
                  <Muted className="text-xs -mt-2">Votre profil sera visible par les entreprises partenaires</Muted>
                </Stack>
                <Toggle checked={profile.jobSearchStatus || false} onChange={() => updateField('jobSearchStatus', !profile.jobSearchStatus)} />
              </Flex>
              <Flex justify="between" align="center">
                <Stack gap={0}>
                  <FormField label="Mentor" />
                  <Muted className="text-xs -mt-2">Accompagner les etudiants actuels en tant que mentor</Muted>
                </Stack>
                <Toggle checked={profile.isMentor || false} onChange={() => updateField('isMentor', !profile.isMentor)} />
              </Flex>
            </Stack>
          </CardContent>
        </Card>
      </Stack>

      {toast && <Toast {...toast} />}
    </Page>
  );
}
