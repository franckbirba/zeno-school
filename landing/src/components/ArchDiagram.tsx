interface Layer {
  name: string;
  items: string[];
}

interface ArchDiagramProps {
  layers: Layer[];
}

const ACCENT = '#5a9e8f';
const ACCENT_BG = '#ADD8CE';
const SURFACE = '#F3F6F5';
const BORDER = '#E8EDEB';
const TEXT = '#1a1a2e';
const MUTED = '#5a6478';

// Map tech names to their favicon domains
const LOGO_DOMAINS: Record<string, string> = {
  'React 19.2': 'react.dev',
  'Vite 7.2': 'vite.dev',
  'Zustand 5.0': 'zustand-demo.pmnd.rs',
  'Tailwind CSS 3.4': 'tailwindcss.com',
  'React Router 7.10': 'reactrouter.com',
  'Lucide Icons': 'lucide.dev',
  'Socket.io Client': 'socket.io',
  'React Flow': 'reactflow.dev',
  'Node.js 22': 'nodejs.org',
  'Express 4.21': 'expressjs.com',
  'Mongoose 8': 'mongoosejs.com',
  'BullMQ': 'bullmq.io',
  'Passport.js': 'passportjs.org',
  'JWT': 'jwt.io',
  'MongoDB 8': 'mongodb.com',
  'Redis 7': 'redis.io',
  'MinIO S3': 'min.io',
  'PostgreSQL (Permify)': 'postgresql.org',
  'Docker Compose': 'docker.com',
  'Traefik 3': 'traefik.io',
  'Nginx': 'nginx.org',
  'Dozzle': 'dozzle.dev',
  'DocuSeal': 'docuseal.co',
  'Bull Board': 'bullmq.io',
  'Permify (ReBAC)': 'permify.co',
  'OAuth 2.0 (Google + Microsoft)': 'oauth.net',
  'Helmet': 'npmjs.com',
  'Rate Limiting': 'expressjs.com',
  'CORS': 'expressjs.com',
  'Sarbacane': 'sarbacane.com',
  'Resend': 'resend.com',
  'Mailchimp': 'mailchimp.com',
  'WhatsApp Cloud API': 'business.whatsapp.com',
  'GA4 Data API': 'analytics.google.com',
  'Metricool': 'metricool.com',
};

const fav = (domain: string) =>
  `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=http://${domain}`;

function Chip({ x, y, label }: { x: number; y: number; label: string }) {
  const domain = LOGO_DOMAINS[label];
  const hasLogo = !!domain;
  const pad = hasLogo ? 24 : 10;
  const w = Math.max(label.length * 6.8 + pad + 16, 80);
  return (
    <g>
      <rect x={x} y={y} width={w} height={26} rx={6} fill="#fff" stroke={BORDER} strokeWidth={1} />
      {hasLogo && (
        <image href={fav(domain)} x={x + 6} y={y + 5} width={16} height={16} style={{ borderRadius: 3 }} />
      )}
      <text x={x + (hasLogo ? 26 : w / 2)} y={y + 17} textAnchor={hasLogo ? 'start' : 'middle'} fontSize={10} fontWeight={500} fill={TEXT}>
        {label}
      </text>
    </g>
  );
}

function LayerBox({ x, y, w, h, title, items, accent = false }: {
  x: number; y: number; w: number; h: number;
  title: string; items: string[]; accent?: boolean;
}) {
  const chipRows: { label: string; cx: number; cy: number }[] = [];
  let cx = 16;
  let cy = 36;
  for (const item of items) {
    const domain = LOGO_DOMAINS[item];
    const pad = domain ? 24 : 10;
    const chipW = Math.max(item.length * 6.8 + pad + 16, 80);
    if (cx + chipW > w - 16) {
      cx = 16;
      cy += 32;
    }
    chipRows.push({ label: item, cx, cy });
    cx += chipW + 8;
  }

  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={12} fill={accent ? ACCENT_BG : SURFACE} stroke={accent ? ACCENT : BORDER} strokeWidth={1.5} />
      <text x={x + 16} y={y + 22} fontSize={13} fontWeight={700} fill={accent ? TEXT : ACCENT}>
        {title}
      </text>
      {chipRows.map((c, i) => (
        <Chip key={i} x={x + c.cx} y={y + c.cy} label={c.label} />
      ))}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, label }: { x1: number; y1: number; x2: number; y2: number; label?: string }) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={BORDER} strokeWidth={1.5} markerEnd="url(#arrowhead)" />
      {label && (
        <>
          <rect x={mx - label.length * 3.5 - 6} y={my - 9} width={label.length * 7 + 12} height={18} rx={4} fill="#fff" />
          <text x={mx} y={my + 4} textAnchor="middle" fontSize={9} fontWeight={600} fill={MUTED}>{label}</text>
        </>
      )}
    </g>
  );
}

export default function ArchDiagram({ layers }: ArchDiagramProps) {
  const byName = (n: string) => layers.find(l => l.name === n) || { name: n, items: [] };
  const byNameAny = (...names: string[]) => {
    for (const n of names) {
      const found = layers.find(l => l.name === n);
      if (found) return found;
    }
    return { name: names[0], items: [] };
  };
  const frontend = byName('Frontend');
  const backend = byName('Backend');
  const data = byName('Data');
  const infra = byName('Infrastructure');
  const security = byNameAny('Sécurité', 'Securite');
  const integrations = byName('Integrations');

  return (
    <svg viewBox="0 0 960 520" style={{ width: '100%', height: 'auto', fontFamily: "'Inter', system-ui, sans-serif" }}>
      <defs>
        <marker id="arrowhead" markerWidth={8} markerHeight={6} refX={7} refY={3} orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill={BORDER} />
        </marker>
      </defs>

      {/* Zeno logo */}
      <circle cx={46} cy={46} r={32} fill={ACCENT_BG} />
      <image href="/zeno-new-logo.png" x={22} y={22} width={48} height={48} />

      {/* Frontend - top center */}
      <LayerBox x={180} y={10} w={580} h={140} title={frontend.name} items={frontend.items} accent />

      {/* Arrow: Frontend → Backend */}
      <Arrow x1={450} y1={150} x2={450} y2={195} label="HTTP / API" />

      {/* Socket.io badge */}
      <g>
        <rect x={480} y={185} width={72} height={18} rx={4} fill={ACCENT_BG} />
        <text x={516} y={197} textAnchor="middle" fontSize={9} fontWeight={600} fill={ACCENT}>Socket.io</text>
      </g>

      {/* Infrastructure - left */}
      <LayerBox x={0} y={210} w={170} h={240} title={infra.name} items={infra.items} />

      {/* Backend - center */}
      <LayerBox x={190} y={210} w={390} h={130} title={backend.name} items={backend.items} />

      {/* Security - right */}
      <LayerBox x={600} y={210} w={350} h={140} title={security.name} items={security.items} />

      {/* Arrow: Backend → Data */}
      <Arrow x1={380} y1={340} x2={380} y2={370} />

      {/* Arrow: Infra → Backend */}
      <Arrow x1={170} y1={290} x2={190} y2={270} />

      {/* Data - bottom center */}
      <LayerBox x={190} y={380} w={390} h={100} title={data.name} items={data.items} />

      {/* Integrations - bottom right */}
      <LayerBox x={600} y={370} w={350} h={140} title={integrations.name} items={integrations.items} />

      {/* Arrow: Backend → Security */}
      <Arrow x1={580} y1={270} x2={600} y2={270} />

      {/* Arrow: Backend → Integrations */}
      <Arrow x1={580} y1={310} x2={680} y2={370} />
    </svg>
  );
}
