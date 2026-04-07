import React, { useState, useEffect, useCallback } from 'react';

/**
 * DemoSpotlight — Overlay that highlights a DOM element with a cutout + pulse animation.
 * When `selector` is set, the overlay appears and dims everything except the target element.
 */
export default function DemoSpotlight({ selector, visible }) {
  const [rect, setRect] = useState(null);

  const updateRect = useCallback(() => {
    if (!selector || !visible) {
      setRect(null);
      return;
    }
    const el = document.querySelector(selector);
    if (el) {
      const r = el.getBoundingClientRect();
      setRect({
        top: r.top - 8,
        left: r.left - 8,
        width: r.width + 16,
        height: r.height + 16,
      });
    } else {
      setRect(null);
    }
  }, [selector, visible]);

  useEffect(() => {
    updateRect();
    // Update position on scroll/resize
    const handler = () => updateRect();
    window.addEventListener('scroll', handler, true);
    window.addEventListener('resize', handler);
    return () => {
      window.removeEventListener('scroll', handler, true);
      window.removeEventListener('resize', handler);
    };
  }, [updateRect]);

  if (!rect || !visible) return null;

  return (
    <div
      data-devtool-ignore="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99998,
        pointerEvents: 'none',
      }}
    >
      {/* Semi-transparent overlay with cutout */}
      <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <mask id="demo-spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x={rect.left}
              y={rect.top}
              width={rect.width}
              height={rect.height}
              rx="12"
              fill="black"
            />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="rgba(0,0,0,0.5)"
          mask="url(#demo-spotlight-mask)"
        />
      </svg>

      {/* Pulse ring around the spotlighted element */}
      <div
        style={{
          position: 'absolute',
          top: rect.top,
          left: rect.left,
          width: rect.width,
          height: rect.height,
          borderRadius: '12px',
          border: '2px solid rgba(99, 102, 241, 0.8)',
          animation: 'demo-spotlight-pulse 2s ease-in-out infinite',
          boxShadow: '0 0 20px rgba(99, 102, 241, 0.4)',
        }}
      />

      <style>{`
        @keyframes demo-spotlight-pulse {
          0%, 100% {
            box-shadow: 0 0 20px rgba(99, 102, 241, 0.4);
            border-color: rgba(99, 102, 241, 0.8);
          }
          50% {
            box-shadow: 0 0 40px rgba(99, 102, 241, 0.7);
            border-color: rgba(99, 102, 241, 1);
          }
        }
      `}</style>
    </div>
  );
}
