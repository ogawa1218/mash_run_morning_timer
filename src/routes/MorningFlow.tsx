import { useCallback, useMemo } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { ScreenShell } from '../components/ScreenShell';
import { BigButton } from '../components/BigButton';
import { PhaseVisualizer } from '../components/PhaseVisualizer';
import { useAppData } from '../stores/useAppData';
import { useSequenceTimer } from '../features/timer/useSequenceTimer';
import { buildMorningPhases } from '../features/timer/phaseBuilders';
import type { PhaseSpec } from '../features/timer/phaseBuilders';
import { useWakeLock } from '../hooks/useWakeLock';
import { playBeep, playChime, playCountdownFinal, playCountdownTick, playWakeSound, unlockAudio } from '../lib/audio';
import { speakIfEnabled } from '../lib/sound';
import type { NavigateFn } from '../hooks/useScreen';

interface Props {
  navigate: NavigateFn;
}

export const MorningFlow = ({ navigate }: Props) => {
  const { state } = useAppData();
  const speed = state.dev.devMode ? state.dev.speedMultiplier : 1;

  const phases = useMemo(
    () =>
      buildMorningPhases(
        state.settings.wakeDurationSec,
        state.settings.prepDurationSec,
      ),
    [state.settings.wakeDurationSec, state.settings.prepDurationSec],
  );

  const onPhaseEnter = useCallback(
    (phase: PhaseSpec) => {
      const vol = state.settings.beepVolume;
      if (phase.kind === 'WAKE') {
        playWakeSound(vol);
        speakIfEnabled('おはようございます', state.settings.voiceEnabled);
      } else if (phase.kind === 'PREP') {
        playBeep({ freq: 660, durSec: 0.25, type: 'triangle', volume: vol });
        speakIfEnabled('準備を始めましょう', state.settings.voiceEnabled);
      } else if (phase.kind === 'DONE') {
        playChime(vol);
        speakIfEnabled('いってらっしゃい', state.settings.voiceEnabled);
      }
    },
    [state.settings.beepVolume, state.settings.voiceEnabled],
  );

  const onTick = useCallback(
    (remaining: number, phase: PhaseSpec) => {
      if (phase.kind !== 'PREP' && phase.kind !== 'WAKE') return;
      const vol = state.settings.beepVolume;
      if (remaining === 5 || remaining === 4 || remaining === 3 || remaining === 2) {
        playCountdownTick(vol * 0.6);
      } else if (remaining === 1) {
        playCountdownFinal(vol);
      }
    },
    [state.settings.beepVolume],
  );

  const onComplete = useCallback(() => {
    navigate('run');
  }, [navigate]);

  const timer = useSequenceTimer({
    phases,
    speedMultiplier: speed,
    autoStart: false,
    onPhaseEnter,
    onTick,
    onComplete,
  });

  useWakeLock(timer.status === 'RUNNING');

  const handleStart = () => {
    unlockAudio();
    timer.start();
  };

  const handleReset = () => {
    timer.reset();
    navigate('home');
  };

  const handleSkipToRun = () => {
    unlockAudio();
    navigate('run');
  };

  return (
    <ScreenShell
      title="起床→出発"
      onBack={handleReset}
      gradient={timer.currentPhase?.kind === 'WAKE' ? 'wake' : 'calm'}
    >
      <div className="flex-1 flex flex-col items-center justify-center">
        <PhaseVisualizer
          kind={timer.currentPhase?.kind ?? 'IDLE'}
          remainingSec={timer.remainingSec}
          label={timer.currentPhase?.label}
        />
      </div>

      <div className="flex flex-col items-center gap-3 pb-2">
        {timer.status === 'IDLE' && (
          <BigButton variant="primary" size="lg" icon={<Play className="w-6 h-6" />} onClick={handleStart}>
            スタート
          </BigButton>
        )}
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
            <BigButton variant="ghost" size="md" icon={<RotateCcw className="w-5 h-5" />} onClick={handleReset}>
              中断
            </BigButton>
          </div>
        )}
        <button
          className="text-xs text-warm-gray-500 underline-offset-4 hover:underline mt-2"
          onClick={handleSkipToRun}
        >
          いまランへ進む
        </button>
      </div>
    </ScreenShell>
  );
};
