import { useTracking } from '../hooks/useTracking';

/**
 * TrackingProvider — Wrapper that activates auto page-view tracking
 *
 * Wrap around any section of the app where you want automatic tracking.
 * The useTracking hook inside handles:
 * - Auto page view on route change
 * - Page duration measurement
 * - Event batching and flush
 *
 * Usage:
 *   <TrackingProvider>
 *     <CandidatePortal />
 *   </TrackingProvider>
 */
export default function TrackingProvider({ children }) {
  // Initialize tracking — auto page-view is handled by the hook
  useTracking();

  return children;
}
