import ScrollReveal from './ScrollReveal';

interface StatsProps {
  stats: { value: string; label: string }[];
}

export default function Stats({ stats }: StatsProps) {
  return (
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
      <div className="stats-grid-resp" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
        {stats.map((stat, i) => (
          <ScrollReveal key={i} delay={i < 3 ? (i + 1) as 1 | 2 | 3 : undefined}>
            <div
              className="stat-item"
              style={{
                borderBottom: '1px solid var(--surface3)',
                ...(i < stats.length - 1 ? { borderRight: '1px solid var(--surface3)' } : {}),
              }}
            >
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
