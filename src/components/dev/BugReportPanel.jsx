import { useState } from 'react';
import { X, Bug, AlertTriangle, Wifi } from 'lucide-react';

/**
 * Slide-in panel showing auto-captured bug context + description field.
 *
 * Props:
 * - componentInfo: { name, file, props, storeSlice }
 * - consoleEntries: [{ level, message, timestamp }]
 * - networkErrors: [{ method, url, status, timestamp }]
 * - onSubmit(description): called with user's description text
 * - onCancel(): close panel
 * - submitting: boolean
 */
export function BugReportPanel({ componentInfo, consoleEntries, networkErrors, onSubmit, onCancel, submitting }) {
  const [description, setDescription] = useState('');

  const handleSubmit = () => {
    if (!description.trim()) return;
    onSubmit(description.trim());
  };

  const errorCount = (consoleEntries || []).filter((e) => e.level === 'error').length;
  const warnCount = (consoleEntries || []).filter((e) => e.level === 'warn').length;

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
          <Bug size={18} color="#ef4444" />
          <span style={{ fontWeight: 600, fontSize: 15 }}>Bug Report</span>
        </div>
        <button onClick={onCancel} style={{
          background: 'none', border: 'none', color: '#888', cursor: 'pointer', padding: 4,
        }}>
          <X size={18} />
        </button>
      </div>

      {/* Body -- scrollable */}
      <div style={{ flex: 1, overflow: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Selected component */}
        {componentInfo && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 11, color: '#ef4444', fontWeight: 600, marginBottom: 4 }}>
              Selected: &lt;{componentInfo.name}&gt;
            </div>
            {componentInfo.file && (
              <div style={{ fontSize: 11, color: '#888', fontFamily: 'monospace' }}>
                {componentInfo.file}
              </div>
            )}
            {componentInfo.props && Object.keys(componentInfo.props).length > 0 && (
              <div style={{ fontSize: 11, color: '#888', marginTop: 4, fontFamily: 'monospace' }}>
                Props: {JSON.stringify(componentInfo.props)}
              </div>
            )}
          </div>
        )}

        {/* Console errors */}
        {(errorCount > 0 || warnCount > 0) && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <AlertTriangle size={14} color="#f59e0b" />
              <span style={{ color: '#f59e0b' }}>Console ({errorCount} errors, {warnCount} warnings)</span>
            </div>
            {(consoleEntries || []).slice(-5).map((entry, i) => (
              <div key={i} style={{
                fontSize: 10, fontFamily: 'monospace', marginTop: 2,
                color: entry.level === 'error' ? '#ef4444' : entry.level === 'warn' ? '#f59e0b' : '#888',
              }}>
                [{entry.level}] {entry.message.slice(0, 120)}
              </div>
            ))}
          </div>
        )}

        {/* Network errors */}
        {(networkErrors || []).length > 0 && (
          <div style={{ background: '#16213e', borderRadius: 8, padding: 12 }}>
            <div style={{ fontSize: 11, fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
              <Wifi size={14} color="#ef4444" />
              <span style={{ color: '#ef4444' }}>Failed requests ({networkErrors.length})</span>
            </div>
            {(networkErrors || []).slice(-5).map((err, i) => (
              <div key={i} style={{ fontSize: 10, fontFamily: 'monospace', color: '#ef4444', marginTop: 2 }}>
                {err.method} {err.url} &rarr; {err.status}
              </div>
            ))}
          </div>
        )}

        {/* Description */}
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the bug..."
          style={{
            width: '100%', minHeight: 80, background: '#16213e',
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
            background: description.trim() && !submitting ? '#ef4444' : '#333',
            color: 'white', border: 'none', fontWeight: 600,
            fontSize: 13, cursor: description.trim() && !submitting ? 'pointer' : 'not-allowed',
          }}
        >
          {submitting ? 'Sending...' : 'Submit Bug'}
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
