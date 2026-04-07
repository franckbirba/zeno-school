import { useState, useMemo } from 'react';
import ScrollReveal from './ScrollReveal';

interface PortalItem {
  id: string;
  subdomain: string;
  label: string;
  icon: string;
  color: string;
  description: string;
  url: string;
  devUrl: string;
  auth: string;
  features: string[];
}

interface PortalsData {
  tag: string;
  title: string;
  subtitle: string;
  items: PortalItem[];
}

/**
 * Compute portal URL and display domain from the current hostname.
 * - localhost / *.localhost → http://{sub}.localhost:{port}/app/
 * - *.epitools.bj          → https://{sub}.epitools.bj/app/
 * - *.epitech.africa        → https://{sub}.epitech.africa/app/
 */
function getPortalEnv() {
  if (typeof window === 'undefined') return { baseDomain: 'epitech.africa', protocol: 'https:', port: '' };
  const { hostname, protocol, port } = window.location;
  const parts = hostname.split('.');

  // localhost or *.localhost
  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    return { baseDomain: 'localhost', protocol, port: port || '5173' };
  }

  // *.epitools.bj or zeno.epitools.bj
  if (hostname.endsWith('.epitools.bj') || hostname === 'epitools.bj') {
    return { baseDomain: 'epitools.bj', protocol: 'https:', port: '' };
  }

  // *.lvh.me (dev fallback)
  if (hostname.endsWith('.lvh.me')) {
    return { baseDomain: 'lvh.me', protocol, port: port || '5173' };
  }

  // Default: use last 2 parts of hostname as base domain
  const base = parts.length >= 2 ? parts.slice(-2).join('.') : hostname;
  return { baseDomain: base, protocol: 'https:', port: '' };
}

function buildPortalUrl(subdomain: string, env: ReturnType<typeof getPortalEnv>) {
  const portSuffix = env.port ? `:${env.port}` : '';
  return `${env.protocol}//${subdomain}.${env.baseDomain}${portSuffix}/app/`;
}

function buildPortalDisplay(subdomain: string, env: ReturnType<typeof getPortalEnv>) {
  return `${subdomain}.${env.baseDomain}`;
}

const ICON_SVGS: Record<string, string> = {
  'graduation-cap': '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'user-plus': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>',
  'handshake': '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88"/><path d="m2 12 6.5 6.5a1 1 0 1 0 3-3L6 10"/><path d="m22 12-6.5 6.5a1 1 0 1 1-3-3L18 10"/><path d="M2 12 7.5 6.5a1 1 0 0 1 3 3"/><path d="m22 12-5.5-5.5a1 1 0 0 0-3 3"/>',
  'award': '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
};

// Zen graymint palette — muted, soft, harmonious with Zeno's identity
const COLOR_MAP: Record<string, {
  bg: string; text: string; border: string; gradient: string;
  glow: string; surface: string; accent: string;
}> = {
  blue: {
    bg: '#f0f4f8', text: '#5b7a9d', border: '#d4dfe9',
    gradient: 'linear-gradient(135deg, #7ba3c4, #5b7a9d)',
    glow: 'rgba(91,122,157,0.06)', surface: '#f4f7fa', accent: '#93b5d1',
  },
  green: {
    bg: '#f0f5f2', text: '#6b9a7e', border: '#c8ddd0',
    gradient: 'linear-gradient(135deg, #8db9a0, #6b9a7e)',
    glow: 'rgba(107,154,126,0.06)', surface: '#f2f7f4', accent: '#a3cfb5',
  },
  violet: {
    bg: '#f3f1f6', text: '#8b7aab', border: '#d5cfdf',
    gradient: 'linear-gradient(135deg, #a898c4, #8b7aab)',
    glow: 'rgba(139,122,171,0.06)', surface: '#f5f3f8', accent: '#beb3d4',
  },
  amber: {
    bg: '#f6f3ee', text: '#a68e5b', border: '#ddd4c2',
    gradient: 'linear-gradient(135deg, #c4ac7e, #a68e5b)',
    glow: 'rgba(166,142,91,0.06)', surface: '#f8f5f0', accent: '#d4c49e',
  },
  purple: {
    bg: '#f4f1f6', text: '#937aab', border: '#d8cfdf',
    gradient: 'linear-gradient(135deg, #b098c4, #937aab)',
    glow: 'rgba(147,122,171,0.06)', surface: '#f6f3f8', accent: '#c6b3d4',
  },
  indigo: {
    bg: '#f0f1f5', text: '#6b6e94', border: '#d0d2de',
    gradient: 'linear-gradient(135deg, #8e91b5, #6b6e94)',
    glow: 'rgba(107,110,148,0.06)', surface: '#f3f4f8', accent: '#a8aacc',
  },
};

export default function Portals({ portals }: { portals: PortalsData }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const portalEnv = useMemo(() => getPortalEnv(), []);

  if (!portals?.items?.length) return null;

  return (
    <section id="portails" style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
      {/* Decorative background elements */}
      <div style={{
        position: 'absolute', top: -120, right: -120,
        width: 400, height: 400, borderRadius: '50%',
        background: 'radial-gradient(circle, var(--accent-glow) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: -80, left: -80,
        width: 300, height: 300, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99,102,241,0.04) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', position: 'relative', zIndex: 1 }}>
        {/* Section header */}
        <ScrollReveal>
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 16px', borderRadius: 99,
              background: 'var(--accent-glow)', border: '1px solid var(--accent)',
              marginBottom: 20,
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: '50%',
                background: 'var(--accent2)',
              }} />
              <span style={{
                fontSize: '0.72rem', fontWeight: 700,
                textTransform: 'uppercase' as const, letterSpacing: 1.5,
                color: 'var(--accent2)',
              }}>
                {portals.tag}
              </span>
            </div>

            <h2 style={{
              fontSize: '2.8rem', fontWeight: 900, letterSpacing: -1.5,
              lineHeight: 1.1, marginBottom: 16, color: 'var(--text)',
            }} dangerouslySetInnerHTML={{ __html: portals.title }} />

            <p style={{
              color: 'var(--muted)', fontSize: '1.05rem',
              maxWidth: 580, margin: '0 auto', lineHeight: 1.7,
            }}>
              {portals.subtitle}
            </p>

            {/* Visual separator — 6 dots representing the 6 portals */}
            <div style={{
              display: 'flex', gap: 8, justifyContent: 'center',
              marginTop: 28,
            }}>
              {portals.items.map((portal, i) => {
                const colors = COLOR_MAP[portal.color] || COLOR_MAP.indigo;
                return (
                  <div key={portal.id} style={{
                    width: hoveredIdx === i ? 32 : 10, height: 10,
                    borderRadius: 99, background: colors.text,
                    opacity: hoveredIdx === i ? 1 : 0.25,
                    transition: 'all 0.4s cubic-bezier(0.16,1,0.3,1)',
                  }} />
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Portal cards — 3x2 grid */}
        <div className="portals-grid-resp" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 20,
        }}>
          {portals.items.map((portal, i) => {
            const colors = COLOR_MAP[portal.color] || COLOR_MAP.indigo;
            const iconSvg = ICON_SVGS[portal.icon] || ICON_SVGS.shield;
            const isHovered = hoveredIdx === i;
            const portalUrl = buildPortalUrl(portal.subdomain, portalEnv);
            const portalDisplay = buildPortalDisplay(portal.subdomain, portalEnv);

            return (
              <ScrollReveal key={portal.id} delay={i < 3 ? (i + 1) as 1 | 2 | 3 : undefined}>
                <a
                  href={portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{
                    display: 'flex', flexDirection: 'column',
                    textDecoration: 'none', color: 'inherit',
                    background: isHovered ? colors.surface : '#fff',
                    borderRadius: 24,
                    border: `1.5px solid ${isHovered ? colors.border : 'var(--surface3)'}`,
                    padding: 0,
                    overflow: 'hidden',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                    cursor: 'pointer',
                    height: '100%',
                  }}
                >
                  {/* Card top band — subtle accent bar */}
                  <div style={{
                    height: 3,
                    background: isHovered ? colors.gradient : colors.border,
                    transition: 'background 0.3s ease',
                  }} />

                  {/* Card content */}
                  <div style={{ padding: '28px 28px 24px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {/* Icon + title row */}
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
                      <div style={{
                        width: 52, height: 52, borderRadius: 14,
                        background: colors.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'background 0.3s ease',
                      }}>
                        <svg
                          width="24" height="24" viewBox="0 0 24 24" fill="none"
                          stroke={colors.text}
                          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                          dangerouslySetInnerHTML={{ __html: iconSvg }}
                        />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <h3 style={{
                          margin: '0 0 6px', fontSize: '1.15rem',
                          fontWeight: 800, letterSpacing: -0.3,
                          color: 'var(--text)',
                        }}>
                          {portal.label}
                        </h3>
                        <span style={{
                          fontSize: '0.82rem', fontWeight: 500,
                          color: '#8A928F', letterSpacing: 0,
                        }}>
                          {portalDisplay}
                        </span>
                      </div>
                    </div>

                    {/* Description */}
                    <p style={{
                      color: 'var(--muted)', fontSize: '0.88rem',
                      lineHeight: 1.65, margin: '0 0 20px',
                      flex: 1,
                    }}>
                      {portal.description}
                    </p>

                    {/* Features — clean inline list with accent bullets */}
                    <div style={{
                      display: 'flex', flexWrap: 'wrap' as const, gap: '6px 16px',
                      marginBottom: 20,
                    }}>
                      {portal.features.map((f, j) => (
                        <span key={j} style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          fontSize: '0.78rem', fontWeight: 600,
                          color: 'var(--text)', opacity: 0.75,
                        }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                            stroke={colors.text} strokeWidth="2.5"
                            strokeLinecap="round" strokeLinejoin="round"
                            style={{ flexShrink: 0, opacity: 0.5 }}>
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          {f}
                        </span>
                      ))}
                    </div>

                    {/* Footer: auth + CTA */}
                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      paddingTop: 16,
                      borderTop: `1px solid ${isHovered ? colors.border : 'var(--surface3)'}`,
                      transition: 'border-color 0.35s',
                    }}>
                      {/* Auth badge */}
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        fontSize: '0.72rem', color: 'var(--dim)', fontWeight: 500,
                      }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                        </svg>
                        {portal.auth}
                      </div>

                      {/* CTA */}
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        fontSize: '0.82rem', fontWeight: 600,
                        color: colors.text,
                        transition: 'opacity 0.3s ease',
                        opacity: isHovered ? 1 : 0.7,
                      }}>
                        Acceder
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                          stroke="currentColor" strokeWidth="2"
                          strokeLinecap="round" strokeLinejoin="round">
                          <line x1="5" y1="12" x2="19" y2="12"/>
                          <polyline points="12 5 19 12 12 19"/>
                        </svg>
                      </span>
                    </div>
                  </div>
                </a>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom summary bar */}
        <ScrollReveal>
          <div style={{
            marginTop: 48, padding: '24px 32px',
            background: 'var(--surface)', borderRadius: 20,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 40, flexWrap: 'wrap' as const,
          }}>
            {[
              { icon: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', label: 'Deploiement instantane', desc: 'Un sous-domaine par portail' },
              { icon: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', label: 'OAuth natif', desc: 'Microsoft 365 + Google' },
              { icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', label: 'Isolation totale', desc: 'Chaque portail est etanche' },
            ].map((item, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: 'var(--accent-glow)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                    stroke="var(--accent2)" strokeWidth="2"
                    strokeLinecap="round" strokeLinejoin="round"
                    dangerouslySetInnerHTML={{ __html: item.icon }} />
                </div>
                <div>
                  <div style={{
                    fontSize: '0.82rem', fontWeight: 700, color: 'var(--text)',
                  }}>
                    {item.label}
                  </div>
                  <div style={{
                    fontSize: '0.72rem', color: 'var(--dim)',
                  }}>
                    {item.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollReveal>
      </div>

      <style>{`
        .portals-grid-resp > div { height: 100%; }
        @media (max-width: 1000px) {
          .portals-grid-resp { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          .portals-grid-resp { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </section>
  );
}
