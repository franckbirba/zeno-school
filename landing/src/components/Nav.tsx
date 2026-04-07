import { ZenoLogoMini } from '@ui/ZenoLogo';
import { Button } from '@ui/Button';

interface NavLink { label: string; href: string; }

interface NavProps {
  techLink?: boolean;
  links?: NavLink[];
}

const DEFAULT_LINKS: NavLink[] = [
  { label: 'Portails', href: '#portails' },
  { label: 'Modules', href: '#features' },
  { label: 'Galerie', href: '#gallery' },
  { label: 'Gains', href: '#cost' },
];

export default function Nav({ techLink = true, links }: NavProps) {
  const navLinks = links || DEFAULT_LINKS;

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(255,255,255,0.85)',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--surface3)',
    }}>
      <div style={{
        maxWidth: 1200, margin: '0 auto', padding: '0 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64,
      }}>
        <a href="/" style={{
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: '1.4rem', fontWeight: 800, letterSpacing: -0.5,
          color: 'var(--text)', textDecoration: 'none',
        }}>
          <ZenoLogoMini size={32} />
          <span>Zeno</span>
        </a>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          {navLinks.map((link, i) => (
            <a key={i} href={link.href} className="nav-link">{link.label}</a>
          ))}
          {techLink && <a href="/tech" className="nav-link nav-tech">Tech & Devs</a>}
          <Button variant="primary-solid" size="sm" onClick={() => { window.location.href = '/app/'; }}>
            Connexion
          </Button>
        </div>
      </div>
    </nav>
  );
}
