import { useState } from 'react';
import ScrollReveal from './ScrollReveal';

interface FAQItem { q: string; a: string; }
interface FAQProps {
  faq: { tag: string; title: string; items: FAQItem[]; };
}

export default function FAQ({ faq }: FAQProps) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section style={{ padding: '80px 0' }} id="faq">
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '0 32px' }}>
        <ScrollReveal>
          <div style={{ marginBottom: 40, textAlign: 'center' as const }}>
            <img src="/zeno-ux-agent.png" alt="Zeno" width={56} height={56} style={{ marginBottom: 12, filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.08))' }} />
            <div className="section-tag">{faq.tag}</div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1 }}>{faq.title}</h2>
          </div>
        </ScrollReveal>

        <div style={{ display: 'flex', flexDirection: 'column' as const, gap: 0 }}>
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <ScrollReveal key={i}>
                <div style={{ borderBottom: '1px solid var(--surface3)' }}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    style={{
                      width: '100%', display: 'flex', alignItems: 'center',
                      justifyContent: 'space-between', gap: 16,
                      padding: '20px 0', border: 'none', background: 'none',
                      cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left' as const,
                    }}
                  >
                    <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)' }}>
                      {item.q}
                    </span>
                    <span style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: isOpen ? 'var(--accent)' : 'var(--surface)',
                      color: isOpen ? 'var(--text)' : 'var(--muted)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.1rem', fontWeight: 300, transition: 'all 0.2s',
                      transform: isOpen ? 'rotate(45deg)' : 'none',
                    }}>
                      +
                    </span>
                  </button>
                  <div style={{
                    maxHeight: isOpen ? 200 : 0, overflow: 'hidden',
                    transition: 'max-height 0.3s ease',
                  }}>
                    <p style={{
                      fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.7,
                      paddingBottom: 20,
                    }}>
                      {item.a}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
