import React from 'react';
import { Play, Pause, SkipForward, Film } from 'lucide-react';

/**
 * DemoBottomBar — Fixed bottom bar showing demo progress, narration, and controls.
 *
 * Props:
 * - persona: { emoji, label }
 * - act: current act number (1-6)
 * - actLabel: current act phase name
 * - narration: descriptive text for current act
 * - progress: 0-100 percentage
 * - playing: boolean
 * - waiting: boolean (persona is inactive this act)
 * - onTogglePlay: function
 * - onSkip: function
 */
export default function DemoBottomBar({
  persona,
  act,
  actLabel,
  narration,
  progress,
  playing,
  waiting,
  onTogglePlay,
  onSkip,
}) {
  return (
    <div
      data-devtool-ignore="true"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: waiting ? '100vh' : 'auto',
        zIndex: 99999,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Waiting screen — full overlay when persona is inactive */}
      {waiting && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
          }}
        >
          <div style={{ fontSize: '64px', marginBottom: '24px' }}>
            {persona?.emoji || '🎬'}
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, marginBottom: '12px', opacity: 0.95 }}>
            {persona?.label || 'Persona'}
          </div>
          <div
            style={{
              fontSize: '20px',
              opacity: 0.6,
              marginBottom: '32px',
              animation: 'demo-waiting-dots 1.5s ease-in-out infinite',
            }}
          >
            En attente de l&apos;acte suivant...
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '16px 24px',
              maxWidth: '500px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '14px', opacity: 0.5, marginBottom: '6px' }}>
              Acte {act} : {actLabel}
            </div>
            <div style={{ fontSize: '16px', opacity: 0.8 }}>
              {narration}
            </div>
          </div>

          <style>{`
            @keyframes demo-waiting-dots {
              0%, 100% { opacity: 0.6; }
              50% { opacity: 0.3; }
            }
          `}</style>
        </div>
      )}

      {/* Bottom bar */}
      <div
        style={{
          position: waiting ? 'absolute' : 'relative',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(26, 26, 46, 0.95)',
          backdropFilter: 'blur(8px)',
          color: 'white',
          padding: '10px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          borderTop: '1px solid rgba(255,255,255,0.1)',
        }}
      >
        {/* Act indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <Film size={18} style={{ opacity: 0.7 }} />
          <span style={{ fontWeight: 700, fontSize: '14px' }}>
            Acte {act}
          </span>
          <span style={{ opacity: 0.6, fontSize: '13px' }}>
            : {actLabel}
          </span>
        </div>

        {/* Separator */}
        <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)', flexShrink: 0 }} />

        {/* Narration */}
        <div style={{ flex: 1, fontSize: '13px', opacity: 0.8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {narration}
        </div>

        {/* Progress bar */}
        <div style={{ width: '120px', flexShrink: 0 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: '4px', height: '6px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                borderRadius: '4px',
                transition: 'width 0.5s ease',
              }}
            />
          </div>
          <div style={{ fontSize: '11px', opacity: 0.5, textAlign: 'center', marginTop: '2px' }}>
            {Math.round(progress)}%
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <button
            onClick={onTogglePlay}
            style={{
              background: playing ? 'rgba(255,255,255,0.15)' : 'rgba(99, 102, 241, 0.8)',
              border: 'none',
              color: 'white',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            title={playing ? 'Pause' : 'Play'}
          >
            {playing ? <Pause size={16} /> : <Play size={16} style={{ marginLeft: '2px' }} />}
          </button>
          <button
            onClick={onSkip}
            style={{
              background: 'rgba(255,255,255,0.1)',
              border: 'none',
              color: 'white',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
              opacity: 0.7,
            }}
            title="Acte suivant"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
