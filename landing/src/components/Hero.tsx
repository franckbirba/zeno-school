import { ZenoLogoMini } from '@ui/ZenoLogo';
import { Button } from '@ui/Button';
import ScrollReveal from './ScrollReveal';

interface HeroProps {
  badge: string;
  titleLine1: string;
  titleGradient: string;
  subtitle: string;
  punch: string;
  proofItems: string[];
}

export default function Hero({ badge, titleLine1, titleGradient, subtitle, proofItems }: HeroProps) {
  return (
    <section style={{ paddingTop: 64 }} id="hero">
      <div style={{
        background: 'var(--accent)', padding: '80px 0 60px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.1)' }} />
        <div style={{ position: 'absolute', bottom: -40, left: '30%', width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div className="hero-grid-resp" style={{
          maxWidth: 1200, margin: '0 auto', padding: '0 32px',
          display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 60,
          alignItems: 'center', position: 'relative', zIndex: 1,
        }}>
          <img src="/zeno-new-logo.png" alt="Zeno" width={200} height={200} style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.1))', borderRadius: 24 }} />
          <div>
            <h1 style={{ fontSize: '3.2rem', fontWeight: 900, letterSpacing: -2, lineHeight: 1.05, marginBottom: 16, color: 'var(--text)' }}>
              {titleLine1}<br />
              <span style={{ color: 'var(--text)' }}>{titleGradient}</span>
            </h1>
            <p style={{ color: 'var(--text)', fontSize: '1.05rem', maxWidth: 520, marginBottom: 28, lineHeight: 1.6, opacity: 0.75 }}>
              {subtitle}
            </p>
            <Button variant="primary-solid" size="lg" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
              Decouvrir les modules
            </Button>
          </div>
        </div>
      </div>
      {proofItems.length > 0 && (
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 32px' }}>
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' as const }}>
            {proofItems.map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: 'var(--muted)', fontWeight: 500 }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
