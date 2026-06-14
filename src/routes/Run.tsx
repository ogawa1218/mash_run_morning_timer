import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward, Square } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { PhaseVisualizer } from '../components/PhaseVisualizer';
import { IntervalPresetPicker } from '../features/run/IntervalPresetPicker';
import { useAppData } from '../stores/useAppData';
import { useSequenceTimer } from '../features/timer/useSequenceTimer';
import { buildIntervalPhases } from '../features/timer/phaseBuilders';
import type { PhaseSpec } from '../features/timer/phaseBuilders';
import { useWakeLock } from '../hooks/useWakeLock';
import {
  playBeep,
  playChime,
  playCountdownFinal,
  playCountdownTick,
  unlockAudio,
} from '../lib/audio';
import { speakIfEnabled } from '../lib/sound';
import { dayKey } from '../lib/date';
import { newId } from '../lib/id';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
  now: number;
}

export const Run = ({ navigate, now }: Props) => {
  const { state, dispatch } = useAppData();
  const [stage, setStage] = useState<'PICK' | 'TIMER'>('PICK');
  const [presetId, setPresetId] = useState<string>(
    state.settings.defaultIntervalId,
  );
  const startedAtRef = useRef<number>(0);

  const preset = useMemo(
    () =>
      state.settings.intervalPresets.find((p) => p.id === presetId) ??
      state.settings.intervalPresets[0],
    [state.settings.intervalPresets, presetId],
  );

  const phases = useMemo(
    () => (preset ? buildIntervalPhases(preset) : []),
    [preset],
  );

  const speed = state.dev.devMode ? state.dev.speedMultiplier : 1;

  const onPhaseEnter = useCallback(
    (phase: PhaseSpec) => {
      const vol = state.settings.beepVolume;
      switch (phase.kind) {
        case 'WARMUP':
          playBeep({ freq: 660, durSec: 0.2, volume: vol });
          speakIfEnabled('ウォームアップ', state.settings.voiceEnabled);
          break;
        case 'RUN':
          playBeep({ freq: 880, durSec: 0.25, volume: vol });
          speakIfEnabled(
            phase.totalSets
              ? `セット${phase.setIndex}、走る`
              : '走る',
            state.settings.voiceEnabled,
          );
          break;
        case 'WALK':
          playBeep({ freq: 523, durSec: 0.25, volume: vol });
          speakIfEnabled('歩く', state.settings.voiceEnabled);
          break;
        case 'COOLDOWN':
          playBeep({ freq: 440, durSec: 0.3, volume: vol });
          speakIfEnabled('クールダウン', state.settings.voiceEnabled);
          break;
        case 'DONE':
          playChime(vol);
          speakIfEnabled('お疲れさまでした', state.settings.voiceEnabled);
          break;
      }
    },
    [state.settings.beepVolume, state.settings.voiceEnabled],
  );

  const onTick = useCallback(
    (remaining: number, phase: PhaseSpec) => {
      if (phase.kind === 'DONE' || phase.kind === 'WARMUP') return;
      const vol = state.settings.beepVolume;
      if (remaining === 3 || remaining === 2) {
        playCountdownTick(vol * 0.5);
      } else if (remaining === 1) {
        playCountdownFinal(vol * 0.8);
      }
    },
    [state.settings.beepVolume],
  );

  const timer = useSequenceTimer({
    phases,
    speedMultiplier: speed,
    autoStart: false,
    onPhaseEnter,
    onTick,
  });

  useWakeLock(stage === 'TIMER' && timer.status === 'RUNNING');

  useEffect(() => {
    if (timer.isDone && stage === 'TIMER') {
      finalize(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.isDone, stage]);

  const completedSets = useMemo(() => {
    if (!preset) return 0;
    let runCount = 0;
    for (let i = 0; i <= timer.index && i < phases.length; i++) {
      if (phases[i].kind === 'RUN') {
        if (i < timer.index) runCount += 1;
        else if (i === timer.index && timer.remainingSec <= 0) runCount += 1;
      }
    }
    return Math.min(runCount, preset.sets);
  }, [phases, preset, timer.index, timer.remainingSec]);

  const handleStart = () => {
    unlockAudio();
    if (!preset) return;
    startedAtRef.current = Date.now();
    setStage('TIMER');
    setTimeout(() => timer.start(), 50);
  };

  const finalize = (completed: boolean) => {
    if (!preset) {
      navigate('home');
      return;
    }
    const endedAt = Date.now();
    const totalActiveSec = Math.max(
      0,
      Math.floor((endedAt - (startedAtRef.current || endedAt)) / 1000),
    );
    const today = dayKey(new Date(now), state.settings.dayBoundaryHour);

    const pending = state.declarations.find(
      (d) =>
        d.forDate === today &&
        (d.status === 'PENDING' || d.status === 'CONFIRMED_MORNING'),
    );

    const sessionId = newId();
    dispatch({
      type: 'COMPLETE_RUN',
      session: {
        id: sessionId,
        date: today,
        startedAt: new Date(startedAtRef.current || endedAt).toISOString(),
        endedAt: new Date(endedAt).toISOString(),
        preset,
        completedSets: completed ? preset.sets : completedSets,
        totalActiveSec,
        completed,
        declarationId: pending?.id,
      },
    });
    navigate('summary', { sessionId });
  };

  if (stage === 'PICK') {
    return (
      <ScreenShell title="ラン伴走" onBack={() => navigate('home')} gradient="calm">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-medium text-relax-orange-800 mb-1">
              今日のメニュー
            </h2>
            <p className="text-sm text-warm-gray-600">
              インターバル走を音声でガイドします。
            </p>
          </div>
          <IntervalPresetPicker
            presets={state.settings.intervalPresets}
            value={presetId}
            onChange={setPresetId}
          />
          <BigButton
            variant="primary"
            size="lg"
            icon={<Play className="w-6 h-6" />}
            onClick={handleStart}
          >
            開始
          </BigButton>
        </div>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell
      title={preset?.name}
      onBack={() => finalize(false)}
      gradient={timer.currentPhase?.kind === 'RUN' ? 'run' : 'calm'}
    >
      <div className="flex-1 flex flex-col items-center justify-center">
        <PhaseVisualizer
          kind={timer.currentPhase?.kind ?? 'IDLE'}
          remainingSec={timer.remainingSec}
          label={timer.currentPhase?.label}
          setIndex={timer.currentPhase?.setIndex}
          totalSets={timer.currentPhase?.totalSets}
        />
        <div className="mt-6 text-xs opacity-70">
          経過 {Math.floor(timer.elapsedTotalSec / 60)}分
          {timer.elapsedTotalSec % 60}秒
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 pb-2">
        {timer.status === 'RUNNING' && (
          <div className="flex gap-3">
            <BigButton variant="secondary" size="md" icon={<Pause className="w-5 h-5" />} onClick={timer.pause}>
              一時停止
            </BigButton>
            <BigButton variant="ghost" size="md" icon={<SkipForward className="w-5 h-5" />} onClick={timer.skip}>
              スキップ
            </BigButton>
          </div>
        )}
        {timer.status === 'PAUSED' && (
          <div className="flex gap-3">
            <BigButton variant="primary" size="md" icon={<Play className="w-5 h-5" />} onClick={timer.start}>
              再開
            </BigButton>
            <BigButton variant="danger" size="md" icon={<Square className="w-5 h-5" />} onClick={() => finalize(false)}>
              終了する
            </BigButton>
            <BigButton variant="ghost" size="md" icon={<RotateCcw className="w-5 h-5" />} onClick={timer.reset}>
              リセット
            </BigButton>
          </div>
        )}
      </div>
    </ScreenShell>
  );
};
