import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, Plus, QrCode, ExternalLink, Link2, Check, Info } from 'lucide-react';
import {
  Page, PageHeader, Card, CardContent,
  Grid, Stack, Flex, Inline, Divider,
  FormField, FormRow, Input, Select, Button,
  Badge, Muted, Caption, Title,
  Toast, useToast,
} from '../../components/ui';
import apiService from '../../services/apiService';
import { useApiStore } from '../../store/apiStore';

const PORTAL_URLS = [
  { value: '', label: 'URL personnalisee...' },
  { value: '/login', label: 'Portail candidat' },
  { value: '/login', label: 'Portail parent' },
  { value: '/login', label: 'Portail partenaire' },
  { value: 'https://epitech.africa', label: 'epitech.africa' },
  { value: 'https://epitech.africa/candidater', label: 'epitech.africa/candidater' },
  { value: 'https://epitech.africa/entreprises', label: 'epitech.africa/entreprises' },
  { value: 'https://epitech.africa/parents', label: 'epitech.africa/parents' },
];

const QUICK_PRESETS = [
  { label: 'QR JPO', source: 'qrcode', medium: 'qr', campaign: 'jpo_', content: 'affiche_accueil', icon: QrCode },
  { label: 'QR Event', source: 'qrcode', medium: 'qr', campaign: 'event_', content: 'flyer', icon: QrCode },
  { label: 'Email candidat', source: 'email', medium: 'email', campaign: 'nurture_candidats_', content: 'cta_postuler' },
  { label: 'Email parent', source: 'email', medium: 'email', campaign: 'info_parents_', content: 'cta_brochure' },
  { label: 'Instagram', source: 'instagram', medium: 'organic', campaign: 'stories_', content: '' },
  { label: 'LinkedIn B2B', source: 'linkedin', medium: 'paid_social', campaign: 'b2b_recrutement_', content: '' },
  { label: 'Parrainage Alumni', source: 'referral', medium: 'ambassador', campaign: 'parrainage_alumni_', content: '' },
  { label: 'Parrainage Etudiant', source: 'referral', medium: 'ambassador', campaign: 'parrainage_etudiant_', content: '' },
];

const UTM_SOURCES = [
  { value: '', label: 'Source...' },
  { value: 'google', label: 'Google' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'email', label: 'Email' },
  { value: 'salon', label: 'Salon' },
  { value: 'parcoursup', label: 'Parcoursup' },
  { value: 'referral', label: 'Referral' },
  { value: 'newsletter', label: 'Newsletter' },
  { value: 'qrcode', label: 'QR Code' },
];

const UTM_MEDIUMS = [
  { value: '', label: 'Medium...' },
  { value: 'cpc', label: 'CPC' },
  { value: 'paid_social', label: 'Paid Social' },
  { value: 'organic', label: 'Organic' },
  { value: 'email', label: 'Email' },
  { value: 'event', label: 'Event' },
  { value: 'referral', label: 'Referral' },
  { value: 'sms', label: 'SMS' },
  { value: 'display', label: 'Display' },
  { value: 'video', label: 'Video' },
  { value: 'qr', label: 'QR' },
];

export default function MarketingUTMBuilder() {
  const navigate = useNavigate();
  const fetchUTMLinks = useApiStore(s => s.fetchUTMLinks);
  const [baseUrl, setBaseUrl] = useState('https://epitech.africa');
  const [source, setSource] = useState('');
  const [medium, setMedium] = useState('');
  const [campaign, setCampaign] = useState('');
  const [content, setContent] = useState('');
  const [term, setTerm] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [label, setLabel] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activePreset, setActivePreset] = useState(null);
  const { showToast, toastProps } = useToast();

  const applyPreset = (preset) => {
    setSource(preset.source);
    setMedium(preset.medium);
    setCampaign(preset.campaign);
    setContent(preset.content || '');
    setTerm('');
    setActivePreset(preset.label);
    showToast(`Preset "${preset.label}" appliqué`, 'info');
  };

  const generatedUrl = useMemo(() => {
    if (!baseUrl || !source || !medium || !campaign) return '';
    const params = new URLSearchParams();
    params.set('utm_source', source);
    params.set('utm_medium', medium);
    params.set('utm_campaign', campaign);
    if (content) params.set('utm_content', content);
    if (term) params.set('utm_term', term);
    if (referralCode) params.set('ref', referralCode);
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}${params.toString()}`;
  }, [baseUrl, source, medium, campaign, content, term, referralCode]);

  const qrCodeUrl = useMemo(() => {
    if (!generatedUrl) return '';
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(generatedUrl)}`;
  }, [generatedUrl]);

  const isValid = baseUrl && source && medium && campaign;

  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      showToast('URL copiée dans le presse-papier', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Erreur lors de la copie', 'error');
    }
  };

  const handleSave = async () => {
    if (!isValid) return;
    setSaving(true);
    try {
      const created = await apiService.post('/utm-links', {
        url: generatedUrl,
        baseUrl,
        utm_source: source,
        utm_medium: medium,
        utm_campaign: campaign,
        utm_content: content || undefined,
        utm_term: term || undefined,
        referralCode: referralCode || undefined,
        label: label || `${source} / ${campaign}`,
      });
      fetchUTMLinks({}, { force: true });
      showToast('Lien UTM créé', 'success');
      navigate(`/marketing/utm-links/${created._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    setSource(''); setMedium(''); setCampaign('');
    setContent(''); setTerm(''); setReferralCode(''); setLabel('');
    setActivePreset(null);
  };

  return (
    <Page>
      <PageHeader
        title="Nouveau lien UTM"
        subtitle="Générez une URL trackée pour vos campagnes marketing"
        backPath="/marketing/utm-links"
      />

      <div className="max-w-3xl mx-auto">
        <Stack gap={6}>
          {/* Presets */}
          <div>
            <Title className="text-lg mb-3">Presets rapides</Title>
            <Inline gap={3} className="flex-wrap">
              {QUICK_PRESETS.map((preset) => {
                const isActive = activePreset === preset.label;
                return (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className={`inline-flex items-center gap-2 text-base px-5 py-2.5 rounded-full border transition-all
                      ${isActive
                        ? 'bg-[var(--accent-primary)] text-white border-transparent shadow-md'
                        : 'bg-white border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] hover:shadow-sm'
                      }`}
                  >
                    {isActive && <Check size={16} />}
                    {!isActive && preset.icon && <preset.icon size={18} />}
                    {preset.label}
                  </button>
                );
              })}
            </Inline>
          </div>

          {/* URL Preview — full width, always visible */}
          <Card className="rounded-2xl">
            <CardContent className="p-5">
              {!generatedUrl ? (
                <Flex align="center" gap={3} className="py-2">
                  <Info size={18} className="text-[var(--text-secondary)] shrink-0" />
                  <Muted className="text-base">Remplissez les champs ci-dessous pour générer l'URL</Muted>
                </Flex>
              ) : (
                <Stack gap={4}>
                  {/* Readable URL — wraps naturally to fill available width */}
                  <div className="bg-[var(--accent-container)] rounded-xl p-4">
                    <code className="font-mono text-base break-all leading-relaxed text-[var(--accent-primary)]">
                      {generatedUrl}
                    </code>
                  </div>

                  {/* Params legend + QR + actions on one row */}
                  <Flex justify="between" align="start" gap={6}>
                    {/* Left: param badges */}
                    <Stack gap={2} className="flex-1">
                      <Flex align="center" gap={3}>
                        <span className="text-sm px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 font-medium shrink-0 w-24 text-center">source</span>
                        <code className="text-base font-mono text-emerald-700">{source}</code>
                      </Flex>
                      <Flex align="center" gap={3}>
                        <span className="text-sm px-3 py-1 rounded-full bg-sky-100 text-sky-700 font-medium shrink-0 w-24 text-center">medium</span>
                        <code className="text-base font-mono text-sky-700">{medium}</code>
                      </Flex>
                      <Flex align="center" gap={3}>
                        <span className="text-sm px-3 py-1 rounded-full bg-violet-100 text-violet-700 font-medium shrink-0 w-24 text-center">campaign</span>
                        <code className="text-base font-mono text-violet-700">{campaign}</code>
                      </Flex>
                      {content && (
                        <Flex align="center" gap={3}>
                          <span className="text-sm px-3 py-1 rounded-full bg-amber-100 text-amber-700 font-medium shrink-0 w-24 text-center">content</span>
                          <code className="text-base font-mono text-amber-700">{content}</code>
                        </Flex>
                      )}
                      {term && (
                        <Flex align="center" gap={3}>
                          <span className="text-sm px-3 py-1 rounded-full bg-rose-100 text-rose-700 font-medium shrink-0 w-24 text-center">term</span>
                          <code className="text-base font-mono text-rose-700">{term}</code>
                        </Flex>
                      )}
                    </Stack>

                    {/* Right: QR code thumbnail + copy */}
                    <Stack gap={3} className="items-center shrink-0">
                      <img src={qrCodeUrl} alt="QR Code" width={100} height={100} className="rounded-lg" />
                      <Flex gap={2}>
                        <Button variant="secondary" size="sm" onClick={handleCopy} icon={copied ? Check : Copy}>
                          {copied ? 'Copié' : 'Copier'}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => window.open(qrCodeUrl, '_blank')} icon={ExternalLink} />
                      </Flex>
                    </Stack>
                  </Flex>
                </Stack>
              )}
            </CardContent>
          </Card>

          {/* Form */}
          <Card className="rounded-2xl">
            <CardContent>
              <Stack gap={5}>
                <FormRow cols={2}>
                  <FormField label="Label">
                    <Input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="ex: QR Code affiche JPO Mars 2026" />
                  </FormField>
                  <FormField label="URL de base" required>
                    <Select
                      value={PORTAL_URLS.some(p => p.value === baseUrl) ? baseUrl : ''}
                      onChange={(val) => { if (val) setBaseUrl(val); }}
                      options={PORTAL_URLS}
                      fullWidth
                    />
                  </FormField>
                </FormRow>

                {!PORTAL_URLS.some(p => p.value === baseUrl && p.value !== '') && (
                  <FormField label="URL personnalisée" required>
                    <Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://epitech.africa/page" />
                  </FormField>
                )}

                <FormRow cols={2}>
                  <FormField label="utm_source" required>
                    <Select value={source} onChange={setSource} options={UTM_SOURCES} fullWidth />
                  </FormField>
                  <FormField label="utm_medium" required>
                    <Select value={medium} onChange={setMedium} options={UTM_MEDIUMS} fullWidth />
                  </FormField>
                </FormRow>

                <FormField label="utm_campaign" required>
                  <Input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="lead_gen_rentree_2025" />
                </FormField>

                <FormRow cols={2}>
                  <FormField label="utm_content">
                    <Input value={content} onChange={(e) => setContent(e.target.value)} placeholder="cta_postuler (optionnel)" />
                  </FormField>
                  <FormField label="utm_term">
                    <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="epitech afrique (optionnel)" />
                  </FormField>
                </FormRow>

                {source === 'referral' && (
                  <FormRow cols={2}>
                    <FormField label="Code parrainage (ref)">
                      <Input value={referralCode} onChange={(e) => setReferralCode(e.target.value.toUpperCase())} placeholder="FRBI26A4XQ" />
                    </FormField>
                    <Flex align="end" className="pb-1">
                      <Caption className="text-base">Code unique du prescripteur — généré dans son profil</Caption>
                    </Flex>
                  </FormRow>
                )}

                {/* Naming convention — inline hint, not a card */}
                <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-[var(--bg-base)]">
                  <Info size={16} className="text-[var(--text-secondary)] shrink-0 mt-0.5" />
                  <Muted className="text-sm">
                    Convention : minuscules, underscores, pas d'espaces ni de caractères spéciaux.
                    Ex: <code className="font-mono text-sm">lead_gen_rentree_2025</code>
                  </Muted>
                </div>

                <Divider />
                <Flex justify="between" align="center">
                  <Button variant="ghost" size="lg" onClick={handleClear}>Réinitialiser</Button>
                  <Inline gap={3}>
                    <Button variant="secondary" size="lg" onClick={() => navigate('/marketing/utm-links')}>Annuler</Button>
                    <Button variant="primary-solid" size="lg" onClick={handleSave} disabled={!isValid || saving} icon={Plus}>
                      {saving ? 'Sauvegarde...' : 'Créer le lien'}
                    </Button>
                  </Inline>
                </Flex>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </div>

      <Toast {...toastProps} />
    </Page>
  );
}
