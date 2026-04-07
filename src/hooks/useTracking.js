import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getApiUrl } from '../config/api';
import { getStoredUTM } from './useUTMCapture';

const FLUSH_INTERVAL = 5000; // 5 seconds
const MAX_BATCH_SIZE = 50;

// Shared state (singleton across all hook instances)
let eventBuffer = [];
let flushTimer = null;
let sessionId = null;
let timers = {};

function getSessionId() {
  if (sessionId) return sessionId;
  sessionId = sessionStorage.getItem('zeno_session_id');
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem('zeno_session_id', sessionId);
  }
  return sessionId;
}

function getAuthToken() {
  try {
    const authStorage = localStorage.getItem('auth-storage');
    return authStorage ? JSON.parse(authStorage).state?.token : null;
  } catch {
    return null;
  }
}

function flushEvents() {
  if (eventBuffer.length === 0) return;

  const events = eventBuffer.splice(0, MAX_BATCH_SIZE);
  const apiUrl = getApiUrl();
  const token = getAuthToken();

  // Always use fetch so we can send the Authorization header.
  // sendBeacon doesn't support custom headers, so actorId would be lost.
  fetch(`${apiUrl}/tracking/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ events }),
    keepalive: true,
  }).catch(() => {
    // Silently fail — tracking should never break the app
  });
}

function startFlushTimer() {
  if (flushTimer) return;
  flushTimer = setInterval(flushEvents, FLUSH_INTERVAL);
}

function stopFlushTimer() {
  if (flushTimer) {
    clearInterval(flushTimer);
    flushTimer = null;
  }
}

/**
 * useTracking — Frontend event tracking hook
 *
 * Usage:
 *   const { track, trackPageView, startTimer, stopTimer } = useTracking();
 *   track('document_uploaded', { docType: 'passport' });
 *   startTimer('form_step_3');
 *   stopTimer('form_step_3', { stepId: 3 });
 */
export function useTracking() {
  const location = useLocation();
  const lastPathRef = useRef(null);

  // Start flush timer on mount
  useEffect(() => {
    startFlushTimer();

    // Flush on page unload
    const handleUnload = () => {
      stopFlushTimer();
      flushEvents();
    };

    window.addEventListener('beforeunload', handleUnload);
    window.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushEvents();
      }
    });

    return () => {
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, []);

  // Auto track page views on route change
  useEffect(() => {
    const currentPath = location.pathname + location.search;
    if (currentPath === lastPathRef.current) return;

    // Track time on previous page
    if (lastPathRef.current && timers['__page_view']) {
      const duration = Date.now() - timers['__page_view'];
      bufferEvent({
        category: 'portal',
        action: 'page_duration',
        metadata: { path: lastPathRef.current, duration },
        duration,
      });
    }

    lastPathRef.current = currentPath;
    timers['__page_view'] = Date.now();

    bufferEvent({
      category: 'portal',
      action: 'page_view',
      metadata: { path: location.pathname, search: location.search },
    });
  }, [location.pathname, location.search]);

  const bufferEvent = useCallback((event) => {
    const utm = getStoredUTM();
    eventBuffer.push({
      ...event,
      sessionId: getSessionId(),
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      ...(utm && { utm }),
    });
  }, []);

  const track = useCallback((action, metadata = {}, category = 'portal') => {
    bufferEvent({ category, action, metadata });
  }, [bufferEvent]);

  const trackPageView = useCallback((path) => {
    bufferEvent({
      category: 'portal',
      action: 'page_view',
      metadata: { path },
    });
  }, [bufferEvent]);

  const startTimer = useCallback((timerName) => {
    timers[timerName] = Date.now();
  }, []);

  const stopTimer = useCallback((timerName, metadata = {}) => {
    const startTime = timers[timerName];
    if (!startTime) return 0;

    const duration = Date.now() - startTime;
    delete timers[timerName];

    bufferEvent({
      category: 'portal',
      action: `${timerName}_complete`,
      metadata: { ...metadata, timerName },
      duration,
    });

    return duration;
  }, [bufferEvent]);

  return { track, trackPageView, startTimer, stopTimer };
}

export default useTracking;
