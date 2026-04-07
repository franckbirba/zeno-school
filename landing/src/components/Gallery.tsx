import { useState, useEffect, useRef, useCallback } from 'react';

interface Slide {
  img: string;
  alt: string;
  cat?: string;
  catLabel?: string;
  title: string;
  desc: string;
  hl?: string | null;
}

interface ExtraScreen {
  img: string;
  alt: string;
  title: string;
  desc: string;
}

interface GalleryProps {
  slides: Slide[];
  extraScreens: ExtraScreen[];
}

const CAT_COLORS: Record<string, { bg: string; text: string }> = {
  staff: { bg: 'rgba(173,216,206,0.15)', text: 'var(--accent2)' },
  candidat: { bg: 'rgba(6,182,212,0.1)', text: '#0891b2' },
  campus: { bg: 'rgba(16,185,129,0.1)', text: '#059669' },
};

const ZENO_AVATARS = [
  { src: '/zeno-ux-agent.png', name: 'Designer' },
  { src: '/zeno-backend-profile.png', name: 'Backend' },
  { src: '/zeno-fullstack-profile.png', name: 'Fullstack' },
  { src: '/zeno-devops-profile.png', name: 'DevOps' },
  { src: '/zeno-qa-profile.png', name: 'QA' },
  { src: '/zeno-qa-profile2.png', name: 'Testeur' },
  { src: '/zeno-cybersec-profile.png', name: 'Cybersec' },
];

export default function Gallery({ slides, extraScreens }: GalleryProps) {
  const allSlides: Slide[] = [
    ...slides,
    ...extraScreens.map(s => ({
      img: s.img, alt: s.alt, title: s.title, desc: s.desc,
      cat: 'staff', catLabel: 'Ecran', hl: null,
    })),
  ];

  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [lbIndex, setLbIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = allSlides.length;

  const go = useCallback((dir: 1 | -1) => {
    setCurrent(p => (p + dir + total) % total);
  }, [total]);

  useEffect(() => {
    if (paused) { if (intervalRef.current) clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => go(1), 6000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [paused, go]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (lightbox) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [go, lightbox]);

  useEffect(() => {
    if (!lightbox) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowLeft') setLbIndex(p => (p - 1 + total) % total);
      if (e.key === 'ArrowRight') setLbIndex(p => (p + 1) % total);
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', handler); document.body.style.overflow = ''; };
  }, [lightbox, total]);

  useEffect(() => {
    if (lightbox && allSlides[lbIndex]) setLightbox({ src: `/${allSlides[lbIndex].img}`, alt: allSlides[lbIndex].alt });
  }, [lbIndex]);

  const openLightbox = (idx: number) => {
    setLbIndex(idx);
    setLightbox({ src: `/${allSlides[idx].img}`, alt: allSlides[idx].alt });
  };

  const slide = allSlides[current];
  const cat = CAT_COLORS[slide.cat || 'staff'] || CAT_COLORS.staff;

  const onTouchStart = (e: React.TouchEvent) => { touchRef.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const diff = e.changedTouches[0].clientX - touchRef.current;
    if (Math.abs(diff) > 50) go(diff < 0 ? 1 : -1);
  };

  return (
    <section id="gallery" style={{ padding: '80px 0' }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <span style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, letterSpacing: 1.5, textTransform: 'uppercase' as const, color: 'var(--accent2)', marginBottom: 12 }}>
            Captures d'ecran
          </span>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: -1, color: 'var(--text)', margin: 0 }}>
            Ce que vos equipes voient au quotidien
          </h2>
        </div>

        {/* Slider — fixed height, side-by-side, screenshot contain */}
        <div
          style={{
            display: 'flex', gap: 0, background: 'var(--surface)', borderRadius: 16,
            overflow: 'hidden', border: '1px solid var(--surface3)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.06)',
            height: 480, position: 'relative',
          }}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
        >
          {/* Image — 60%, contain (no crop), fixed height */}
          <div
            style={{
              flex: '0 0 60%', cursor: 'pointer', overflow: 'hidden',
              background: 'linear-gradient(135deg, #f0f4f3 0%, #e8eeed 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              height: '100%',
            }}
            onClick={() => openLightbox(current)}
          >
            <img
              src={`/${slide.img}`} alt={slide.alt}
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', padding: 8 }}
              loading="lazy"
            />
          </div>

          {/* Prev/Next buttons — absolute, always visible */}
          <button type="button" onClick={() => go(-1)} aria-label="Previous"
            style={{
              position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 5,
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)',
              border: '1px solid var(--surface3)', color: 'var(--text)', fontSize: '1.1rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)', transition: 'all 0.2s',
            }}>&#8592;</button>
          <button type="button" onClick={() => go(1)} aria-label="Next"
            style={{
              position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', zIndex: 5,
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(8px)',
              border: '1px solid var(--surface3)', color: 'var(--text)', fontSize: '1.1rem',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)', transition: 'all 0.2s',
            }}>&#8594;</button>

          {/* Text — 40% with mascot */}
          <div style={{ flex: '0 0 40%', padding: '28px 24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Mascot + content */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
              {/* Mascot avatar — different character per slide */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                <img src={ZENO_AVATARS[current % ZENO_AVATARS.length].src} alt="Zeno" width={40} height={40} style={{ objectFit: 'contain' }} />
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--dim)' }}>Zeno {ZENO_AVATARS[current % ZENO_AVATARS.length].name}</span>
              </div>

              {slide.catLabel && (
                <span style={{
                  display: 'inline-block', alignSelf: 'flex-start',
                  fontSize: '0.68rem', fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' as const,
                  padding: '3px 10px', borderRadius: 100, background: cat.bg, color: cat.text,
                }}>
                  {slide.catLabel}
                </span>
              )}
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--text)', lineHeight: 1.3, letterSpacing: -0.3 }}>
                {slide.title}
              </h3>
              <p style={{ margin: 0, fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--muted)' }}>
                {slide.desc}
              </p>
              {slide.hl && (
                <span style={{
                  display: 'inline-block', alignSelf: 'flex-start',
                  fontSize: '0.75rem', fontWeight: 600, padding: '4px 12px', borderRadius: 100,
                  background: 'var(--accent-glow, rgba(173,216,206,0.2))',
                  border: '1px solid var(--green-border, rgba(173,216,206,0.4))',
                  color: 'var(--accent2)',
                }}>
                  {slide.hl}
                </span>
              )}
            </div>

            {/* Counter + progress — pinned to bottom */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 16 }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--dim)', fontVariantNumeric: 'tabular-nums' }}>
                {current + 1} / {total}
              </span>
              <div style={{ flex: 1, height: 3, background: 'var(--surface3)', borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--accent)', width: `${((current + 1) / total) * 100}%`, transition: 'width 0.3s', borderRadius: 2 }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setLightbox(null)}>
          <button type="button" onClick={() => setLightbox(null)} aria-label="Close"
            style={{ position: 'absolute', top: 20, right: 20, background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 40, height: 40, color: '#fff', fontSize: '1.2rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            &#10005;
          </button>
          <button type="button" onClick={e => { e.stopPropagation(); setLbIndex(p => (p - 1 + total) % total); }} aria-label="Previous"
            style={{ position: 'absolute', left: 20, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 48, height: 48, color: '#fff', fontSize: '1.3rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            &#8592;
          </button>
          <img src={lightbox.src} alt={lightbox.alt} onClick={e => e.stopPropagation()}
            style={{ maxWidth: '90vw', maxHeight: '90vh', objectFit: 'contain', borderRadius: 8 }} />
          <button type="button" onClick={e => { e.stopPropagation(); setLbIndex(p => (p + 1) % total); }} aria-label="Next"
            style={{ position: 'absolute', right: 20, top: '50%', transform: 'translateY(-50%)', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 48, height: 48, color: '#fff', fontSize: '1.3rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            &#8594;
          </button>
          <span style={{ position: 'absolute', bottom: 20, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.6)', fontSize: '0.85rem', fontVariantNumeric: 'tabular-nums' }}>
            {lbIndex + 1} / {total}
          </span>
        </div>
      )}
    </section>
  );
}
