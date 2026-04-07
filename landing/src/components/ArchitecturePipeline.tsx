import ScrollReveal from './ScrollReveal';

interface PipelineStep { num: string; title: string; desc: string; }
interface ArchitecturePipelineProps { story: string; pipeline: PipelineStep[]; }

export default function ArchitecturePipeline({ story, pipeline }: ArchitecturePipelineProps) {
  return (
    <section style={{ padding: '80px 0' }} id="architecture">
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
        <ScrollReveal>
          <div style={{ marginBottom: 48 }}>
            <div className="section-tag">Extensibilite</div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1, marginBottom: 12 }}>
              Un nouveau module ?<br />
              <span style={{ color: 'var(--accent2)' }}>Quelques jours, pas quelques mois.</span>
            </h2>
          </div>
        </ScrollReveal>
        <ScrollReveal>
          <div
            style={{ maxWidth: 740, fontSize: '1.1rem', color: 'var(--muted)', lineHeight: 1.8, marginBottom: 48, borderLeft: '2px solid var(--surface3)', paddingLeft: 24 }}
            dangerouslySetInnerHTML={{ __html: story }}
          />
        </ScrollReveal>
        <div className="pipe-grid-resp" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 0, position: 'relative' }}>
          <div style={{ position: 'absolute', top: 28, left: '10%', right: '10%', height: 1, background: 'var(--surface3)', zIndex: 0 }} />
          {pipeline.map((step, i) => (
            <ScrollReveal key={i} delay={i < 3 ? (i + 1) as 1 | 2 | 3 : undefined}>
              <div className="pipe-step" style={{ textAlign: 'center' as const, position: 'relative', zIndex: 1 }}>
                <div className="pipe-circle">
                  {step.num === 'check' ? '\u2713' : step.num}
                </div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 4 }}>{step.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--dim)', padding: '0 8px' }}>{step.desc}</div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Dev teaser — terminal style */}
        <ScrollReveal>
          <div style={{ marginTop: 48 }}>
            <div style={{
              background: '#0f1210', borderRadius: 14, overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.15)',
            }}>
              {/* Terminal title bar */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '10px 16px', background: '#1a1f1c',
              }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ef4444' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981' }} />
                <span style={{ fontSize: '0.68rem', color: '#5a6e64', marginLeft: 8, fontFamily: "'SF Mono', 'Fira Code', monospace" }}>
                  zeno — claude code
                </span>
              </div>
              {/* Terminal body */}
              <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' as const, gap: 16 }}>
                <div>
                  <div style={{ fontFamily: "'SF Mono', 'Fira Code', 'Consolas', monospace", fontSize: '0.88rem', lineHeight: 1.8 }}>
                    <span style={{ color: '#5a9e8f' }}>~/zeno</span>
                    <span style={{ color: '#5a6e64' }}> $ </span>
                    <span style={{ color: '#ADD8CE' }}>claude</span>
                    <span style={{ color: '#e8f0ec' }}> /new-module contrats-rh</span>
                    <span style={{ display: 'inline-block', width: 8, height: 16, background: '#ADD8CE', marginLeft: 4, verticalAlign: 'middle', animation: 'blink 1.2s step-end infinite' }} />
                  </div>
                  <div style={{ fontFamily: "'SF Mono', 'Fira Code', monospace", fontSize: '0.78rem', color: '#5a6e64', marginTop: 4 }}>
                    # 3 fichiers. 1 commande. En prod dans la journée.
                  </div>
                </div>
                <a href="/tech" style={{
                  fontSize: '0.8rem', fontWeight: 600, color: '#ADD8CE',
                  textDecoration: 'none', padding: '6px 16px', borderRadius: 8,
                  border: '1px solid #2a3630', whiteSpace: 'nowrap' as const,
                  transition: 'all 0.2s',
                }}>
                  Page technique →
                </a>
              </div>
            </div>
          </div>
          <style>{`@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }`}</style>
        </ScrollReveal>
      </div>
    </section>
  );
}
