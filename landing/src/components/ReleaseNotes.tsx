import { Badge } from '@ui/Badge';
import ScrollReveal from './ScrollReveal';

interface ReleaseItem { title: string; desc: string; }
interface Release { version: string; badge: string; badgeColor: string; items: ReleaseItem[]; }
interface RoadmapItem { title: string; desc: string; effort: string; }
interface ReleaseNotesProps {
  releaseNotes: { tag: string; title: string; subtitle: string; releases: Release[]; };
  roadmap?: RoadmapItem[];
  limits?: any[];
}

const BADGE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  green: { bg: 'rgba(173,216,206,0.15)', text: 'var(--accent2)', dot: 'var(--accent)' },
  blue: { bg: 'rgba(59,130,246,0.08)', text: 'var(--blue)', dot: 'var(--blue)' },
};

export default function ReleaseNotes({ releaseNotes, roadmap }: ReleaseNotesProps) {
  return (
    <section style={{ padding: '80px 0' }} id="release-notes">
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
        <ScrollReveal>
          <div style={{ marginBottom: 48 }}>
            <img src="/zeno-backend-profile.png" alt="Zeno" width={52} height={52} style={{ marginBottom: 8, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }} />
            <div className="section-tag">{releaseNotes.tag}</div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1, marginBottom: 12 }} dangerouslySetInnerHTML={{ __html: releaseNotes.title }} />
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem' }}>{releaseNotes.subtitle}</p>
          </div>
        </ScrollReveal>

        {/* Timeline */}
        <div style={{ position: 'relative', paddingLeft: 32 }}>
          {/* Vertical line */}
          <div style={{
            position: 'absolute', left: 7, top: 8, bottom: 0,
            width: 2, background: 'var(--surface3)',
          }} />

          {releaseNotes.releases.map((release, i) => {
            const colors = BADGE_COLORS[release.badgeColor] || BADGE_COLORS.green;
            const isFirst = i === 0;

            return (
              <ScrollReveal key={i}>
                <div style={{ position: 'relative', paddingBottom: 40 }}>
                  {/* Timeline dot */}
                  <div style={{
                    position: 'absolute', left: -29, top: 8,
                    width: isFirst ? 14 : 10, height: isFirst ? 14 : 10,
                    borderRadius: '50%', background: colors.dot,
                    border: '3px solid var(--bg)',
                    boxShadow: isFirst ? `0 0 0 3px ${colors.bg}` : 'none',
                    marginTop: isFirst ? -2 : 0,
                  }} />

                  {/* Version header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <span style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text)' }}>
                      {release.version}
                    </span>
                    <span style={{
                      fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase' as const,
                      letterSpacing: 0.5, padding: '3px 10px', borderRadius: 100,
                      background: colors.bg, color: colors.text,
                    }}>
                      {release.badge}
                    </span>
                  </div>

                  {/* Items grid */}
                  <div className="release-grid-resp" style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 24px',
                  }}>
                    {release.items.map((item, ii) => (
                      <div key={ii} style={{ padding: '10px 0' }}>
                        <strong style={{
                          fontSize: '0.88rem', display: 'block', marginBottom: 4,
                          color: 'var(--text)',
                        }}>
                          {item.title}
                        </strong>
                        <p style={{ fontSize: '0.82rem', color: 'var(--muted)', lineHeight: 1.55 }}>
                          {item.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Roadmap */}
        {roadmap && roadmap.length > 0 && (
          <ScrollReveal>
            <div style={{
              marginTop: 24, padding: '24px 28px',
              background: 'var(--surface)', borderRadius: 16,
            }}>
              <h3 style={{
                fontSize: '1rem', fontWeight: 700, color: 'var(--accent2)',
                marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8,
              }}>
                <span style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: 'var(--accent)', display: 'inline-block',
                }} />
                Ce qu'on construit ensuite
              </h3>
              {roadmap.map((r, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 12, padding: '10px 0',
                  borderBottom: i < roadmap.length - 1 ? '1px solid var(--surface3)' : 'none',
                }}>
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, padding: '2px 8px',
                    borderRadius: 6, background: 'var(--surface2)', color: 'var(--accent2)',
                    whiteSpace: 'nowrap' as const, marginTop: 2,
                  }}>
                    {r.effort}
                  </span>
                  <div>
                    <strong style={{ fontSize: '0.85rem', display: 'block', marginBottom: 2 }}>{r.title}</strong>
                    <p style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.5 }}>{r.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
}
