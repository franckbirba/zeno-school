import { useState, useEffect, useRef } from 'react';

const ZENOS = [
  { src: '/zeno-fullstack-profile.png', size: 70 },
  { src: '/zeno-cybersec-profile.png', size: 58 },
  { src: '/zeno-qa-profile.png', size: 64 },
  { src: '/zeno-backend-profile.png', size: 68 },
  { src: '/zeno-devops-profile.png', size: 55 },
  { src: '/zeno-ux-agent.png', size: 60 },
];

function randomPos() {
  const x = Math.random() * 90 + 2;
  const y = Math.random() * 85 + 5;
  const rotate = (Math.random() - 0.5) * 30;
  return { x, y, rotate };
}

export default function FloatingZenos() {
  const [positions, setPositions] = useState<ReturnType<typeof randomPos>[] | null>(null);
  const ticking = useRef(false);
  const lastScroll = useRef(0);

  // Initialize positions client-side only to avoid hydration mismatch
  useEffect(() => {
    setPositions(ZENOS.map(() => randomPos()));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const delta = Math.abs(scrollY - lastScroll.current);
        // Only shuffle when scrolled at least 400px since last shuffle
        if (delta > 250) {
          lastScroll.current = scrollY;
          setPositions(ZENOS.map(() => randomPos()));
        }
        ticking.current = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!positions) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      {ZENOS.map((z, i) => {
        const p = positions[i];
        return (
          <img
            key={i}
            src={z.src}
            alt=""
            className="zeno-float interactive"
            style={{
              position: 'absolute',
              top: `${p.y}%`,
              left: `${p.x}%`,
              width: z.size,
              height: z.size,
              transform: `rotate(${p.rotate}deg)`,
              transition: 'top 1.8s cubic-bezier(0.22,1.8,0.36,1), left 1.8s cubic-bezier(0.22,1.8,0.36,1), transform 1.8s cubic-bezier(0.22,1.8,0.36,1), opacity 0.3s',
            }}
          />
        );
      })}
    </div>
  );
}
