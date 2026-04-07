import React, { useState, useEffect, useCallback } from 'react';
import { X, ChevronRight, Clock } from 'lucide-react';
import { apiUrl } from '../../config/api';
import FormRenderer from './FormRenderer';

/**
 * SurveyTrigger — Wraps portal layouts to check for and display active surveys.
 *
 * Usage: <SurveyTrigger portalRole="student">{children}</SurveyTrigger>
 */
export default function SurveyTrigger({ portalRole, userId, children }) {
  const [survey, setSurvey] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Check for pending surveys
  useEffect(() => {
    if (!portalRole) return;

    const checkSurveys = async () => {
      try {
        const res = await fetch(apiUrl(`forms?mode=survey&targetRole=${portalRole}&status=published&active=true`));
        if (!res.ok) return;
        const surveys = await res.json();
        const data = Array.isArray(surveys) ? surveys : surveys?.data || [];

        // Filter by frequency cap / dismissals
        const dismissed = JSON.parse(localStorage.getItem('dismissed_surveys') || '{}');
        const now = Date.now();

        const pending = data.find(s => {
          const dismissedAt = dismissed[s._id];
          if (!dismissedAt) return true;

          const cap = s.survey?.frequencyCap || 'once';
          if (cap === 'once') return false;
          if (cap === 'per_session') return false; // session = page load, already dismissed
          if (cap === 'daily') return now - dismissedAt > 86400000;
          if (cap === 'weekly') return now - dismissedAt > 604800000;
          if (cap === 'monthly') return now - dismissedAt > 2592000000;
          return false;
        });

        if (pending) {
          // Delay display based on trigger type
          const delay = pending.survey?.triggerType === 'on_login' ? 2000 : 5000;
          setTimeout(() => {
            setSurvey(pending);
            setIsVisible(true);
          }, delay);
        }
      } catch {
        // Silent fail — surveys are non-critical
      }
    };

    checkSurveys();
  }, [portalRole]);

  const handleDismiss = useCallback((remindLater = false) => {
    setIsVisible(false);
    setIsDismissed(true);

    if (survey) {
      const dismissed = JSON.parse(localStorage.getItem('dismissed_surveys') || '{}');
      dismissed[survey._id] = Date.now();
      localStorage.setItem('dismissed_surveys', JSON.stringify(dismissed));
    }
  }, [survey]);

  const handleComplete = useCallback(async (response) => {
    // Response already submitted by FormRenderer
    setIsVisible(false);
    setIsDismissed(true);

    // Mark as permanently dismissed
    if (survey) {
      const dismissed = JSON.parse(localStorage.getItem('dismissed_surveys') || '{}');
      dismissed[survey._id] = Date.now();
      localStorage.setItem('dismissed_surveys', JSON.stringify(dismissed));
    }
  }, [survey]);

  const displayType = survey?.survey?.displayType || 'slide_in';

  return (
    <>
      {children}

      {/* Survey overlay */}
      {isVisible && survey && !isDismissed && (
        <>
          {/* Backdrop for popup/full_screen */}
          {displayType !== 'slide_in' && (
            <div
              className="fixed inset-0 bg-black/40 z-[998] transition-opacity"
              onClick={() => handleDismiss(true)}
            />
          )}

          {/* Survey container */}
          <div
            className={`fixed z-[999] transition-all duration-300 ${
              displayType === 'full_screen'
                ? 'inset-4 lg:inset-16'
                : displayType === 'popup'
                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-lg max-h-[80vh]'
                : 'bottom-4 right-4 w-96 max-h-[70vh]' // slide_in
            } bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-violet-500" />
                <h3 className="text-sm font-semibold text-gray-900 truncate">{survey.title}</h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleDismiss(true)}
                  className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
                >
                  <Clock size={12} className="inline mr-1" />
                  Plus tard
                </button>
                <button
                  onClick={() => handleDismiss(false)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded hover:bg-gray-100 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Form content */}
            <div className="flex-1 overflow-y-auto p-4">
              <FormRenderer
                form={survey}
                mode="classic"
                onComplete={handleComplete}
                compact
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}
