import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNow } from '../../hooks/useNow';
import type { PhaseSpec } from './phaseBuilders';

export type TimerStatus = 'IDLE' | 'RUNNING' | 'PAUSED' | 'DONE';

interface UseSequenceTimerOpts {
  phases: PhaseSpec[];
  speedMultiplier?: number;
  autoStart?: boolean;
  onPhaseEnter?: (phase: PhaseSpec, index: number) => void;
  onTick?: (remainingSec: number, phase: PhaseSpec, index: number) => void;
  onComplete?: () => void;
}

interface InternalState {
  index: number;
  status: TimerStatus;
  phaseStartedAt: number;
  pauseAccumMs: number;
  pausedAt?: number;
  startedAt: number;
}

export const useSequenceTimer = ({
  phases,
  speedMultiplier = 1,
  autoStart = false,
  onPhaseEnter,
  onTick,
  onComplete,
}: UseSequenceTimerOpts) => {
  const [internal, setInternal] = useState<InternalState>(() => {
    const t = autoStart ? Date.now() : 0;
    return {
      index: 0,
      status: autoStart ? 'RUNNING' : 'IDLE',
      phaseStartedAt: t,
      pauseAccumMs: 0,
      startedAt: t,
    };
  });
  const enteredRef = useRef<Set<string>>(new Set());
  const lastTickSecRef = useRef<number>(-1);

  const now = useNow(internal.status === 'RUNNING' ? 200 : 1000);

  const currentPhase = phases[internal.index];
  const isDone =
    internal.status === 'DONE' || currentPhase?.kind === 'DONE';

  const elapsedInPhaseMs = useMemo(() => {
    if (internal.status === 'IDLE') return 0;
    if (internal.status === 'PAUSED' && internal.pausedAt) {
      return Math.max(
        0,
        (internal.pausedAt - internal.phaseStartedAt - internal.pauseAccumMs) *
          speedMultiplier,
      );
    }
    return Math.max(
      0,
      (now - internal.phaseStartedAt - internal.pauseAccumMs) * speedMultiplier,
    );
  }, [now, internal, speedMultiplier]);

  const remainingSec = currentPhase
    ? Math.max(0, currentPhase.durationSec - elapsedInPhaseMs / 1000)
    : 0;

  useEffect(() => {
    if (!currentPhase) return;
    if (internal.status === 'IDLE') return;
    const key = `${internal.index}-${currentPhase.id}`;
    if (!enteredRef.current.has(key)) {
      enteredRef.current.add(key);
      onPhaseEnter?.(currentPhase, internal.index);
    }
  }, [internal.index, currentPhase, internal.status, onPhaseEnter]);

  useEffect(() => {
    if (internal.status !== 'RUNNING' || !currentPhase) return;
    const sec = Math.ceil(remainingSec);
    if (sec !== lastTickSecRef.current) {
      lastTickSecRef.current = sec;
      onTick?.(sec, currentPhase, internal.index);
    }
  }, [remainingSec, currentPhase, internal.index, internal.status, onTick]);

  useEffect(() => {
    if (internal.status !== 'RUNNING') return;
    if (!currentPhase) return;
    if (currentPhase.kind === 'DONE') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setInternal((s) => ({ ...s, status: 'DONE' }));
      onComplete?.();
      return;
    }
    if (remainingSec <= 0) {
      setInternal((s) => {
        let nextIndex = s.index + 1;
        let nextStart = Date.now();
        const overshoot =
          elapsedInPhaseMs - currentPhase.durationSec * 1000;
        nextStart = nextStart - Math.max(0, overshoot);
        while (
          nextIndex < phases.length - 1 &&
          phases[nextIndex].kind !== 'DONE' &&
          phases[nextIndex].durationSec * 1000 <
            Date.now() - nextStart
        ) {
          nextStart += phases[nextIndex].durationSec * 1000;
          nextIndex += 1;
        }
        return {
          ...s,
          index: nextIndex,
          phaseStartedAt: nextStart,
          pauseAccumMs: 0,
        };
      });
    }
  }, [remainingSec, currentPhase, internal.status, elapsedInPhaseMs, phases, onComplete]);

  const start = useCallback(() => {
    setInternal((s) => {
      if (s.status === 'RUNNING') return s;
      const t = Date.now();
      return {
        ...s,
        status: 'RUNNING',
        startedAt: s.startedAt || t,
        phaseStartedAt: s.status === 'PAUSED' ? s.phaseStartedAt : t,
        pauseAccumMs:
          s.status === 'PAUSED' && s.pausedAt
            ? s.pauseAccumMs + (Date.now() - s.pausedAt)
            : s.pauseAccumMs,
        pausedAt: undefined,
      };
    });
  }, []);

  const pause = useCallback(() => {
    setInternal((s) =>
      s.status === 'RUNNING'
        ? { ...s, status: 'PAUSED', pausedAt: Date.now() }
        : s,
    );
  }, []);

  const reset = useCallback(() => {
    enteredRef.current.clear();
    lastTickSecRef.current = -1;
    setInternal({
      index: 0,
      status: 'IDLE',
      phaseStartedAt: 0,
      pauseAccumMs: 0,
      startedAt: 0,
    });
  }, []);

  const skip = useCallback(() => {
    setInternal((s) => {
      const next = Math.min(s.index + 1, phases.length - 1);
      return {
        ...s,
        index: next,
        phaseStartedAt: Date.now(),
        pauseAccumMs: 0,
      };
    });
  }, [phases.length]);

  const finishNow = useCallback(() => {
    setInternal((s) => ({
      ...s,
      index: phases.length - 1,
      status: 'DONE',
    }));
  }, [phases.length]);

  return {
    phases,
    index: internal.index,
    status: internal.status,
    currentPhase,
    remainingSec,
    elapsedTotalSec:
      internal.startedAt > 0 ? Math.floor((now - internal.startedAt) / 1000) : 0,
    isDone,
    start,
    pause,
    reset,
    skip,
    finishNow,
  };
};

export type SequenceTimer = ReturnType<typeof useSequenceTimer>;
