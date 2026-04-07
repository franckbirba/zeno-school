import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const STORAGE_KEY = 'zeno_utm';

/**
 * Capture UTM parameters from the current URL and persist them in localStorage.
 *
 * The captured data is saved as JSON under `zeno_utm` and includes:
 *   - utm_source, utm_medium, utm_campaign, utm_content, utm_term
 *   - landingPage  — the pathname where the visitor first arrived
 *   - capturedAt   — ISO timestamp of first capture
 *
 * Once captured, the values persist until explicitly consumed (via `consumeUTM`)
 * so they survive the Google OAuth redirect cycle.
 *
 * Usage:
 *   // In any portal page / login page
 *   useUTMCapture();
 *
 *   // When you need to read + clear the stored UTM data (e.g. on registration)
 *   const utm = getStoredUTM();
 *   clearStoredUTM();
 */
export function useUTMCapture() {
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const hasUTM = UTM_KEYS.some(k => params.has(k));

    if (!hasUTM) return;

    const utm = {};
    for (const key of UTM_KEYS) {
      const val = params.get(key);
      if (val) utm[key] = val;
    }

    utm.landingPage = location.pathname;
    utm.capturedAt = new Date().toISOString();

    localStorage.setItem(STORAGE_KEY, JSON.stringify(utm));
  }, [location.search, location.pathname]);
}

/**
 * Read the stored UTM data (returns null if none).
 */
export function getStoredUTM() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/**
 * Clear stored UTM data (call after it has been saved server-side).
 */
export function clearStoredUTM() {
  localStorage.removeItem(STORAGE_KEY);
}

export default useUTMCapture;
