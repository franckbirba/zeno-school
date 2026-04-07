import { useState } from 'react';
import { Heading } from '@ui/Typography';
import ScrollReveal from './ScrollReveal';
import {
  LayoutGrid, BarChart3, CheckSquare, FileText, Zap, Users,
  GraduationCap, AlertTriangle, Calendar, Globe,
  DollarSign, Users2, Home, BarChart, Shield,
  Mail, MessageSquare, Trophy, Download,
} from 'lucide-react';

interface FeatureItem { t: string; h: string; d: string; b: string; svg?: string; }
interface Domain { num: string; title: string; tagline: string; items: FeatureItem[]; }
interface FeaturesProps {
  features: { tag: string; title: string; subtitle: string; tabs: string[]; domains: Domain[]; manifesto: string; };
}

const favUrl = (d: string) => `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=http://${d}`;

const SAAS_DOMAINS: Record<string, string> = {
  'Google Sheets': 'sheets.google.com', 'Fillout': 'fillout.com',
  'Google Analytics': 'analytics.google.com', 'Excel': 'microsoft.com',
  'Coderbyte': 'coderbyte.com', 'Formbricks': 'formbricks.com',
  'Make': 'make.com', 'Zapier': 'zapier.com',
  'Notion': 'notion.so', 'Monday': 'monday.com',
  'PandaDoc': 'pandadoc.com', 'Brevo': 'brevo.com',
  'Lemlist': 'lemlist.com', 'WhatsApp perso': 'whatsapp.com',
  'Calendly': 'calendly.com',
};

function ReplaceBadge({ text }: { text: string }) {
  if (!text.startsWith('Remplace')) return <span style={{ color: 'var(--dim)', fontSize: '0.72rem', fontWeight: 600, marginTop: 12, display: 'block' }}>{text}</span>;
  const names = text.replace('Remplace : ', '').split(' + ').map(s => s.trim());
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, flexWrap: 'wrap' as const }}>
      <span style={{ fontSize: '0.68rem', color: 'var(--dim)', fontWeight: 500 }}>Remplace</span>
      {names.map((name, i) => {
        const domain = SAAS_DOMAINS[name];
        return (
          <span key={i} style={{
            display: 'inline-flex', alignItems: 'center', gap: 4,
            padding: '2px 8px', borderRadius: 6, background: 'var(--surface2)',
            fontSize: '0.7rem', fontWeight: 600, color: 'var(--muted)',
          }}>
            {domain && <img src={favUrl(domain)} alt="" width={14} height={14} style={{ borderRadius: 3 }} loading="lazy" />}
            {name}
          </span>
        );
      })}
    </div>
  );
}

const ICONS: Record<string, any> = {
  grid: LayoutGrid, chart: BarChart3, 'check-square': CheckSquare, form: FileText,
  automation: Zap, users: Users, school: GraduationCap, alert: AlertTriangle,
  calendar: Calendar, globe: Globe, dollar: DollarSign, users2: Users2,
  home: Home, 'bar-chart': BarChart, shield: Shield, mail: Mail,
  message: MessageSquare, trophy: Trophy, download: Download,
};

const TAB_ICONS: Record<string, any> = {
  Recruter: Users, Former: GraduationCap, Piloter: BarChart3, Connecter: MessageSquare,
};

export default function Features({ features: f }: FeaturesProps) {
  const [active, setActive] = useState(0);

  return (
    <section style={{ padding: '80px 0' }} id="features">
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
        <ScrollReveal>
          <div style={{ marginBottom: 32 }}>
            <img src="/zeno-fullstack-profile.png" alt="Zeno" width={52} height={52} style={{ marginBottom: 8, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }} />
            <div className="section-tag">{f.tag}</div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1, marginBottom: 8 }} dangerouslySetInnerHTML={{ __html: f.title }} />
            <p style={{ color: 'var(--muted)', fontSize: '1rem', maxWidth: 600 }}>{f.subtitle}</p>
          </div>
        </ScrollReveal>

        {/* Tabs — pill style with icons */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 32, flexWrap: 'wrap' as const }}>
          {f.tabs.map((tab, i) => {
            const isActive = i === active;
            const TabIcon = TAB_ICONS[tab];
            return (
              <button key={i} type="button" onClick={() => setActive(i)} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px',
                border: 'none', borderRadius: 10,
                background: isActive ? 'var(--accent)' : 'var(--surface)',
                color: isActive ? 'var(--text)' : 'var(--muted)',
                fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.2s', fontFamily: 'inherit',
              }}>
                {TabIcon && <TabIcon size={16} />}
                {tab}
              </button>
            );
          })}
        </div>

        {/* Domain panels */}
        {f.domains.map((dom, di) => (
          <div key={di} style={{ display: di === active ? 'block' : 'none' }}>
            <ScrollReveal>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginBottom: 28 }}>
                <span style={{
                  fontSize: '3.5rem', fontWeight: 900, lineHeight: 1,
                  color: 'var(--accent)', letterSpacing: -3, opacity: 0.5,
                }}>{dom.num}</span>
                <div>
                  <Heading level={3} style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: -0.3, marginBottom: 4 }}>
                    {dom.title}
                  </Heading>
                  <p style={{ color: 'var(--muted)', fontSize: '0.88rem', lineHeight: 1.5, margin: 0 }}>{dom.tagline}</p>
                </div>
              </div>
            </ScrollReveal>

            {/* Feature cards grid */}
            <div className="feat-grid-resp" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {dom.items.map((item, ii) => {
                const Icon = item.svg ? ICONS[item.svg] : null;
                return (
                  <div key={ii} className="feat-item" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      {Icon && (
                        <div style={{
                          width: 30, height: 30, borderRadius: 8,
                          background: 'var(--accent-glow)', display: 'flex',
                          alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}>
                          <Icon size={15} color="var(--accent2)" />
                        </div>
                      )}
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>{item.t}</h4>
                    </div>
                    <p style={{ fontSize: '0.84rem', color: 'var(--accent2)', fontWeight: 600, marginBottom: 8, fontStyle: 'italic', lineHeight: 1.4 }}>{item.h}</p>
                    <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.55 }}>{item.d}</p>
                    <ReplaceBadge text={item.b} />
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Manifesto */}
        <div style={{ borderTop: '1px solid var(--surface3)', padding: '32px 0 0', marginTop: 24 }}>
          <p style={{ fontSize: '1.05rem', color: 'var(--muted)', lineHeight: 1.8 }}>
            <span dangerouslySetInnerHTML={{ __html: f.manifesto }} />
          </p>
        </div>
      </div>
    </section>
  );
}
