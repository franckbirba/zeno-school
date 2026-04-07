import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { getRoleInfo } from '../../config/roles';
import apiService from '../../services/apiService';
import DemoBottomBar from './DemoBottomBar';
import DemoSpotlight from './DemoSpotlight';
import {
  PERSONAS,
  DEMO_SCRIPT,
  TOTAL_ACTS,
  getActForPersona,
  getTotalSteps,
  getStepsBeforeAct,
} from './demoScript';
import {
  onMessage,
  broadcastAct,
  broadcastPlayState,
  broadcastReady,
  destroyChannel,
} from './demoBroadcast';

/**
 * DemoRunner — Main orchestrator component for the cinematic demo.
 *
 * Activated via `?demo=<persona>` URL param.
 * Handles:
 * - Auto-login with demo persona
 * - Scripted navigation through acts
 * - Spotlight on UI elements
 * - Cross-window synchronization via BroadcastChannel
 * - Play/pause/skip controls
 */
export default function DemoRunner() {
  const [searchParams] = useSearchParams();
  const urlDemoParam = searchParams.get('demo');
  const navigate = useNavigate();

  // Persist demo persona across login redirect (query params are lost on Navigate)
  if (urlDemoParam && PERSONAS[urlDemoParam]) {
    sessionStorage.setItem('zeno-demo-persona', urlDemoParam);
  }
  const demoParam = urlDemoParam || sessionStorage.getItem('zeno-demo-persona');

  // Auth store for auto-login
  const { isAuthenticated } = useAuthStore();

  // Demo state
  const [active, setActive] = useState(false);
  const [persona, setPersona] = useState(null);
  const [currentAct, setCurrentAct] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlightSelector, setSpotlightSelector] = useState(null);
  const [completedSteps, setCompletedSteps] = useState(0);

  // Refs for cleanup
  const timerRef = useRef(null);
  const isDirector = useRef(false); // The admission window is the director

  // Current act data
  const actData = persona ? getActForPersona(persona.id, currentAct) : null;
  const totalSteps = persona ? getTotalSteps(persona.id) : 1;

  // Progress calculation
  const stepsBeforeCurrentAct = persona ? getStepsBeforeAct(persona.id, currentAct) : 0;
  const progress = totalSteps > 0
    ? ((stepsBeforeCurrentAct + completedSteps) / totalSteps) * 100
    : (currentAct / TOTAL_ACTS) * 100;

  // ==================== AUTO-LOGIN ====================
  const performAutoLogin = useCallback(async (personaConfig) => {
    const store = useAuthStore.getState();

    try {
      // Call backend demo-login endpoint for a real JWT
      const data = await apiService.post('/auth/demo-login', { persona: personaConfig.id });

      // Use handleOAuthCallback to set auth state with real token
      const userData = {
        ...data.user,
        role: data.user.role || personaConfig.role,
        roleInfo: getRoleInfo(data.user.role || personaConfig.role),
        teams: personaConfig.teams,
        rights: personaConfig.rights,
      };
      store.handleOAuthCallback(data.token, userData);

      // For staff persona, set dev role override so MainApp works correctly
      if (personaConfig.role === 'admin' || personaConfig.role === 'staff') {
        localStorage.setItem('devRoleOverride', personaConfig.role);
        localStorage.setItem('devTeamsOverride', JSON.stringify(personaConfig.teams));
        localStorage.setItem('devRightsOverride', JSON.stringify(personaConfig.rights));
      }
    } catch (error) {
      console.error('[DemoRunner] Auto-login failed:', error.message);
    }
  }, []);

  // ==================== INITIALIZATION ====================
  useEffect(() => {
    if (!demoParam || !PERSONAS[demoParam]) return;

    const personaConfig = PERSONAS[demoParam];
    setPersona(personaConfig);
    setActive(true);
    isDirector.current = demoParam === 'admission';

    // Auto-login
    if (!isAuthenticated) {
      performAutoLogin(personaConfig);
    }

    // Broadcast ready
    broadcastReady(personaConfig.id);

    // Listen for messages from other windows
    const unsubscribe = onMessage((data) => {
      if (data.type === 'act') {
        setCurrentAct(data.act);
        setStepIndex(0);
        setCompletedSteps(0);
        setSpotlightSelector(null);
      }
      if (data.type === 'playstate') {
        setPlaying(data.playing);
      }
    });

    return () => {
      unsubscribe();
      destroyChannel();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [demoParam, isAuthenticated, performAutoLogin]);

  // ==================== STEP EXECUTION ====================
  const executeStep = useCallback((step, act, stepIdx, steps) => {
    if (!step) return;

    // Navigate
    if (step.navigate) {
      navigate(step.navigate);
    }

    // Spotlight
    if (step.spotlight) {
      // Delay spotlight slightly to allow page to render
      setTimeout(() => {
        setSpotlightSelector(step.spotlight);
      }, 500);
    } else {
      setSpotlightSelector(null);
    }

    // Broadcast act transition (director only)
    if (step.broadcastAct) {
      broadcastAct(step.broadcastAct, '');
      // Director also transitions locally
      setCurrentAct(step.broadcastAct);
      setStepIndex(0);
      setCompletedSteps(0);
      setSpotlightSelector(null);
      return; // Don't schedule next step — act transition handles it
    }

    // Update completed steps
    setCompletedSteps(stepIdx + 1);

    // Schedule next step
    const nextIdx = stepIdx + 1;
    if (nextIdx < steps.length) {
      timerRef.current = setTimeout(() => {
        setStepIndex(nextIdx);
      }, step.wait || 3000);
    }
  }, [navigate]);

  // ==================== STEP RUNNER ====================
  useEffect(() => {
    if (!active || !playing || !actData) return;

    // If this is a waiting act, don't execute steps
    if (actData.waiting) return;

    const steps = actData.steps || [];
    if (stepIndex >= steps.length) return;

    const step = steps[stepIndex];
    executeStep(step, actData, stepIndex, steps);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [active, playing, actData, stepIndex, executeStep]);

  // ==================== CONTROLS ====================
  const handleTogglePlay = useCallback(() => {
    const newState = !playing;
    setPlaying(newState);
    broadcastPlayState(newState);

    // If resuming and no steps have run yet, start from step 0
    if (newState && stepIndex === 0 && actData && !actData.waiting) {
      setStepIndex(0);
    }
  }, [playing, stepIndex, actData]);

  const handleSkip = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setSpotlightSelector(null);

    const nextAct = Math.min(currentAct + 1, TOTAL_ACTS);
    if (nextAct > TOTAL_ACTS) return;

    // If this window is director, broadcast the skip
    if (isDirector.current) {
      broadcastAct(nextAct, '');
    }

    setCurrentAct(nextAct);
    setStepIndex(0);
    setCompletedSteps(0);
  }, [currentAct]);

  // ==================== RENDER ====================
  if (!active || !persona) return null;

  return (
    <>
      <DemoSpotlight selector={spotlightSelector} visible={playing && !actData?.waiting} />
      <DemoBottomBar
        persona={persona}
        act={currentAct}
        actLabel={actData?.label || ''}
        narration={actData?.narration || ''}
        progress={progress}
        playing={playing}
        waiting={actData?.waiting || false}
        onTogglePlay={handleTogglePlay}
        onSkip={handleSkip}
      />
    </>
  );
}
