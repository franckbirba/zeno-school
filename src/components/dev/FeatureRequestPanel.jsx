import { useState } from 'react';
import { X, Sparkles } from 'lucide-react';

/**
 * Slide-in panel for feature requests. Lightweight — just screenshot + description.
 *
 * Props:
 * - onSubmit(description): called with user's description text
 * - onCancel(): close panel
 * - submitting: boolean
 */
export function FeatureRequestPanel({ onSubmit, onCancel, submitting }) {
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!description.trim()) return;
    onSubmit(description.trim());
  };

  return (
    <div data-devtool-ignore style={{
      position: 'fixed', top: 0, right: 0, bottom: 0, width: 380,
      background: '#1a1a2e', color: '#e0e0e0', zIndex: 99999,
      boxShadow: '-4px 0 24px rgba(0,0,0,0.4)',
      display: 'flex', flexDirection: 'column',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      animation: 'slideInRight 0.2s ease',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px', borderBottom: '1px solid #333',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} color="#6366f1" />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Feature Request</span>
        </div>
        <button onClick={onCancel} style={{
          background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: 4,
        }}>
          <X size={18} />
        </button>
      </div>

      {/* Body */}
      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 13, color: '#888', lineHeight: 1.5 }}>
          Describe the feature you'd like. A screenshot of the current page will be attached automatically.
        </div>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="I'd like to be able to..."
          style={{
            width: '100%', minHeight: 140, background: '#16213e',
            border: '1px solid #333', borderRadius: 8, padding: 12,
            color: '#e0e0e0', fontSize: 13, resize: 'vertical',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Footer */}
      <div style={{
        padding: '16px 20px', borderTop: '1px solid #333',
        display: 'flex', gap: 8,
      }}>
        <button
          onClick={handleSubmit}
          disabled={!description.trim() || submitting}
          style={{
            flex: 1, padding: '10px 16px', borderRadius: 8,
            background: description.trim() && !submitting ? '#6366f1' : '#333',
            color: 'white', border: 'none', fontWeight: 600,
            fontSize: 13, cursor: description.trim() && !submitting ? 'pointer' : 'not-allowed',
          }}
        >
          {submitting ? 'Sending...' : 'Submit Feature'}
        </button>
        <button onClick={onCancel} style={{
          padding: '10px 16px', borderRadius: 8,
          background: '#333', color: '#888', border: 'none',
          fontSize: 13, cursor: 'pointer',
        }}>
          Cancel
        </button>
      </div>
    </div>
  );
}
