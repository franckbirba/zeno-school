import { useState, useEffect, useRef, useCallback } from 'react';
import { Wrench, Bug, Sparkles } from 'lucide-react';
import { InspectOverlay } from './InspectOverlay';
import { BugReportPanel } from './BugReportPanel';
import { FeatureRequestPanel } from './FeatureRequestPanel';
import { ConsoleBuffer, NetworkInterceptor, takeScreenshot, buildPayload } from './captureUtils';

const ORCHESTRATOR_URL = 'http://localhost:3333';

/**
 * Main DevTool component. Renders:
 * - FAB (floating action button) in bottom-right
 * - Mode picker (bug / feature)
 * - InspectOverlay (bug mode only)
 * - BugReportPanel or FeatureRequestPanel
 *
 * Manages capture lifecycle: attach interceptors on mount, detach on unmount.
 */
export function ZenoDevTool() {
  // State machine: idle → menu → inspecting → reporting
  const [mode, setMode] = useState('idle'); // idle | menu | inspecting | bug-report | feature-report
  const [componentInfo, setComponentInfo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const consoleBuffer = useRef(null);
  const networkInterceptor = useRef(null);

  // Attach interceptors on mount
  useEffect(() => {
    consoleBuffer.current = new ConsoleBuffer(50);
    consoleBuffer.current.attach();
    networkInterceptor.current = new NetworkInterceptor(50);
    networkInterceptor.current.attach();

    return () => {
      consoleBuffer.current?.detach();
      networkInterceptor.current?.detach();
    };
  }, []);

  const reset = useCallback(() => {
    setMode('idle');
    setComponentInfo(null);
    setSubmitting(false);
  }, []);

  const handleInspectSelect = useCallback((info) => {
    setComponentInfo(info);
    setMode('bug-report');
  }, []);

  const submitReport = useCallback(async (type, description) => {
    setSubmitting(true);
    try {
      const screenshot = await takeScreenshot();
      const payload = buildPayload({
        type,
        description,
        screenshot,
        component: type === 'bug' ? componentInfo : undefined,
        consoleEntries: type === 'bug' ? consoleBuffer.current?.getEntries() : undefined,
        networkErrors: type === 'bug' ? networkInterceptor.current?.getErrors() : undefined,
      });

      const response = await fetch(`${ORCHESTRATOR_URL}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const result = await response.json();
      console.log(`[ZenoDevTool] Report submitted: ${result.issueUrl || 'ok'}`);
      reset();
    } catch (err) {
      console.error('[ZenoDevTool] Failed to submit report:', err.message);
      // Save draft to localStorage for retry
      try {
        const drafts = JSON.parse(localStorage.getItem('zeno-devtool-drafts') || '[]');
        drafts.push({ type, description, timestamp: new Date().toISOString() });
        localStorage.setItem('zeno-devtool-drafts', JSON.stringify(drafts));
      } catch { /* ignore storage errors */ }
      alert('Zeno team is offline. Report saved as draft. Start with scripts/zeno-start.sh');
      reset();
    }
  }, [componentInfo, reset]);

  // Keyboard shortcut: Escape always resets
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && mode !== 'idle' && mode !== 'inspecting') reset();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mode, reset]);

  return (
    <>
      {/* InspectOverlay */}
      {mode === 'inspecting' && (
        <InspectOverlay
          onSelect={handleInspectSelect}
          onCancel={reset}
        />
      )}

      {/* Bug Report Panel */}
      {mode === 'bug-report' && (
        <BugReportPanel
          componentInfo={componentInfo}
          consoleEntries={consoleBuffer.current?.getEntries()}
          networkErrors={networkInterceptor.current?.getErrors()}
          onSubmit={(desc) => submitReport('bug', desc)}
          onCancel={reset}
          submitting={submitting}
        />
      )}

      {/* Feature Request Panel */}
      {mode === 'feature-report' && (
        <FeatureRequestPanel
          onSubmit={(desc) => submitReport('feature', desc)}
          onCancel={reset}
          submitting={submitting}
        />
      )}

      {/* Mode Picker Menu */}
      {mode === 'menu' && (
        <div data-devtool-ignore style={{
          position: 'fixed', bottom: 80, right: 24, zIndex: 99999,
          display: 'flex', flexDirection: 'column', gap: 8,
          animation: 'fadeIn 0.15s ease',
        }}>
          <button
            onClick={() => setMode('inspecting')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', borderRadius: 10,
              background: '#ef4444', color: 'white', border: 'none',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(239,68,68,0.3)',
            }}
          >
            <Bug size={16} /> Report Bug
          </button>
          <button
            onClick={() => setMode('feature-report')}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '10px 16px', borderRadius: 10,
              background: '#6366f1', color: 'white', border: 'none',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
            }}
          >
            <Sparkles size={16} /> Request Feature
          </button>
        </div>
      )}

      {/* FAB */}
      <button
        data-devtool-ignore
        onClick={() => setMode(mode === 'idle' ? 'menu' : 'idle')}
        style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 99999,
          width: 48, height: 48, borderRadius: '50%',
          background: mode === 'idle'
            ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
            : '#333',
          color: 'white', border: 'none',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(99,102,241,0.4)',
          transition: 'all 0.2s ease',
        }}
        title="Zeno DevTool"
      >
        <Wrench size={20} />
      </button>

      {/* Inline CSS animations */}
      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>
  );
}
