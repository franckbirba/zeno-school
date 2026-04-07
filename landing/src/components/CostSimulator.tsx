import { useState, useEffect, useMemo, useRef } from 'react';

// ── Types ──
interface PricingData {
  weights: { staff: number; student: number; parent: number; partner: number };
  zeno: {
    hosting: { upTo: number; price: number }[];
    resend: { freeThreshold: number; perThousand: number; emailsPerUser: number };
    sarbacane: { flat: number };
    mailchimp: { upTo: number; price: number }[];
    whatsapp: { utility: { perMsg: number; msgsPerStudent: number }; marketing: { perMsg: number; msgsPerStudent: number }; service: { perMsg: number; msgsPerStudent: number }; };
    metricool: { flat: number }; domain: { flat: number };
    selfHosted: { name: string; price: number }[];
  };
  saas: Record<string, { name: string; domain: string; desc: string; perSeat?: number; flat?: number; roles?: string[]; tiers?: { upTo: number; price: number }[]; base?: number; seatsIncluded?: number; perExtra?: number; hosting?: number; licence?: number; maintenance?: number; }>;
  saasNA: { name: string; desc: string }[];
}
interface StaffState { pedago: number; comm: number; admissions: number; direction: number; campus: number; finance: number; it: number; }

// ── Helpers ──
const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const tiered = (tiers: { upTo: number; price: number }[], value: number): number => { for (const t of tiers) { if (value <= t.upTo) return t.price; } return tiers[tiers.length - 1]?.price ?? 0; };
const fav = (d: string) => `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=http://${d}`;
const STAFF_LABELS: Record<keyof StaffState, string> = { pedago: 'Péda', comm: 'Comm', admissions: 'Adm.', direction: 'Dir.', campus: 'Campus', finance: 'Fin.', it: 'IT' };

// ── Styles ──
const C = {
  accent: '#ADD8CE', accent2: '#5a9e8f', surface: '#FAFBFA', surface2: '#F3F6F5',
  surface3: '#E8EDEB', text: '#1a1a2e', muted: '#5a6478', dim: '#8892a8', red: '#dc2626',
} as const;

const css = {
  section: { padding: '80px 0' } as React.CSSProperties,
  wrap: { maxWidth: 1200, margin: '0 auto', padding: '0 32px' } as React.CSSProperties,
  tag: { fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 1.5, color: C.accent2, marginBottom: 12 } as React.CSSProperties,
  h2: { fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1, marginBottom: 8 } as React.CSSProperties,
  sub: { color: C.muted, fontSize: '1rem', marginBottom: 40 } as React.CSSProperties,
  // Versus hero — the most important element
  versus: { display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center', gap: 20, padding: '32px 40px', borderRadius: 20, background: C.surface, marginBottom: 40 } as React.CSSProperties,
  vsCol: { textAlign: 'center' as const },
  vsLabel: { fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' as const, letterSpacing: 1.5, color: C.dim, marginBottom: 4 } as React.CSSProperties,
  vsZeno: { fontSize: '2.2rem', fontWeight: 800, color: C.accent2, fontVariantNumeric: 'tabular-nums' as const } as React.CSSProperties,
  vsSaas: { fontSize: '2.2rem', fontWeight: 800, color: C.red, fontVariantNumeric: 'tabular-nums' as const, textDecoration: 'line-through', textDecorationColor: 'rgba(220,38,38,0.25)' } as React.CSSProperties,
  vsUnit: { fontSize: '0.75rem', color: C.dim } as React.CSSProperties,
  savBadge: (s: number) => ({ borderRadius: 16, padding: '16px 28px', textAlign: 'center' as const, background: s > 0 ? 'rgba(16,185,129,0.08)' : C.surface2 }) as React.CSSProperties,
  savNum: (s: number) => ({ fontSize: '2.5rem', fontWeight: 800, color: s > 0 ? '#059669' : C.text, lineHeight: 1 }) as React.CSSProperties,
  savLabel: { fontSize: '0.72rem', color: C.dim, marginTop: 4 } as React.CSSProperties,
  // Two columns
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' } as React.CSSProperties,
  card: { background: '#fff', border: `1px solid ${C.surface3}`, borderRadius: 16, padding: '20px 24px' } as React.CSSProperties,
  cardTitle: { fontSize: '0.82rem', fontWeight: 700, color: C.text, marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' } as React.CSSProperties,
  // Slider
  sliderWrap: { marginBottom: 16 } as React.CSSProperties,
  sliderHead: { display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.72rem', fontWeight: 600, color: C.dim, textTransform: 'uppercase' as const, letterSpacing: 0.5 } as React.CSSProperties,
  sliderVal: { color: C.text, fontWeight: 700, fontSize: '0.85rem' } as React.CSSProperties,
  slider: { width: '100%', height: 4, appearance: 'none' as const, WebkitAppearance: 'none' as const, background: C.surface3, borderRadius: 2, outline: 'none', cursor: 'pointer', accentColor: C.accent } as React.CSSProperties,
  // Staff grid
  staffGrid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6, marginBottom: 12 } as React.CSSProperties,
  staffInput: { width: '100%', padding: '5px 0', border: `1px solid ${C.surface3}`, borderRadius: 8, background: C.surface2, color: C.text, fontSize: '0.82rem', textAlign: 'center' as const, outline: 'none' } as React.CSSProperties,
  staffLabel: { fontSize: '0.62rem', color: C.dim, textAlign: 'center' as const, marginBottom: 2 } as React.CSSProperties,
  // Summary bar
  summaryBar: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, padding: '10px 12px', background: C.surface, borderRadius: 10, marginBottom: 16, fontSize: '0.72rem' } as React.CSSProperties,
  summaryVal: { fontWeight: 700, color: C.text, fontSize: '0.85rem' } as React.CSSProperties,
  summaryLabel: { color: C.dim, fontSize: '0.62rem' } as React.CSSProperties,
  // Cost row
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', fontSize: '0.82rem' } as React.CSSProperties,
  rowLabel: { color: C.muted } as React.CSSProperties,
  rowVal: { fontWeight: 600, color: C.text, fontVariantNumeric: 'tabular-nums' as const } as React.CSSProperties,
  // SaaS row
  saasRow: (enabled: boolean) => ({ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0', opacity: enabled ? 1 : 0.35, transition: 'opacity 0.2s', fontSize: '0.82rem' }) as React.CSSProperties,
  sep: { borderTop: `1px solid ${C.surface3}`, margin: '8px 0', padding: 0 } as React.CSSProperties,
  totalRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTop: `1px solid ${C.surface3}`, marginTop: 8 } as React.CSSProperties,
  freeTag: { display: 'inline-block', padding: '1px 8px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 600, background: 'rgba(16,185,129,0.1)', color: '#059669' } as React.CSSProperties,
  naTag: { display: 'inline-block', padding: '1px 8px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 600, background: 'rgba(239,68,68,0.08)', color: C.red } as React.CSSProperties,
  miniBtn: { background: C.surface2, border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: '0.68rem', color: C.muted, cursor: 'pointer' } as React.CSSProperties,
  link: { background: 'none', border: 'none', color: C.accent2, fontSize: '0.68rem', cursor: 'pointer', textDecoration: 'underline', padding: 0 } as React.CSSProperties,
};

export default function CostSimulator() {
  const [pricing, setPricing] = useState<PricingData | null>(null);
  const [students, setStudents] = useState(530);
  const [campuses, setCampuses] = useState(2);
  const [manualStaff, setManualStaff] = useState(false);
  const [staff, setStaff] = useState<StaffState>({ pedago: 11, comm: 6, admissions: 4, direction: 4, campus: 2, finance: 2, it: 3 });
  const [saasEnabled, setSaasEnabled] = useState<Record<string, boolean>>({ hubspot: true, make: true, brevo: true, fillout: true, calendly: true, pandadoc: true, lemlist: true, powerbi: true, odoo: true });
  const [showDetails, setShowDetails] = useState(false);
  interface CustomTool { id: number; name: string; price: number; mode: 'flat' | 'roles'; roles: (keyof StaffState)[]; desc: string; }
  const [customTools, setCustomTools] = useState<CustomTool[]>([]);
  const [showAddTool, setShowAddTool] = useState(false);
  const [newTool, setNewTool] = useState({ name: '', price: '', mode: 'flat' as 'flat' | 'roles', roles: [] as (keyof StaffState)[], desc: '' });
  let nextId = useRef(0);

  const addCustomTool = () => {
    if (!newTool.name || !newTool.price) return;
    setCustomTools(t => [...t, {
      id: nextId.current++, name: newTool.name,
      price: parseFloat(newTool.price) || 0,
      mode: newTool.mode, roles: newTool.roles, desc: newTool.desc,
    }]);
    setNewTool({ name: '', price: '', mode: 'flat', roles: [], desc: '' });
    setShowAddTool(false);
  };
  const removeCustomTool = (id: number) => setCustomTools(t => t.filter(x => x.id !== id));
  const getToolCost = (tool: CustomTool) => {
    if (tool.mode === 'flat') return tool.price;
    const seats = tool.roles.length > 0 ? tool.roles.reduce((s, r) => s + (staff[r] ?? 0), 0) : totalStaff;
    return tool.price * seats;
  };
  const getToolSeats = (tool: CustomTool) => {
    if (tool.mode === 'flat') return 0;
    return tool.roles.length > 0 ? tool.roles.reduce((s, r) => s + (staff[r] ?? 0), 0) : totalStaff;
  };

  useEffect(() => { fetch('/data/pricing.json').then(r => r.json()).then(d => setPricing(d)).catch(() => {}); }, []);
  useEffect(() => {
    if (manualStaff) return;
    setStaff({ pedago: Math.ceil(students / 50), comm: Math.max(1, Math.ceil(students / 100)), admissions: Math.max(1, Math.ceil(students / 150)), direction: campuses + Math.max(1, Math.ceil(students / 500)), campus: campuses, finance: Math.max(1, Math.ceil(students / 300)), it: Math.max(2, campuses + 1) });
  }, [students, campuses, manualStaff]);

  const totalStaff = useMemo(() => Object.values(staff).reduce((a, b) => a + b, 0), [staff]);
  const parents = students * 2, partners = Math.ceil(students / 20), totalUsers = totalStaff + students + parents + partners;

  const zenoCosts = useMemo(() => {
    if (!pricing?.zeno || !pricing?.weights) return null;
    const z = pricing.zeno, w = pricing.weights;
    const wu = totalStaff * w.staff + students * w.student + parents * w.parent + partners * w.partner;
    const items = [
      { label: 'Hosting', value: tiered(z.hosting, wu) },
      { label: 'Resend', value: totalUsers * z.resend.emailsPerUser > z.resend.freeThreshold ? ((totalUsers * z.resend.emailsPerUser - z.resend.freeThreshold) / 1000) * z.resend.perThousand : 0 },
      { label: 'Sarbacane', value: z.sarbacane.flat },
      { label: 'Mailchimp', value: tiered(z.mailchimp, students + parents + partners) },
      { label: 'WhatsApp', value: students * (z.whatsapp.utility.msgsPerStudent * z.whatsapp.utility.perMsg + z.whatsapp.marketing.msgsPerStudent * z.whatsapp.marketing.perMsg + z.whatsapp.service.msgsPerStudent * z.whatsapp.service.perMsg) },
      { label: 'Metricool', value: z.metricool.flat },
      { label: 'Domaine', value: z.domain.flat },
    ];
    const selfHosted = z.selfHosted.map(s => ({ label: s.name, value: 0 }));
    return { items, selfHosted, total: items.reduce((a, i) => a + i.value, 0) };
  }, [pricing, totalStaff, students, parents, partners, totalUsers]);

  const saasCosts = useMemo(() => {
    if (!pricing?.saas) return null;
    const s = pricing.saas;
    const rc = (roles: string[]) => roles.reduce((sum, r) => sum + (staff[r as keyof StaffState] ?? 0), 0);
    const c: Record<string, number> = {};
    c.hubspot = s.hubspot.perSeat! * rc(s.hubspot.roles!); c.make = s.make.flat!;
    c.brevo = tiered(s.brevo.tiers!, students + parents + partners);
    c.fillout = s.fillout.base! + Math.max(0, rc(s.fillout.roles!) - s.fillout.seatsIncluded!) * s.fillout.perExtra!;
    c.calendly = s.calendly.perSeat! * rc(s.calendly.roles!); c.pandadoc = s.pandadoc.perSeat! * rc(s.pandadoc.roles!);
    c.lemlist = s.lemlist.perSeat! * rc(s.lemlist.roles!); c.powerbi = s.powerbi.perSeat! * rc(s.powerbi.roles!);
    c.odoo = s.odoo.hosting! + s.odoo.licence! + s.odoo.maintenance!;
    const items = Object.keys(s).map(k => ({ key: k, name: s[k].name, domain: s[k].domain, desc: s[k].desc, value: c[k] ?? 0, enabled: saasEnabled[k] ?? true }));
    return { items, total: items.filter(i => i.enabled).reduce((a, i) => a + i.value, 0) };
  }, [pricing, staff, students, parents, partners, saasEnabled]);

  if (!pricing) return <section id="cost" style={css.section}><div style={{ ...css.wrap, textAlign: 'center', color: C.dim }}>Chargement...</div></section>;

  const customTotal = customTools.reduce((a, t) => a + getToolCost(t), 0);
  const zenoTotal = zenoCosts?.total ?? 0, saasTotal = (saasCosts?.total ?? 0) + customTotal;
  const savings = saasTotal > 0 ? Math.round(((saasTotal - zenoTotal) / saasTotal) * 100) : 0;

  return (
    <section id="cost" style={css.section}>
      <div style={css.wrap}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <img src="/zeno-devops-profile.png" alt="Zeno" width={52} height={52} style={{ marginBottom: 8, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }} />
          <div style={css.tag}>Comparateur</div>
          <h2 style={css.h2}>Zeno vs votre stack SaaS actuelle</h2>
          <p style={css.sub}>Zeno est gratuit et open source. Comparez le cout d'hebergement reel avec ce que vous payez aujourd'hui en licences SaaS.</p>
        </div>

        {/* ── VERSUS HERO ── */}
        <div style={css.versus}>
          <div style={css.vsCol}>
            <div style={css.vsLabel}>Zeno</div>
            <div style={css.vsZeno}>{fmt(zenoTotal)} €</div>
            <div style={css.vsUnit}>/ mois</div>
          </div>
          <div style={css.savBadge(savings)}>
            <div style={css.savNum(savings)}>{savings > 0 ? `-${savings}%` : '—'}</div>
            <div style={css.savLabel}>d'economie</div>
          </div>
          <div style={css.vsCol}>
            <div style={css.vsLabel}>Stack SaaS</div>
            <div style={css.vsSaas}>{fmt(saasTotal)} €</div>
            <div style={css.vsUnit}>/ mois</div>
          </div>
        </div>

        {/* ── SLIDERS ── */}
        <div style={{ ...css.card, marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div style={css.sliderWrap}>
              <div style={css.sliderHead}><span>Etudiants</span><span style={css.sliderVal}>{students.toLocaleString('fr-FR')}</span></div>
              <input type="range" min={50} max={5000} step={10} value={students} onChange={e => setStudents(+e.target.value)} style={css.slider} />
            </div>
            <div style={css.sliderWrap}>
              <div style={css.sliderHead}><span>Campus</span><span style={css.sliderVal}>{campuses}</span></div>
              <input type="range" min={1} max={10} step={1} value={campuses} onChange={e => setCampuses(+e.target.value)} style={css.slider} />
            </div>
          </div>
          {/* Staff */}
          <div style={{ ...css.sliderHead, marginBottom: 6, marginTop: 8 }}>
            <span>Staff <span style={{ fontWeight: 400 }}>({totalStaff})</span></span>
            {manualStaff && <button type="button" onClick={() => setManualStaff(false)} style={css.link}>Auto</button>}
          </div>
          <div style={css.staffGrid}>
            {(Object.keys(STAFF_LABELS) as (keyof StaffState)[]).map(k => (
              <div key={k}>
                <div style={css.staffLabel}>{STAFF_LABELS[k]}</div>
                <input type="number" min={0} value={staff[k]} onChange={e => { setManualStaff(true); setStaff(s => ({ ...s, [k]: Math.max(0, +e.target.value) })); }} style={css.staffInput} />
              </div>
            ))}
          </div>
          <div style={css.summaryBar}>
            {[{ l: 'Parents', v: parents }, { l: 'Partenaires', v: partners }, { l: 'Staff', v: totalStaff }, { l: 'Total', v: totalUsers }].map(r => (
              <div key={r.l}><div style={css.summaryLabel}>{r.l}</div><div style={css.summaryVal}>{r.v.toLocaleString('fr-FR')}</div></div>
            ))}
          </div>
        </div>

        {/* ── DETAILS (collapsible) ── */}
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <button type="button" onClick={() => setShowDetails(!showDetails)} style={{ ...css.miniBtn, padding: '6px 20px', fontSize: '0.78rem' }}>
            {showDetails ? 'Masquer le detail' : 'Voir le detail des couts'} {showDetails ? '↑' : '↓'}
          </button>
        </div>

        {showDetails && (
          <div style={css.grid2}>
            {/* Zeno costs */}
            <div style={css.card}>
              <div style={css.cardTitle}>Zeno — couts reels</div>
              {zenoCosts?.items.map(item => (
                <div key={item.label} style={css.row}>
                  <span style={css.rowLabel}>{item.label}</span>
                  <span style={css.rowVal}>{fmt(item.value)} €</span>
                </div>
              ))}
              <div style={css.sep} />
              <div style={{ ...css.sliderHead, marginBottom: 4 }}>Inclus (self-hosted)</div>
              {zenoCosts?.selfHosted.map(item => (
                <div key={item.label} style={css.row}>
                  <span style={css.rowLabel}>{item.label}</span>
                  <span style={css.freeTag}>0 €</span>
                </div>
              ))}
              <div style={css.totalRow}>
                <span style={{ fontWeight: 700 }}>Total / mois</span>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: C.accent2 }}>{fmt(zenoTotal)} €</span>
              </div>
            </div>

            {/* SaaS costs */}
            <div style={css.card}>
              <div style={css.cardTitle}>
                <span>Stack SaaS equivalente</span>
                <span>
                  <button type="button" onClick={() => { const n: Record<string, boolean> = {}; Object.keys(saasEnabled).forEach(k => n[k] = true); setSaasEnabled(n); }} style={css.miniBtn}>Tout</button>
                  {' '}
                  <button type="button" onClick={() => { const n: Record<string, boolean> = {}; Object.keys(saasEnabled).forEach(k => n[k] = false); setSaasEnabled(n); }} style={css.miniBtn}>Aucun</button>
                </span>
              </div>
              {saasCosts?.items.map(item => (
                <div key={item.key} style={css.saasRow(item.enabled)}>
                  <input type="checkbox" checked={item.enabled} onChange={e => setSaasEnabled(s => ({ ...s, [item.key]: e.target.checked }))} style={{ accentColor: C.accent, cursor: 'pointer', flexShrink: 0 }} />
                  <img src={fav(item.domain)} alt="" width={16} height={16} style={{ borderRadius: 3, flexShrink: 0 }} loading="lazy" />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong style={{ fontSize: '0.82rem' }}>{item.name}</strong>
                    <span style={{ fontSize: '0.68rem', color: C.dim, marginLeft: 6 }}>{item.desc}</span>
                  </span>
                  <span style={css.rowVal}>{fmt(item.value)} €</span>
                </div>
              ))}
              <div style={css.sep} />
              <div style={{ ...css.sliderHead, marginBottom: 4 }}>Pas d'equivalent</div>
              {pricing.saasNA.map(item => (
                <div key={item.name} style={css.row}>
                  <span style={{ color: C.dim, fontSize: '0.82rem' }}>{item.name}</span>
                  <span style={css.naTag}>N/A</span>
                </div>
              ))}
              {/* Custom tools */}
              {customTools.length > 0 && (
                <>
                  <div style={css.sep} />
                  <div style={{ ...css.sliderHead, marginBottom: 4 }}>Vos outils</div>
                  {customTools.map(tool => {
                    const cost = getToolCost(tool);
                    const seats = getToolSeats(tool);
                    const roleNames = tool.roles.map(r => STAFF_LABELS[r]).join(', ');
                    return (
                      <div key={tool.id} style={{ ...css.row, gap: 8 }}>
                        <span style={{ flex: 1, fontSize: '0.82rem', color: C.text }}>
                          <strong>{tool.name}</strong>
                          {tool.mode === 'roles' && (
                            <span style={{ color: C.accent2, marginLeft: 6, fontSize: '0.68rem' }}>
                              {fmt(tool.price)} € × {seats} ({tool.roles.length > 0 ? roleNames : 'tout le staff'})
                            </span>
                          )}
                          {tool.mode === 'flat' && tool.desc && <span style={{ color: C.dim, marginLeft: 6, fontSize: '0.68rem' }}>{tool.desc}</span>}
                        </span>
                        <span style={css.rowVal}>{fmt(cost)} €</span>
                        <button type="button" onClick={() => removeCustomTool(tool.id)} style={{ background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: '0.9rem', padding: '0 4px' }}>×</button>
                      </div>
                    );
                  })}
                </>
              )}

              {/* Add custom tool */}
              {showAddTool ? (
                <div style={{ marginTop: 8, padding: '12px 14px', background: C.surface, borderRadius: 10 }}>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                    <input type="text" placeholder="Nom de l'outil" value={newTool.name} onChange={e => setNewTool(t => ({ ...t, name: e.target.value }))}
                      style={{ flex: 1, padding: '6px 10px', border: `1px solid ${C.surface3}`, borderRadius: 6, background: '#fff', fontSize: '0.8rem', outline: 'none', fontFamily: 'inherit' }} />
                    <input type="number" placeholder={newTool.mode === 'roles' ? '€/user/mois' : '€/mois'} value={newTool.price} onChange={e => setNewTool(t => ({ ...t, price: e.target.value }))}
                      style={{ width: 90, padding: '6px 10px', border: `1px solid ${C.surface3}`, borderRadius: 6, background: '#fff', fontSize: '0.8rem', outline: 'none', textAlign: 'right' as const, fontFamily: 'inherit' }} />
                  </div>
                  {/* Pricing mode */}
                  <div style={{ display: 'flex', gap: 12, marginBottom: 8 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: newTool.mode === 'flat' ? C.text : C.dim, cursor: 'pointer' }}>
                      <input type="radio" name="mode" checked={newTool.mode === 'flat'} onChange={() => setNewTool(t => ({ ...t, mode: 'flat', roles: [] }))} style={{ accentColor: C.accent }} />
                      Forfait
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: newTool.mode === 'roles' ? C.text : C.dim, cursor: 'pointer' }}>
                      <input type="radio" name="mode" checked={newTool.mode === 'roles'} onChange={() => setNewTool(t => ({ ...t, mode: 'roles' }))} style={{ accentColor: C.accent }} />
                      Par utilisateur
                    </label>
                  </div>
                  {/* Role selector */}
                  {newTool.mode === 'roles' && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const, marginBottom: 8 }}>
                      {(Object.keys(STAFF_LABELS) as (keyof StaffState)[]).map(k => {
                        const selected = newTool.roles.includes(k);
                        return (
                          <button key={k} type="button" onClick={() => {
                            setNewTool(t => ({ ...t, roles: selected ? t.roles.filter(r => r !== k) : [...t.roles, k] }));
                          }} style={{
                            padding: '3px 10px', borderRadius: 6, fontSize: '0.72rem', fontWeight: 600,
                            border: `1px solid ${selected ? C.accent2 : C.surface3}`,
                            background: selected ? C.accent : '#fff',
                            color: selected ? C.text : C.muted,
                            cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.15s',
                          }}>
                            {STAFF_LABELS[k]} ({staff[k]})
                          </button>
                        );
                      })}
                      {newTool.roles.length === 0 && (
                        <span style={{ fontSize: '0.68rem', color: C.dim, alignSelf: 'center' }}>Aucun = tout le staff ({totalStaff})</span>
                      )}
                    </div>
                  )}
                  {newTool.mode === 'flat' && (
                    <input type="text" placeholder="Description (optionnel)" value={newTool.desc} onChange={e => setNewTool(t => ({ ...t, desc: e.target.value }))}
                      style={{ width: '100%', padding: '6px 10px', border: `1px solid ${C.surface3}`, borderRadius: 6, background: '#fff', fontSize: '0.8rem', outline: 'none', fontFamily: 'inherit', marginBottom: 8 }} />
                  )}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button type="button" onClick={addCustomTool} style={{ ...css.miniBtn, background: C.accent2, color: '#fff', padding: '6px 14px' }}>Ajouter</button>
                    <button type="button" onClick={() => { setShowAddTool(false); setNewTool({ name: '', price: '', mode: 'flat', roles: [], desc: '' }); }} style={css.miniBtn}>Annuler</button>
                  </div>
                </div>
              ) : (
                <button type="button" onClick={() => setShowAddTool(true)} style={{ ...css.miniBtn, marginTop: 10, width: '100%', padding: '8px 0', fontSize: '0.78rem', textAlign: 'center' as const }}>
                  + Ajouter un outil
                </button>
              )}

              <div style={css.totalRow}>
                <span style={{ fontWeight: 700 }}>Total / mois</span>
                <span style={{ fontSize: '1.15rem', fontWeight: 800, color: C.red }}>{fmt(saasTotal)} €</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
