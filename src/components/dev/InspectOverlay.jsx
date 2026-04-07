import { useState, useEffect, useCallback } from 'react';
import { getComponentInfo } from './captureUtils';

/**
 * Full-viewport overlay that highlights DOM elements on hover
 * and captures React component info on click.
 *
 * Props:
 * - onSelect(componentInfo, element): called when user clicks an element
 * - onCancel(): called when user presses Escape
 */
export function InspectOverlay({ onSelect, onCancel }) {
  const [highlight, setHighlight] = useState(null); // { rect, name }
  const [tooltip, setTooltip] = useState({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || el.closest('[data-devtool-ignore]')) {
      setHighlight(null);
      return;
    }
    const rect = el.getBoundingClientRect();
    const info = getComponentInfo(el);
    setHighlight({ rect, name: info.name });
    setTooltip({ x: e.clientX, y: e.clientY });
  }, []);

  const handleClick = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el) return;
    const info = getComponentInfo(el);
    onSelect(info, el);
  }, [onSelect]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onCancel();
  }, [onCancel]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeyDown, true);
    document.body.style.cursor = 'crosshair';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.body.style.cursor = '';
    };
  }, [handleMouseMove, handleClick, handleKeyDown]);

  return (
    <div data-devtool-ignore style={{
      position: 'fixed', inset: 0, zIndex: 99998,
      pointerEvents: 'none',
    }}>
      {/* Highlight box */}
      {highlight && (
        <div style={{
          position: 'fixed',
          top: highlight.rect.top,
          left: highlight.rect.left,
          width: highlight.rect.width,
          height: highlight.rect.height,
          border: '2px solid #ef4444',
          borderRadius: 4,
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          pointerEvents: 'none',
          transition: 'all 0.05s ease',
        }} />
      )}
      {/* Tooltip */}
      {highlight && (
        <div style={{
          position: 'fixed',
          top: tooltip.y + 16,
          left: tooltip.x + 12,
          background: '#1e1e2e',
          color: '#ef4444',
          padding: '4px 8px',
          borderRadius: 6,
          fontSize: 12,
          fontFamily: 'monospace',
          pointerEvents: 'none',
          border: '1px solid #ef4444',
          whiteSpace: 'nowrap',
        }}>
          &lt;{highlight.name}&gt;
        </div>
      )}
      {/* Instruction banner */}
      <div style={{
        position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
        background: '#1e1e2e', color: '#e0e0e0', padding: '8px 16px',
        borderRadius: 8, fontSize: 13, fontWeight: 500,
        border: '1px solid #333', pointerEvents: 'auto',
      }}>
        Click any element to inspect · <span style={{ color: '#888' }}>Esc to cancel</span>
      </div>
    </div>
  );
}
