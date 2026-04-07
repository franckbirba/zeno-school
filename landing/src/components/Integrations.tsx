import ScrollReveal from './ScrollReveal';

interface Integration { name: string; type: string; url: string; fav: string; }
interface IntegrationsProps { integrations: Integration[]; }

export default function Integrations({ integrations }: IntegrationsProps) {
  return (
    <section style={{ padding: '24px 0 48px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
        <ScrollReveal>
          <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 8, justifyContent: 'center' }}>
            {integrations.map((int, i) => (
              <a key={i} href={int.url} target="_blank" rel="noopener noreferrer" className="int-pill">
                <img
                  src={`https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=http://${int.fav}`}
                  alt={int.name} width={20} height={20}
                />
                {int.name}
              </a>
            ))}
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
