import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Page, PageHeader, Card, CardContent, CardHeader, CardTitle,
  Stack, Grid, Flex, Inline, Heading, Text, Strong, Caption, Muted,
  Badge, Button, IconButton, Input, Textarea, Select, ChipInput,
  DataTable, FunnelChart, EmptyState, LoadingState, useToast,
} from '../../components/ui';
import { apiUrl } from '../../config/api';
import { useApiStore } from '../../store/apiStore';
import {
  GraduationCap, Users, Building2, Handshake, UserCircle,
  Plus, Save, Trash2, Zap, CheckCircle, XCircle, Clock,
  Mail, MessageSquare, Phone, FileText, Calendar, Tag, Bell,
  Globe, Pencil, ChevronRight, AlertTriangle, Rocket, X,
  Copy, MoreHorizontal
} from 'lucide-react';

// ─── Action type metadata ───────────────────────────────────────────
const ACTION_TYPE_META = {
  send_email: { label: 'Email', icon: Mail, color: 'blue', automatable: true },
  send_whatsapp: { label: 'WhatsApp', icon: MessageSquare, color: 'emerald', automatable: true },
  send_sms: { label: 'SMS', icon: Phone, color: 'violet', automatable: true },
  send_document: { label: 'Document', icon: FileText, color: 'amber', automatable: true },
  create_task: { label: 'Tache', icon: CheckCircle, color: 'cyan', automatable: true },
  schedule_meeting: { label: 'RDV', icon: Calendar, color: 'orange', automatable: false },
  update_status: { label: 'Statut', icon: Tag, color: 'teal', automatable: true },
  add_tag: { label: 'Tag', icon: Tag, color: 'slate', automatable: true },
  notify_team: { label: 'Notifier', icon: Bell, color: 'pink', automatable: true },
  webhook: { label: 'Webhook', icon: Globe, color: 'gray', automatable: true },
  manual: { label: 'Manuel', icon: UserCircle, color: 'red', automatable: false },
  '': { label: 'Non defini', icon: AlertTriangle, color: 'gray', automatable: false },
};

const ICON_MAP = {
  GraduationCap, Users, Building2, Handshake, UserCircle,
};

const CONTACT_COLUMNS = [
  { key: 'name', header: 'Nom', render: (_v, row) => `${row.firstName || ''} ${row.lastName || ''}`.trim() || '—' },
  { key: 'email', header: 'Email' },
  { key: 'stage', header: 'Etape' },
  { key: 'source', header: 'Source' },
  { key: 'score', header: 'Score' },
  { key: 'program', header: 'Formation' },
];

// ─── Sequence Step Editor ───────────────────────────────────────────
function SequenceStep({ step, index, onChange, onDelete, editing }) {
  const meta = ACTION_TYPE_META[step.actionType] || ACTION_TYPE_META[''];
  const Icon = meta.icon;

  if (!editing) {
    return (
      <div className="flex items-center gap-3 py-2 group">
        <Badge variant="muted" size="sm" className="w-12 text-center font-mono">{step.day}</Badge>
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center bg-${meta.color}-500/10`}>
          <Icon size={18} className={`text-${meta.color}-500`} />
        </div>
        <div className="flex-1">
          <Text className="text-sm">{step.action}</Text>
          {step.notes && <Caption>{step.notes}</Caption>}
        </div>
        {step.automatable ? (
          <Badge variant="success" size="xs"><Zap size={10} className="mr-1" />Auto</Badge>
        ) : (
          <Badge variant="default" size="xs"><UserCircle size={10} className="mr-1" />Manuel</Badge>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2 py-2 border border-[var(--border-subtle)] rounded-lg p-3 bg-[var(--bg-elevated)]/30">
      <div className="flex flex-col gap-2 w-20">
        <Input value={step.day} onChange={e => onChange({ ...step, day: e.target.value })} placeholder="J+0" className="text-xs font-mono" />
        <Input type="number" value={step.delayDays || 0} onChange={e => onChange({ ...step, delayDays: parseInt(e.target.value) || 0 })} placeholder="Jours" className="text-xs" />
      </div>
      <div className="flex-1 space-y-2">
        <Input value={step.action} onChange={e => onChange({ ...step, action: e.target.value })} placeholder="Description de l'action" />
        <div className="flex gap-2">
          <Select value={step.actionType || ''} onChange={e => {
            const at = e.target.value;
            const auto = ACTION_TYPE_META[at]?.automatable || false;
            onChange({ ...step, actionType: at, automatable: auto });
          }} className="flex-1">
            <option value="">— Type d'action —</option>
            {Object.entries(ACTION_TYPE_META).filter(([k]) => k).map(([k, v]) => (
              <option key={k} value={k}>{v.label} {v.automatable ? '⚡' : '👤'}</option>
            ))}
          </Select>
          <Input value={step.notes || ''} onChange={e => onChange({ ...step, notes: e.target.value })} placeholder="Notes" className="flex-1" />
        </div>
      </div>
      <IconButton icon={Trash2} size="sm" variant="ghost" onClick={onDelete} />
    </div>
  );
}

// ─── Feasibility Report ─────────────────────────────────────────────
function FeasibilityReport({ sequences }) {
  const automatable = sequences.filter(s => s.automatable);
  const manual = sequences.filter(s => !s.automatable);
  const score = sequences.length > 0 ? Math.round((automatable.length / sequences.length) * 100) : 0;

  return (
    <Card>
      <CardContent className="p-4">
        <Flex justify="between" align="center" className="mb-3">
          <Heading level={5}>Faisabilite automation</Heading>
          <Badge variant={score >= 80 ? 'success' : score >= 50 ? 'warning' : 'default'} size="sm">
            {score}% automatable
          </Badge>
        </Flex>
        <div className="w-full h-2 rounded-full bg-[var(--bg-elevated)] overflow-hidden mb-3">
          <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${score}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <Flex gap={1} align="center" className="mb-1">
              <Zap size={16} className="text-emerald-500" />
              <Strong>{automatable.length} automatisable{automatable.length !== 1 ? 's' : ''}</Strong>
            </Flex>
            {automatable.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] py-0.5">
                <CheckCircle size={10} className="text-emerald-500" />
                {s.action}
              </div>
            ))}
          </div>
          <div>
            <Flex gap={1} align="center" className="mb-1">
              <UserCircle size={16} className="text-amber-500" />
              <Strong>{manual.length} manuel{manual.length !== 1 ? 's' : ''}</Strong>
            </Flex>
            {manual.map((s, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] py-0.5">
                <XCircle size={10} className="text-amber-500" />
                {s.action}
                {s.notes && <Caption className="ml-1">({s.notes})</Caption>}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Component ─────────────────────────────────────────────────
export default function MarketingPersonas() {
  const [personas, setPersonas] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { showToast } = useToast();
  const candidates = useApiStore(s => s.candidates || []);

  // Fetch personas
  const fetchPersonas = useCallback(async () => {
    try {
      const res = await fetch(apiUrl('personas'));
      if (res.ok) {
        const data = await res.json();
        setPersonas(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error('Error fetching personas:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPersonas(); }, [fetchPersonas]);

  const persona = personas.find(p => p._id === selectedId) || personas[0];
  const filteredContacts = useMemo(() =>
    candidates.filter(c => c.persona === persona?.personaField),
    [candidates, persona]
  );

  const personaFunnel = useMemo(() => {
    if (!filteredContacts.length) return [];
    const all = filteredContacts;
    return [
      { label: 'Leads', value: all.length },
      { label: 'Candidats', value: all.filter(c => ['preregistered', 'interview', 'admitted', 'enrolled'].includes(c.stage)).length },
      { label: 'Admis', value: all.filter(c => ['admitted', 'enrolled'].includes(c.stage)).length },
      { label: 'Inscrits', value: all.filter(c => c.stage === 'enrolled').length },
    ];
  }, [filteredContacts]);

  // Auto-select first
  useEffect(() => {
    if (personas.length > 0 && !selectedId) setSelectedId(personas[0]._id);
  }, [personas, selectedId]);

  // ─── CRUD ─────────────────────────────────────────────────────
  const startEdit = () => {
    setEditData(JSON.parse(JSON.stringify(persona)));
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditData(null);
    setEditing(false);
  };

  const savePersona = async () => {
    if (!editData) return;
    setSaving(true);
    try {
      const url = editData._id ? apiUrl(`personas/${editData._id}`) : apiUrl('personas');
      const method = editData._id ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editData),
      });
      if (!res.ok) throw new Error();
      showToast('Persona sauvegarde', 'success');
      setEditing(false);
      setEditData(null);
      await fetchPersonas();
    } catch {
      showToast('Erreur de sauvegarde', 'error');
    } finally {
      setSaving(false);
    }
  };

  const createPersona = () => {
    setEditData({
      name: 'Nouveau Persona',
      description: '',
      icon: 'UserCircle',
      color: 'primary',
      personaField: `persona_${Date.now()}`,
      targetRole: 'candidate',
      channels: [],
      painPoints: [''],
      triggers: [''],
      sequences: [{ day: 'J+0', delayDays: 0, action: 'Email de bienvenue', actionType: 'send_email', automatable: true }],
    });
    setEditing(true);
    setSelectedId(null);
  };

  const deletePersona = async () => {
    if (!persona?._id) return;
    try {
      await fetch(apiUrl(`personas/${persona._id}`), { method: 'DELETE' });
      showToast('Persona supprime', 'success');
      setSelectedId(null);
      await fetchPersonas();
    } catch {
      showToast('Erreur', 'error');
    }
  };

  // Generate automation from persona
  const generateAutomation = async () => {
    if (!persona?._id) return;
    setGenerating(true);
    try {
      const res = await fetch(apiUrl(`personas/${persona._id}/generate-automation`), { method: 'POST' });
      if (!res.ok) throw new Error();
      const data = await res.json();
      showToast(`Automation "${data.name || 'Persona'}" creee en brouillon`, 'success');
    } catch {
      showToast('Erreur lors de la generation', 'error');
    } finally {
      setGenerating(false);
    }
  };

  // Edit helpers
  const updateSequence = (index, updated) => {
    const seqs = [...editData.sequences];
    seqs[index] = updated;
    setEditData({ ...editData, sequences: seqs });
  };
  const removeSequence = (index) => {
    setEditData({ ...editData, sequences: editData.sequences.filter((_, i) => i !== index) });
  };
  const addSequence = () => {
    const last = editData.sequences[editData.sequences.length - 1];
    const nextDay = last ? parseInt(last.day.replace('J+', '')) + 7 : 0;
    setEditData({
      ...editData,
      sequences: [...editData.sequences, { day: `J+${nextDay}`, delayDays: 7, action: '', actionType: '', automatable: false }],
    });
  };

  if (loading) return <LoadingState message="Chargement des personas..." />;

  const current = editing ? editData : persona;
  const PersonaIcon = ICON_MAP[current?.icon] || UserCircle;

  return (
    <Page>
      <PageHeader
        title="PERSONAS MARKETING"
        subtitle="Profils types, sequences d'acquisition et pipelines d'automatisation"
      />

      {/* Persona selector + actions */}
      <Flex justify="between" align="center" className="mb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {personas.map(p => {
            const Icon = ICON_MAP[p.icon] || UserCircle;
            const count = candidates.filter(c => c.persona === p.personaField).length;
            const isActive = p._id === (editing ? null : selectedId);
            return (
              <button
                key={p._id}
                onClick={() => { if (!editing) { setSelectedId(p._id); } }}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-150 whitespace-nowrap ${
                  isActive
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/5 shadow-sm'
                    : 'border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:bg-[var(--bg-elevated)]'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-muted)]'} />
                <div className="text-left">
                  <div className={`text-sm font-medium ${isActive ? 'text-[var(--accent-primary)]' : 'text-[var(--text-primary)]'}`}>{p.name}</div>
                  <div className="text-xs text-[var(--text-muted)]">{count} contact{count !== 1 ? 's' : ''}</div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {!editing && (
            <>
              <Button variant="ghost" size="sm" onClick={startEdit}><Pencil size={18} /> Modifier</Button>
              <Button variant="ghost" size="sm" onClick={createPersona}><Plus size={18} /> Nouveau</Button>
            </>
          )}
          {editing && (
            <>
              <Button variant="ghost" size="sm" onClick={cancelEdit}>Annuler</Button>
              <Button variant="primary" size="sm" onClick={savePersona} disabled={saving}>
                <Save size={18} /> {saving ? 'Sauvegarde...' : 'Sauvegarder'}
              </Button>
            </>
          )}
        </div>
      </Flex>

      {!current && (
        <EmptyState title="Aucun persona" description="Creez votre premier persona marketing" />
      )}

      {current && (
        <Grid cols={3} gap={4} className="mb-6">
          {/* Col 1: Identity + Pain Points + Triggers */}
          <Stack gap={4}>
            <Card>
              <CardContent className="p-4">
                <Stack gap={3}>
                  <Flex gap={3} align="center">
                    <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)]/10 flex items-center justify-center">
                      <PersonaIcon size={24} className="text-[var(--accent-primary)]" />
                    </div>
                    <div className="flex-1">
                      {editing ? (
                        <>
                          <Input value={editData.name} onChange={e => setEditData({ ...editData, name: e.target.value })} className="font-semibold mb-1" />
                          <Input value={editData.description} onChange={e => setEditData({ ...editData, description: e.target.value })} placeholder="Description" className="text-xs" />
                        </>
                      ) : (
                        <>
                          <Heading level={4}>{current.name}</Heading>
                          <Caption>{current.description}</Caption>
                        </>
                      )}
                    </div>
                  </Flex>

                  {/* Channels */}
                  <div>
                    <Caption className="uppercase text-xs font-semibold tracking-wider mb-1">Canaux</Caption>
                    {editing ? (
                      <ChipInput
                        value={editData.channels || []}
                        onChange={v => setEditData({ ...editData, channels: v })}
                        placeholder="Ajouter un canal..."
                      />
                    ) : (
                      <Inline gap={1} className="flex-wrap">
                        {current.channels?.map(ch => <Badge key={ch} variant="muted" size="xs">{ch}</Badge>)}
                      </Inline>
                    )}
                  </div>
                </Stack>
              </CardContent>
            </Card>

            {/* Pain Points */}
            <Card>
              <CardContent className="p-4">
                <Caption className="uppercase text-xs font-semibold tracking-wider mb-2">Points de douleur</Caption>
                {editing ? (
                  <Stack gap={1}>
                    {editData.painPoints?.map((pp, i) => (
                      <Flex key={i} gap={1}>
                        <Input value={pp} onChange={e => {
                          const arr = [...editData.painPoints]; arr[i] = e.target.value;
                          setEditData({ ...editData, painPoints: arr });
                        }} className="flex-1 text-sm" />
                        <IconButton icon={X} size="sm" variant="ghost" onClick={() =>
                          setEditData({ ...editData, painPoints: editData.painPoints.filter((_, j) => j !== i) })
                        } />
                      </Flex>
                    ))}
                    <button onClick={() => setEditData({ ...editData, painPoints: [...(editData.painPoints || []), ''] })}
                      className="text-xs text-[var(--accent-primary)] flex items-center gap-1 mt-1"><Plus size={16} /> Ajouter</button>
                  </Stack>
                ) : (
                  <Stack gap={1}>
                    {current.painPoints?.map((pp, i) => (
                      <Text key={i} className="text-sm">• {pp}</Text>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>

            {/* Engagement Triggers */}
            <Card>
              <CardContent className="p-4">
                <Caption className="uppercase text-xs font-semibold tracking-wider mb-2">Declencheurs d'engagement</Caption>
                {editing ? (
                  <Stack gap={1}>
                    {editData.triggers?.map((t, i) => (
                      <Flex key={i} gap={1}>
                        <Input value={t} onChange={e => {
                          const arr = [...editData.triggers]; arr[i] = e.target.value;
                          setEditData({ ...editData, triggers: arr });
                        }} className="flex-1 text-sm" />
                        <IconButton icon={X} size="sm" variant="ghost" onClick={() =>
                          setEditData({ ...editData, triggers: editData.triggers.filter((_, j) => j !== i) })
                        } />
                      </Flex>
                    ))}
                    <button onClick={() => setEditData({ ...editData, triggers: [...(editData.triggers || []), ''] })}
                      className="text-xs text-[var(--accent-primary)] flex items-center gap-1 mt-1"><Plus size={16} /> Ajouter</button>
                  </Stack>
                ) : (
                  <Stack gap={1}>
                    {current.triggers?.map((t, i) => (
                      <Text key={i} className="text-sm">⚡ {t}</Text>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          </Stack>

          {/* Col 2: Sequences */}
          <Stack gap={4}>
            <Card>
              <CardHeader>
                <Flex justify="between" align="center">
                  <CardTitle>Sequence d'acquisition</CardTitle>
                  {!editing && persona?.sequences?.some(s => s.automatable) && (
                    <Button variant="primary" size="sm" onClick={generateAutomation} disabled={generating}>
                      <Rocket size={18} /> {generating ? 'Generation...' : 'Generer automation'}
                    </Button>
                  )}
                </Flex>
              </CardHeader>
              <CardContent className="p-4">
                <Stack gap={1}>
                  {(editing ? editData : current)?.sequences?.map((step, i) => (
                    <SequenceStep
                      key={i}
                      step={step}
                      index={i}
                      editing={editing}
                      onChange={updated => updateSequence(i, updated)}
                      onDelete={() => removeSequence(i)}
                    />
                  ))}
                  {editing && (
                    <button onClick={addSequence}
                      className="flex items-center gap-1.5 text-xs text-[var(--accent-primary)] font-medium mt-2 py-2">
                      <Plus size={18} /> Ajouter une etape
                    </button>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Linked automation */}
            {persona?.automationId && !editing && (
              <Card>
                <CardContent className="p-4">
                  <Flex gap={2} align="center">
                    <Zap size={16} className="text-amber-500" />
                    <div className="flex-1">
                      <Strong>Automation liee</Strong>
                      <Caption>Pipeline genere depuis ce persona</Caption>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => window.location.href = `/app/marketing/automations/${persona.automationId}`}>
                      Voir <ChevronRight size={18} />
                    </Button>
                  </Flex>
                </CardContent>
              </Card>
            )}
          </Stack>

          {/* Col 3: Feasibility + Funnel */}
          <Stack gap={4}>
            <FeasibilityReport sequences={(editing ? editData : current)?.sequences || []} />

            {personaFunnel.length > 0 && !editing && (
              <Card>
                <CardContent className="p-4">
                  <FunnelChart data={personaFunnel} title={`Funnel — ${current.name}`} />
                </CardContent>
              </Card>
            )}

            {!editing && (
              <Card>
                <CardContent className="p-4">
                  <Flex gap={2} justify="between">
                    <Button variant="ghost" size="sm" onClick={deletePersona}><Trash2 size={18} /> Supprimer</Button>
                  </Flex>
                </CardContent>
              </Card>
            )}
          </Stack>
        </Grid>
      )}

      {/* Contacts table */}
      {persona && !editing && (
        <Card>
          <CardContent className="p-5">
            <DataTable
              title={`Contacts — ${persona.name} (${filteredContacts.length})`}
              columns={CONTACT_COLUMNS}
              data={filteredContacts}
              pageSize={10}
              emptyMessage="Aucun contact pour ce persona"
            />
          </CardContent>
        </Card>
      )}
    </Page>
  );
}
