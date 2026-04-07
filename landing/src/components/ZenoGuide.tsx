import { useState, useEffect, useRef } from 'react';

/**
 * ZenoGuide — Parallax mascot system for the landing page.
 * Each section gets a Zeno that flies in from the side, hovers while the section
 * is visible, and shows a speech bubble explaining the section.
 *
 * Uses IntersectionObserver for performance (no scroll listeners).
 * Respects prefers-reduced-motion.
 */

interface ZenoSection {
  /** CSS selector or ID of the section to observe */
  sectionId: string;
  /** Zeno mascot image path */
  image: string;
  /** Zeno's name/role */
  name: string;
  /** Speech bubble text */
  bubble: string;
  /** Which side the Zeno appears from */
  side: 'left' | 'right';
}

const ZENO_SECTIONS: ZenoSection[] = [
  {
    sectionId: 'hero',
    image: '/zeno-fullstack-profile.png',
    name: 'Zeno',
    bubble: 'Bienvenue ! Je suis Zeno, votre plateforme campus tout-en-un.',
    side: 'right',
  },
  {
    sectionId: 'features',
    image: '/zeno-backend-profile.png',
    name: 'Backend',
    bubble: '20 modules intégrés qui remplacent 12 outils SaaS.',
    side: 'left',
  },
  {
    sectionId: 'gallery',
    image: '/zeno-ux-agent.png',
    name: 'Designer',
    bubble: 'Chaque écran est pensé pour l\'iPad. Regardez...',
    side: 'right',
  },
  {
    sectionId: 'cost',
    image: '/zeno-qa-profile.png',
    name: 'QA',
    bubble: 'Combien coûte vraiment votre stack actuelle ?',
    side: 'left',
  },
  {
    sectionId: 'architecture',
    image: '/zeno-devops-profile.png',
    name: 'DevOps',
    bubble: 'Self-hosted, open-source, données souveraines.',
    side: 'right',
  },
  {
    sectionId: 'faq',
    image: '/zeno-cybersec-profile.png',
    name: 'CyberSec',
    bubble: 'Des questions ? J\'ai les réponses.',
    side: 'left',
  },
];

function ZenoMascot({
  section,
  isVisible,
}: {
  section: ZenoSection;
  isVisible: boolean;
}) {
  const isLeft = section.side === 'left';

  return (
    <div
      className="zeno-guide-mascot"
      style={{
        position: 'fixed',
        [isLeft ? 'left' : 'right']: '24px',
        bottom: '80px',
        zIndex: 40,
        display: 'flex',
        flexDirection: isLeft ? 'row' : 'row-reverse',
        alignItems: 'flex-end',
        gap: '12px',
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? 'translateY(0) translateX(0)'
          : `translateY(20px) translateX(${isLeft ? '-60px' : '60px'})`,
        transition: 'all 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)',
        pointerEvents: isVisible ? 'auto' : 'none',
      }}
    >
      {/* Mascot image with hover/wobble */}
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          overflow: 'hidden',
          flexShrink: 0,
          animation: isVisible ? 'zenoFloat 3s ease-in-out infinite' : 'none',
          cursor: 'pointer',
          filter: 'drop-shadow(0 8px 24px rgba(90,158,143,0.25))',
        }}
      >
        <img
          src={section.image}
          alt={section.name}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>

      {/* Speech bubble */}
      <div
        style={{
          background: '#fff',
          border: '1px solid #E8EDEB',
          borderRadius: '16px',
          padding: '12px 16px',
          maxWidth: '220px',
          fontSize: '0.85rem',
          lineHeight: 1.5,
          color: '#1a1a2e',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
          position: 'relative',
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'scale(1)' : 'scale(0.8)',
          transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.2s',
        }}
      >
        <div
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            color: '#5a9e8f',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '4px',
          }}
        >
          {section.name}
        </div>
        {section.bubble}
        {/* Triangle pointer */}
        <div
          style={{
            position: 'absolute',
            bottom: '16px',
            [isLeft ? 'left' : 'right']: '-8px',
            width: 0,
            height: 0,
            borderTop: '8px solid transparent',
            borderBottom: '8px solid transparent',
            [isLeft ? 'borderRight' : 'borderLeft']: '8px solid #fff',
          }}
        />
      </div>
    </div>
  );
}

export default function ZenoGuide() {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    // Check for reduced motion preference
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    // Set up IntersectionObserver for each section
    observerRef.current = new IntersectionObserver(
      (entries) => {
        // Find the most visible section
        let best: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!best || entry.intersectionRatio > best.intersectionRatio) {
              best = entry;
            }
          }
        }
        if (best) {
          setActiveSection(best.target.id || best.target.getAttribute('data-zeno-section') || null);
        }
      },
      {
        threshold: [0.2, 0.5, 0.8],
        rootMargin: '-10% 0px -10% 0px',
      }
    );

    // Observe sections after a short delay (wait for DOM)
    const timer = setTimeout(() => {
      ZENO_SECTIONS.forEach(({ sectionId }) => {
        const el = document.getElementById(sectionId) || document.querySelector(`[data-zeno-section="${sectionId}"]`);
        if (el && observerRef.current) {
          observerRef.current.observe(el);
        }
      });
    }, 500);

    return () => {
      clearTimeout(timer);
      observerRef.current?.disconnect();
      mq.removeEventListener('change', handler);
    };
  }, []);

  // Don't render for reduced motion
  if (prefersReducedMotion) return null;

  // Don't render on small screens (< 768px) — too cramped
  // This is checked via CSS media query in the container

  const activeZeno = ZENO_SECTIONS.find((s) => s.sectionId === activeSection);

  return (
    <>
      {/* CSS keyframes for floating animation */}
      <style>{`
        @keyframes zenoFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-6px) rotate(1.5deg); }
          75% { transform: translateY(4px) rotate(-1deg); }
        }
        @media (max-width: 768px) {
          .zeno-guide-mascot { display: none !important; }
          .zeno-guide-mobile { display: block !important; }
        }
        @media (min-width: 769px) {
          .zeno-guide-mobile { display: none !important; }
        }
      `}</style>

      {/* Desktop: floating mascot + bubble */}
      {ZENO_SECTIONS.map((section) => (
        <ZenoMascot
          key={section.sectionId}
          section={section}
          isVisible={activeSection === section.sectionId}
        />
      ))}

      {/* Mobile: subtle bottom bar with current Zeno */}
      {activeZeno && (
        <div
          className="zeno-guide-mobile"
          style={{
            display: 'none',
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 40,
            background: 'rgba(255,255,255,0.95)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid #E8EDEB',
            padding: '10px 16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', maxWidth: '600px', margin: '0 auto' }}>
            <img
              src={activeZeno.image}
              alt={activeZeno.name}
              style={{ width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0 }}
            />
            <div style={{ fontSize: '0.8rem', lineHeight: 1.4, color: '#1a1a2e' }}>
              <strong style={{ color: '#5a9e8f' }}>{activeZeno.name}</strong>{' '}
              {activeZeno.bubble}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
