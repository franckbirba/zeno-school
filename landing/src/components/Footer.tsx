import { ZenoLogoMini } from '@ui/ZenoLogo';

interface FooterProps { tagline: string; techLink?: string; }

export default function Footer({ tagline, techLink }: FooterProps) {
  return (
    <footer style={{ padding: '48px 0', borderTop: '1px solid var(--surface3)' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', textAlign: 'center' as const }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
          <ZenoLogoMini size={24} />
          <span style={{ fontWeight: 700, fontSize: '1rem' }}>Zeno</span>
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--dim)', marginBottom: 8 }} dangerouslySetInnerHTML={{ __html: tagline }} />
        {techLink && (
          <p style={{ fontSize: '0.82rem', marginBottom: 8 }}>
            <a href={techLink} className="nav-link" style={{ color: 'var(--accent2)', fontWeight: 500 }}>
              Vous etes developpeur ? Voir la page technique &rarr;
            </a>
          </p>
        )}
        <p style={{ fontSize: '0.72rem', color: 'var(--dim)', letterSpacing: 0.5 }}>Built in Abidjan</p>
      </div>
    </footer>
  );
}
